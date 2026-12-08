const { getSettings, updateSettings } = require('../utils/settingsCache');

/** GET /api/settings - public, used by frontend */
const fetchSettings = async (req, res, next) => {
  try {
    const settings = await getSettings();
    res.status(200).json(settings);
  } catch (err) {
    next(err);
  }
};

/** PUT /api/settings - admin only, updates DB + cache immediately */
const saveSettings = async (req, res, next) => {
  try {
    // Normalise blockedDates arrays: convert YYYY-MM-DD strings
    // to Date objects set at 00:00:00 local time so comparisons are exact.
    if (req.body.blockedDates && Array.isArray(req.body.blockedDates)) {
      req.body.blockedDates = req.body.blockedDates.map(d => {
        const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
        return new Date(y, m - 1, day, 0, 0, 0, 0); // local midnight
      });
    }
    const updated = await updateSettings(req.body);
    res.status(200).json({ message: 'Settings saved', settings: updated });
  } catch (err) {
    next(err);
  }
};

module.exports = { fetchSettings, saveSettings };
