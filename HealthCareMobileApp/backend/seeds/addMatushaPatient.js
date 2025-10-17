// Add Mathusa patient to database
const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const connectDB = require('../config/db');
require('dotenv').config();

const addMatushaPatient = async () => {
  try {
    await connectDB();
    
    // Check if patient already exists
    const existingPatient = await Patient.findOne({ 
      $or: [
        { email: 'mathusa@gmail.com' },
        { patientId: 'PAT30397610' }
      ]
    });
    
    if (existingPatient) {
      console.log('Mathusa patient already exists:', existingPatient.fullName);
      process.exit(0);
    }
    
    // Create the Mathusa patient
    const matushaPatient = {
      patientId: 'PAT30397610',
      fullName: 'Kamalanathan Mathusa',
      dateOfBirth: new Date('1985-03-15'),
      gender: 'male',
      address: 'Colombo, Sri Lanka',
      contactNumber: '+94712345678',
      email: 'mathusa@gmail.com',
      nicNumber: '200021012012',
      bloodGroup: 'B+',
      allergies: 'None known',
      existingConditions: 'Healthy',
      profileImage: 'https://via.placeholder.com/150',
      qrCode: 'Email: mathusa@gmail.com\nNIC: 200021012012\nPatient ID: PAT30397610\nName: Kamalanathan Mathusa',
      qrCodeData: 'Email: mathusa@gmail.com\nNIC: 200021012012\nPatient ID: PAT30397610\nName: Kamalanathan Mathusa',
      isActive: true,
      registrationDate: new Date()
    };
    
    const savedPatient = await Patient.create(matushaPatient);
    console.log('Successfully added Mathusa patient to database:');
    console.log('- Name:', savedPatient.fullName);
    console.log('- Email:', savedPatient.email);
    console.log('- Patient ID:', savedPatient.patientId);
    console.log('- QR Code Data Length:', savedPatient.qrCodeData.length);
    
    process.exit(0);
  } catch (error) {
    console.error('Error adding Mathusa patient:', error);
    process.exit(1);
  }
};

// Run if this file is executed directly
if (require.main === module) {
  addMatushaPatient();
}

module.exports = { addMatushaPatient };