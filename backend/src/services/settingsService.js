const Settings = require('../models/Settings');

const getSettings = async (institutionId = null) => {
  let settings = await Settings.findOne({ institutionId });
  if (!settings) {
    // Return default settings if none exist
    settings = { 
      institutionId,
      minimumAttendancePercentage: 75,
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      lateEntryRules: { allowLateEntry: true, lateThresholdMinutes: 15 }
    };
  }
  return settings;
};

const updateSettings = async (data, institutionId = null) => {
  let settings = await Settings.findOne({ institutionId });
  if (!settings) {
    settings = await Settings.create({ institutionId, ...data });
  } else {
    settings = await Settings.findByIdAndUpdate(settings.id, data);
  }
  return settings;
};

module.exports = {
  getSettings,
  updateSettings
};
