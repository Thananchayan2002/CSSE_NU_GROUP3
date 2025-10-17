// Check patients in database
const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const connectDB = require('../config/db');
require('dotenv').config();

const checkPatients = async () => {
  try {
    await connectDB();
    
    const patients = await Patient.find({});
    console.log('Patients currently in database:');
    console.log('Total patients:', patients.length);
    
    patients.forEach(patient => {
      console.log(`- ${patient.fullName} (${patient.email}) - PatientID: ${patient.patientId}`);
      console.log(`  QR Code Data: ${patient.qrCodeData ? patient.qrCodeData.substring(0, 50) + '...' : 'None'}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking patients:', error);
    process.exit(1);
  }
};

checkPatients();