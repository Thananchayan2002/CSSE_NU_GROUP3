const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  staffId: {
    type: String,
    unique: true,
    trim: true
  },
  name: {
    type: String, 
    required: true,
    trim: true
  },
  role: { 
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  contact: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  shift: {
    type: String,
    enum: ['Morning', 'Evening', 'Night'],
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Leave'],
    default: 'Active'
  },
  profileImage: {
    type: String,
    trim: true
  },
  nicImage: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Auto-generate staffId if not provided
staffSchema.pre('save', async function(next) {
  if (!this.staffId) {
    try {
      const count = await this.constructor.countDocuments();
      this.staffId = `S${String(count + 101).padStart(3, '0')}`;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Staff', staffSchema);