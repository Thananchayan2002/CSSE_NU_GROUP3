const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const roles = ["student", "tutor", "teacher", "parent"];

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
    role: { type: String, enum: roles, default: "student", index: true },
    grade: { 
      type: String, 
      enum: ["6", "7", "8", "9", "10", "11"],
      required: function() { return this.role === 'student'; }
    },
    subject: {
      type: String,
      trim: true,
      required: function() { return this.role === 'teacher'; }
    },
    studentEmail: {
      type: String,
      trim: true,
      lowercase: true,
      required: function() { return this.role === 'parent'; }
    },
    points: {
      type: Number,
      default: 0,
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