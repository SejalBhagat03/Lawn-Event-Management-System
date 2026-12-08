const mongoose = require('mongoose');
const dotenv = require('dotenv');
const logger = require('./utils/logger');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/userModel');
const Package = require('./models/packageModel');
const Booking = require('./models/Booking');
const Client = require('./models/clientModel');
const Crew = require('./models/crewModel');
const Equipment = require('./models/equipmentModel');
const Invoice = require('./models/invoiceModel');
const Service = require('./models/Service');

dotenv.config();

// ── Only these two packages now ───────────────────────────────────────────────
const PACKAGES = [
  {
    pkgId: 'lawn',
    tier: 'silver',
    cat: 'any',
    etype: 'Any',
    name: 'Lawn',
    price: '₹25,000',
    color: '#2D6B46',
    bg: 'linear-gradient(135deg, #eafaf0 0%, #f5fff8 100%)',
    featured: false,
    desc: 'Complete lawn setup & décor for your outdoor event.',
    features: [
      'Lawn mowing & edging',
      'Floral arch setup',
      'String light canopy',
      'Post-event cleanup',
      'Crew on-site support',
    ],
  },
  {
    pkgId: 'lawn-catering',
    tier: 'gold',
    cat: 'any',
    etype: 'Any',
    name: 'Lawn & Catering',
    price: '₹45,000',
    color: '#c9a227',
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fffdf5 100%)',
    featured: true,
    desc: 'Full lawn experience plus premium catering & dining.',
    features: [
      'Everything in Lawn',
      'Full catering setup',
      'Buffet / plated service',
      'Crockery & linen',
      'Dedicated catering crew',
    ],
  },
];

const gold = '#C9A84C';
const emeraldMid = '#2D6B46';

const SERVICES = [
  { icon: 'birthday', category: 'Celebrations', name: 'Birthday Garden Party', price: 'From ₹3,599', desc: 'Lush lawn prep, floral trim & festive ground arrangement for your special day.', tag: 'Most Loved', tagColor: gold },
  { icon: 'wedding', category: 'Events', name: 'Wedding Lawn Setup', price: 'From ₹7,499', desc: 'Full aisle-ready turf prep, edging, décor-friendly layout & cleanup.', tag: 'Premium', tagColor: emeraldMid },
  { icon: 'reception', category: 'Events', name: 'Reception Grounds', price: 'From ₹5,299', desc: 'Immaculate lawn finish with pathways, seating-zone marking & evening lighting prep.', tag: null, tagColor: null },
  { icon: 'bachelor', category: 'Celebrations', name: 'Bachelor / Bachelorette', price: 'From ₹2,999', desc: 'Fun-ready outdoor setup - games area prep, fire pit zone & ambient trimming.', tag: 'Trending', tagColor: '#C0392B' },
  { icon: 'corporate', category: 'Events', name: 'Corporate Outdoor Event', price: 'From ₹6,299', desc: 'Professional-grade turf conditioning for branded events, product launches & galas.', tag: null, tagColor: null },
  { icon: 'picnic', category: 'Celebrations', name: 'Picnic & Garden Brunch', price: 'From ₹2,299', desc: 'Blanket-ready lawn levelling, shade trimming & fresh-cut finish.', tag: 'Popular', tagColor: gold },
  { icon: 'mowing', category: 'Maintenance', name: 'Lawn Mowing & Edging', price: 'From ₹999', desc: 'Precision mow, edge trim & clipping removal - ready for any occasion.', tag: null, tagColor: null },
  { icon: 'floral', category: 'Events', name: 'Floral Border Styling', price: 'From ₹2,899', desc: 'Seasonal flower bed design, hedge shaping & statement entry-way greenery.', tag: 'New', tagColor: emeraldMid },
  { icon: 'lighting', category: 'Events', name: 'Fairy Light Lawn Wrap', price: 'From ₹1,599', desc: 'Stake & string light installation across hedges, trees & pathways.', tag: null, tagColor: null },
  { icon: 'cleanup', category: 'Maintenance', name: 'Post-Event Cleanup', price: 'From ₹1,499', desc: 'Full debris removal, turf repair & restorative treatment after your event.', tag: null, tagColor: null },
];

