const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Booking = require('../models/Booking');

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lawnmanagement';

const monthsMap = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

const parseDateTime = (dateStr, timeStr, isEnd = false) => {
  if (!dateStr) return null;
  // dateStr is "Mar 30, 2026"
  const parts = dateStr.replace(',', '').split(' ');
  if (parts.length < 3) return null;

  const month = monthsMap[parts[0]];
  const day = parseInt(parts[1]);
  const year = parseInt(parts[2]);

  if (timeStr === 'Full Day (24 hrs)') {
    return isEnd ? new Date(year, month, day, 23, 59, 59) : new Date(year, month, day, 0, 0, 0);
  }

  let hours = 0, minutes = 0;
  if (timeStr) {
    try {
      const [time, period] = timeStr.split(' ');
      let [h, m] = time.split(':').map(Number);
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      hours = h;
      minutes = m;
    } catch (e) {
      console.warn(`Could not parse time: ${timeStr}`);
    }
  }

  const date = new Date(year, month, day, hours, minutes);
  
  if (isEnd && !timeStr) {
    date.setHours(date.getHours() + 2); // default 2 hour window if end time missing
  }

  return date;
};

const migrate = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for migration...');

    const bookings = await Booking.find({ $or: [{ start: { $exists: false } }, { start: null }] });
    console.log(`Found ${bookings.length} bookings to migrate.`);

    for (const b of bookings) {
      const start = parseDateTime(b.date, b.time);
      const end = parseDateTime(b.date, b.endTime || b.time, true);

      if (start && end) {
        b.start = start;
        b.end = end;
        await b.save();
        console.log(`Migrated booking ${b.bookingId}: ${b.date} ${b.time} -> ${start.toISOString()} to ${end.toISOString()}`);
      } else {
        console.warn(`Skipping booking ${b.bookingId}: invalid date/time (${b.date}, ${b.time})`);
      }
    }

    console.log('Migration completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();
