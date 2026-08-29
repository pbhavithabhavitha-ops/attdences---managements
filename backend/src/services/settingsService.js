const Settings = require('../models/Settings');

const getSettings = async (institutionId = null) => {
  let settings = await Settings.findOne({ institutionId });
  if (!settings) {
    // Return default settings if none exist
    settings = new Settings({ institutionId });
    // In production, we might save this immediately or just return the in-memory object
  }
  return settings;
};

const updateSettings = async (data, institutionId = null) => {
  let settings = await Settings.findOne({ institutionId });
  if (!settings) {
    settings = new Settings({ institutionId, ...data });
  } else {
    Object.assign(settings, data);
  }
  await settings.save();
  return settings;
};

module.exports = {
  getSettings,
  updateSettings
};
