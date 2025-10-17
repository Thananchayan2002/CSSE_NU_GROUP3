const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  settingKey: {
    type: String,
    required: true,
    unique: true
  },
  settingValue: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['hospital', 'system', 'security', 'notification']
  },
  description: {
    type: String
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Create compound index for faster queries
settingsSchema.index({ category: 1, settingKey: 1 });

const Settings = mongoose.model('Settings', settingsSchema);

module.exports = Settings;