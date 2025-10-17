const mongoose = require('mongoose');

const DayEntrySchema = new mongoose.Schema({
  day: { type: String, required: true }, // e.g. Monday
  enabled: { type: Boolean, default: true },
  start: { type: String, default: '09:00' },
  end: { type: String, default: '17:00' },
  hasLunch: { type: Boolean, default: false },
  lunchStart: { type: String, default: '' },
  lunchEnd: { type: String, default: '' }
}, { _id: false });

const DoctorScheduleSchema = new mongoose.Schema({
  doctorEmail: { type: String, required: true, index: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  weekStart: { type: Date, required: true }, // start date of the week (normalized)
  entries: { type: [DayEntrySchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// unique per doctorEmail + weekStart
DoctorScheduleSchema.index({ doctorEmail: 1, weekStart: 1 }, { unique: true });

module.exports = mongoose.model('DoctorSchedule', DoctorScheduleSchema);
