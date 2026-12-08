/**
 * settingsCache.js
 * In-memory singleton cache for app settings.
 * Refreshes from DB on first access or when explicitly invalidated.
 * On settings update the cache is immediately replaced - no stale reads.
 */
const Settings = require('../models/Settings');
const logger   = require('../utils/logger');

const DEFAULTS = {
  workingHours:       { start: '08:00', end: '18:00' },
  bufferTime:         15,
  maxBookingDuration: 8,
  minAdvanceMinutes:  60,
  slotInterval:       60,
  blockedDates:       [],
  timezone:           'Asia/Kolkata',
};

let _cache     = null;   // currently cached settings object
let _loading   = null;   // in-flight Promise so concurrent calls don't fire multiple DB reads

/**
 * Returns settings from cache, seeding the DB with defaults on first run.
 */
async function getSettings() {
  if (_cache) return _cache;
  if (_loading) return _loading;

  _loading = (async () => {
    try {
      let doc = await Settings.findOne();
      if (!doc) {
        logger.log('[Settings] No document found - seeding defaults.');
        doc = await Settings.create(DEFAULTS);
      }
      _cache   = _toPlain(doc);
      _loading = null;
      logger.log('[Settings] Cache loaded.');
      return _cache;
    } catch (err) {
      _loading = null;
      logger.error('[Settings] Cache load failed, using defaults:', err.message);
      return DEFAULTS;
    }
  })();

  return _loading;
}

/**
 * Update settings in DB and immediately refresh cache.
 */
async function updateSettings(updates) {
  const doc  = await Settings.findOneAndUpdate(
    {},
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  );
  _cache = _toPlain(doc);    // immediate cache invalidation
  logger.log('[Settings] Cache refreshed after update.');
  return _cache;
}

/** Invalidate cache (used for testing or manual reset) */
function invalidateCache() {
  _cache   = null;
  _loading = null;
}

/** Convert Mongoose document to plain JS object */
function _toPlain(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  // Normalise blockedDates to YYYY-MM-DD strings for easy comparison
  obj.blockedDatesISO = (obj.blockedDates || [])
    .map(d => new Date(d))
    .filter(d => !isNaN(d.getTime()))
    .map(d => d.toISOString().slice(0, 10));
  return obj;
}

module.exports = { getSettings, updateSettings, invalidateCache, DEFAULTS };
