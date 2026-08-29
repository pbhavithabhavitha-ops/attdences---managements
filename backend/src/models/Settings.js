const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution'
    },
    minimumAttendancePercentage: {
      type: Number,
      default: 75
    },
    workingDays: {
      type: [String],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    lateEntryRules: {
      allowLateEntry: {
        type: Boolean,
        default: true
      },
      lateThresholdMinutes: {
        type: Number,
        default: 15
      }
    }
  },
  {
    timestamps: true
  }
);

// We will ensure there's only one global settings document, or one per institution.
// For now, let's allow one per institution, and one global if institutionId is null.
settingsSchema.index({ institutionId: 1 }, { unique: true });

module.exports = mongoose.model('Settings', settingsSchema);
