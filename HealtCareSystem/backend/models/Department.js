const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  location: {
    type: String,
    trim: true
  },
  services: [{
    type: String,
    trim: true
  }],
  operatingHours: {
    weekdays: {
      type: String,
      trim: true
    },
    weekends: {
      type: String,
      trim: true
    },
    holidays: {
      type: String,
      trim: true
    }
  },
  headOfDepartment: {
    type: String,
    trim: true
  },
  roomsAssigned: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Department', departmentSchema);