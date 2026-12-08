const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const path = require('path');                          // ✅ MOVED UP (must be before dotenv)

dotenv.config({ path: path.resolve(__dirname, '.env') }); // ✅ MOVED UP (load env before anything uses it)

const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const { errorHandler } = require('./middleware/errorMiddleware');
const { protect } = require('./middleware/authMiddleware');
const { authorizeRoles } = require('./middleware/roleMiddleware');
const logger = require('./utils/logger');
const admin = require('firebase-admin');

// ── Firebase Admin Setup ──
const initFirebase = () => {
  try {
    const credentialsFile = process.env.FIREBASE_CREDENTIALS_FILE;
    if (!credentialsFile) {
      console.warn('[Firebase] Not initialized. Configure your own FIREBASE_CREDENTIALS_FILE.');
      return false;
    }

    const credentialsPath = path.isAbsolute(credentialsFile)
      ? credentialsFile
      : path.resolve(__dirname, credentialsFile);
    admin.initializeApp({
      credential: admin.credential.cert(require(credentialsPath))
    });
    console.log('[Firebase] Initialized using configured service-account file');
    return true;
  } catch (error) {
    console.error('[Firebase] ERROR:', error.message);
    return false;
  }
};

initFirebase();

// Connect to databases
connectDB();
connectRedis().catch(err => logger.error("Redis Connection Error in server.js:", err));

const app = express();                                 // ✅ app created FIRST

// ── DELETE your middlewareSetup require line entirely ──
// require('./middleware/middlewareSetup')(app);        // ❌ REMOVE THIS LINE
// The middlewareSetup.js I gave you duplicates what's already here.
// Your existing cors + express.json below is sufficient.

app.use(compression());
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false, // CSP can often block things if not meticulously configured
}));

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL && process.env.CLIENT_URL.replace(/\/+$/, '')
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn(`[CORS] Rejected origin: ${origin}`);
      callback(new Error('Origin is not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'X-Skip-Logout'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

app.use(express.json({ limit: '10mb' }));             // ✅ ADD limit (custom services payload)
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // ✅ ADD this line entirely

// Log all requests
// app.use((req, res, next) => {
//   logger.info(`${new Date().toISOString()} - ${req.method} ${req.url}`);
//   next();
// });

// ✅ Log JWT_SECRET presence (don't log the secret itself!)
if (!process.env.JWT_SECRET) {
  logger.error('CRITICAL: JWT_SECRET is not defined in environment variables!');
} else {
  logger.warn('JWT_SECRET check: Secret is loaded.');
}

// const { apiLimiter } = require('./middleware/redisMiddleware');
// app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/clients', require('./routes/clientRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/upload',       require('./routes/uploadRoutes'));
app.use('/api/crew', require('./routes/crewRoutes'));
app.use('/api/equipment', require('./routes/equipmentRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));
app.use('/api/packages', require('./routes/packageRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/blocked-days', require('./routes/blockedDayRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/trash', require('./routes/trashRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/finance', require('./routes/financeRoutes'));

// LEGACY SUPPORT ONLY: checkAvailability is already on /api/bookings/check-availability
const { checkAvailability: checkAvail } = require('./controllers/bookingController');
app.get('/api/availability', protect, authorizeRoles('Admin', 'SuperAdmin'), checkAvail);

app.get('/', (req, res) => res.send('Lawn Management API is running'));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const httpServer = require('http').createServer(app);
const io = require('socket.io')(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Attach io to app to access in controllers
app.set('socketio', io);

io.on('connection', (socket) => {
  logger.info(`User connected to Socket.IO: ${socket.id}`);
  socket.on('disconnect', () => {
    logger.info(`User disconnected from Socket.IO: ${socket.id}`);
  });
});

httpServer.listen(PORT, () => logger.log(`Server running on http://localhost:${PORT} with Socket.IO support`));