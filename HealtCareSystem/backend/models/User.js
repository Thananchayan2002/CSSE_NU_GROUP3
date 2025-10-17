const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const roles = [
  "admin", 
  "doctor", 
  "nurse", 
  "nurse assistant",
  "lab technician",
  "pharmacist", 
  "radiologist",
  "physiotherapist",
  "receptionist",
  "security guard", 
  "cleaner",
  "administrator",
  "patient"
];

const userSchema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true, minlength: 2 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: { type: String, enum: roles, default: "patient", index: true },
    
    // Hospital-specific fields
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      required: function() { return this.role !== 'patient'; }
    },
    department: {
      type: String,
      required: function() { return ['doctor', 'nurse', 'receptionist'].includes(this.role); }
    },
    specialization: {
      type: String,
      required: function() { return this.role === 'doctor'; }
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true
    },
    address: {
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
      enum: ["male", "female", "other"],
      required: true
    },
    emergencyContact: {
      name: { type: String, required: function() { return this.role !== 'patient'; } },
      phone: { type: String, required: function() { return this.role !== 'patient'; } },
      relationship: { type: String, required: function() { return this.role !== 'patient'; } }
    },
    
    // Patient-specific fields
    patientId: {
      type: String,
      unique: true,
      sparse: true,
      required: function() { return this.role === 'patient'; }
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: function() { return this.role === 'patient'; }
    },
    medicalHistory: {
      type: String,
      default: ""
    },
    
    // Work schedule for staff
    workSchedule: {
      type: String,
      required: function() { return ['doctor', 'nurse', 'receptionist'].includes(this.role); }
    },
    
    isActive: {
      type: Boolean,
      default: true
    },
    deletedAt: {
      type: Date,
      default: null
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);