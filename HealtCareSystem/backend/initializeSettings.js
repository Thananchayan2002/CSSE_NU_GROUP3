const mongoose = require('mongoose');
const Settings = require('./models/Settings');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare_db');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Initialize default hospital settings
const initializeDefaultSettings = async () => {
  try {
    await connectDB();
    
    // Find an admin user to set as the updater
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.error('No admin user found. Please create an admin user first.');
      process.exit(1);
    }

    // Create hospital information as single record
    const hospitalInfo = {
      hospitalName: 'City General Hospital',
      phoneNumber: '+1 (555) 123-4567',
      email: 'info@citygeneralhospital.com',
      address: '123 Medical Center Drive, Healthcare City, HC 12345',
      website: 'https://www.citygeneralhospital.com'
    };

    const hospitalSetting = {
      settingKey: 'hospitalInfo',
      settingValue: hospitalInfo,
      category: 'hospital',
      description: 'Complete hospital information',
      updatedBy: adminUser._id
    };

    // Insert or update hospital setting
    await Settings.findOneAndUpdate(
      { settingKey: 'hospitalInfo' },
      hospitalSetting,
      { upsert: true, new: true }
    );

    console.log('✅ Initialized hospital information as single record');
    console.log('🎉 Default hospital settings initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing default settings:', error);
    process.exit(1);
  }
};

// Run the initialization
initializeDefaultSettings();