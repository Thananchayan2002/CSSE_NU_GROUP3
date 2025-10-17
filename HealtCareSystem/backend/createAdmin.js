const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const createDefaultAdmin = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to database");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("Admin user already exists");
      process.exit(0);
    }

    // Create default admin
    const adminData = {
      displayName: "Hospital Administrator",
      email: "admin@hospital.com",
      password: "admin123", // Will be hashed by the pre-save middleware
      role: "admin",
      phoneNumber: "+1234567890",
      address: "Hospital Administration Office",
      dateOfBirth: new Date("1980-01-01"),
      gender: "male",
      emergencyContact: {
        name: "Emergency Contact",
        phone: "+0987654321",
        relationship: "spouse"
      },
      employeeId: "ADMIN001",
      department: "Administration",
      workSchedule: "Mon-Fri 9AM-5PM",
      isActive: true
    };

    const admin = new User(adminData);
    await admin.save();

    console.log("Default admin created successfully!");
    console.log("Email: admin@hospital.com");
    console.log("Password: admin123");
    console.log("Please change the password after first login");

  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    mongoose.connection.close();
  }
};

createDefaultAdmin();