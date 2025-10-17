const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  // System generated fields
  patientId: {
    type: String,
    unique: true,
    required: true
  },
  
  // Personal Information
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female', 'other']
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  contactNumber: {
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
  
  // Identity & Verification
  nicNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  nicFrontImage: {
    type: String, // File path
    required: true
  },
  nicBackImage: {
    type: String, // File path
    required: true
  },
  
  // Medical / Safety Information
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  allergies: {
    type: String,
    default: '',
    trim: true
  },
  existingConditions: {
    type: String,
    default: '',
    trim: true
  },
  
  // Profile & System Use
  profileImage: {
    type: String, // File path
    required: true
  },
  
  // QR Code Generation
  qrCode: {
    type: String, // Base64 encoded QR code or file path
    required: true
  },
  qrCodeData: {
    type: String, // Encrypted patient identifier
    required: true
  },
  
  // System fields
  registrationDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  deletedAt: {
    type: Date,
    default: null
  },
  
  // User reference
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
patientSchema.index({ email: 1 });
patientSchema.index({ nicNumber: 1 });
patientSchema.index({ patientId: 1 });
patientSchema.index({ fullName: 1 });

module.exports = mongoose.model('Patient', patientSchema);