const CREW = [
  { crewId: 'E001', name: 'Rajan Mehta', role: 'Lead Landscaper', team: 'Alpha', status: 'On Duty', jobs: 42, rating: 4.9, phone: '9876543210', email: 'rajan@test.com', joined: 'Jan 2022', initials: 'RM', gradient: 'linear-gradient(135deg,#1A4A2E,#2D6B46)' },
  { crewId: 'E002', name: 'Priya Nair', role: 'Floral Designer', team: 'Beta', status: 'On Duty', jobs: 38, rating: 4.8, phone: '9876543211', email: 'priya@test.com', joined: 'Mar 2022', initials: 'PN', gradient: 'linear-gradient(135deg,#b83a60,#e06090)' },
  { crewId: 'E003', name: 'Amit Sharma', role: 'Equipment Tech', team: 'Alpha', status: 'Off Duty', jobs: 29, rating: 4.6, phone: '9876543212', email: 'amit@test.com', joined: 'Jun 2022', initials: 'AS', gradient: 'linear-gradient(135deg,#a67c00,#C9A84C)' },
  { crewId: 'E004', name: 'Sneha Patil', role: 'Event Coordinator', team: 'Beta', status: 'On Duty', jobs: 51, rating: 4.9, phone: '9876543213', email: 'sneha@test.com', joined: 'Aug 2021', initials: 'SP', gradient: 'linear-gradient(135deg,#1a3a6b,#2d5aa0)' },
  { crewId: 'E005', name: 'Vikram Joshi', role: 'Ground Supervisor', team: 'Alpha', status: 'Leave', jobs: 17, rating: 4.4, phone: '9876543214', email: 'vikram@test.com', joined: 'Nov 2023', initials: 'VJ', gradient: 'linear-gradient(135deg,#4a1a6b,#7a2db8)' },
  { crewId: 'E006', name: 'Meera Desai', role: 'Lawn Technician', team: 'Beta', status: 'On Duty', jobs: 23, rating: 4.5, phone: '9876543215', email: 'meera@test.com', joined: 'Feb 2023', initials: 'MD', gradient: 'linear-gradient(135deg,#0d6e6e,#1aabab)' },
];

const INVOICES = [
  {
    invoiceId: 'INV-2025-001', client: 'Sarah Khan', pkg: 'Lawn & Catering',
    amount: '45000', issued: '2025-01-15', due: '2025-01-30',
    status: 'paid', billType: 'gst',
    bizName: 'GreenKeeper Pro', bizAddress: '100 Greenway Blvd, Springfield',
    bizGST: '27AABCU9603R1ZX', custName: 'Sarah Khan', custPhone: '9876543210',
    notes: 'Payment received via bank transfer.',
    items: [{ desc: 'Lawn & Catering Package', qty: 1, rate: 45000 }]
  },
  {
    invoiceId: 'INV-2025-002', client: 'Rahul Mehta', pkg: 'Lawn',
    amount: '25000', issued: '2025-02-10', due: '2025-02-25',
    status: 'unpaid', billType: 'non-gst',
    bizName: 'GreenKeeper Pro', bizAddress: '100 Greenway Blvd, Springfield',
    bizGST: '', custName: 'Rahul Mehta', custPhone: '9876543220',
    notes: '',
    items: [{ desc: 'Lawn Package', qty: 1, rate: 25000 }]
  },
  {
    invoiceId: 'INV-2025-003', client: 'Priya Sharma', pkg: 'Lawn & Catering',
    amount: '45000', issued: '2025-03-01', due: '2025-03-10',
    status: 'overdue', billType: 'gst',
    bizName: 'GreenKeeper Pro', bizAddress: '100 Greenway Blvd, Springfield',
    bizGST: '27AABCU9603R1ZX', custName: 'Priya Sharma', custPhone: '9876543230',
    notes: 'Follow up required.',
    items: [{ desc: 'Lawn & Catering Package', qty: 1, rate: 45000 }]
  },
];

const seedData = async () => {
  try {
    await connectDB();

    // Clear all collections
    await User.deleteMany();
    await Package.deleteMany();
    await Booking.deleteMany();
    await Client.deleteMany();
    await Crew.deleteMany();
    await Equipment.deleteMany();
    await Invoice.deleteMany();
    await Service.deleteMany();

    // User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);
    await User.create({ name: 'Admin User', email: 'admin@test.com', password: hashedPassword, role: 'Admin' });

    // Seed Collections
    await Package.insertMany(PACKAGES);
    await Service.insertMany(SERVICES);
    await Crew.insertMany(CREW);
    await Invoice.insertMany(INVOICES);

    await Client.create({
      clientId: 'C001', name: 'Sarah Khan', email: 'sarah@test.com',
      phone: '123456', address: '42 Oak St', jobs: 14, revenue: '4820',
      totalamount: 4820, balance: '₹0',
      status: 'active', tags: ['Wedding'],
      since: 'Jan 2024'
    });

    await Booking.create({
      bookingId: '#1092', client: 'Sarah Khan', email: 'sarah@test.com',
      pkg: 'Lawn & Catering', etype: 'Wedding', status: 'confirmed', amount: '45000'
    });

    logger.info('✅ Data Imported Successfully!');
    process.exit();
  } catch (error) {
    logger.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();