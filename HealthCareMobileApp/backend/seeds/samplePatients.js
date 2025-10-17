// Sample patient data seeder
const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const connectDB = require('../config/db');
require('dotenv').config();

const samplePatients = [
  {
    patientId: 'PAT001',
    fullName: 'Thanu Patient',
    dateOfBirth: new Date('1990-05-15'),
    gender: 'female',
    address: '123 Main Street, Colombo',
    contactNumber: '+94771234567',
    email: 'thanu@gmail.com',
    nicNumber: '199012345678',
    bloodGroup: 'A+',
    allergies: 'Penicillin',
    existingConditions: 'Hypertension',
    profileImage: 'https://via.placeholder.com/150',
    qrCode: 'PATIENT_PAT001_THANU',
    qrCodeData: 'PATIENT_PAT001_THANU',
    isActive: true,
    registrationDate: new Date()
  },
  {
    patientId: 'PAT002',
    fullName: 'John Doe',
    dateOfBirth: new Date('1985-08-20'),
    gender: 'male',
    address: '456 Second Street, Kandy',
    contactNumber: '+94777654321',
    email: 'john.doe@example.com',
    nicNumber: '198512345679',
    bloodGroup: 'O+',
    allergies: 'Shellfish',
    existingConditions: 'Diabetes Type 2',
    profileImage: 'https://via.placeholder.com/150',
    qrCode: 'PATIENT_PAT002_JOHN',
    qrCodeData: 'PATIENT_PAT002_JOHN',
    isActive: true,
    registrationDate: new Date()
  },
  {
    patientId: 'PAT003',
    fullName: 'Jane Smith',
    dateOfBirth: new Date('1992-03-10'),
    gender: 'female',
    address: '789 Third Avenue, Galle',
    contactNumber: '+94712345678',
    email: 'jane.smith@example.com',
    nicNumber: '199212345670',
    bloodGroup: 'B-',
    allergies: 'Nuts, Lactose',
    existingConditions: 'Asthma',
    profileImage: 'https://via.placeholder.com/150',
    qrCode: 'PATIENT_PAT003_JANE',
    qrCodeData: 'PATIENT_PAT003_JANE',
    isActive: true,
    registrationDate: new Date()
  }
];

const seedPatients = async () => {
  try {
    await connectDB();
    
    // Clear existing patients
    console.log('Clearing existing patients...');
    await Patient.deleteMany({});
    
    // Insert sample patients
    console.log('Inserting sample patients...');
    await Patient.insertMany(samplePatients);
    
    console.log('Sample patients seeded successfully!');
    console.log('Created patients:');
    samplePatients.forEach(patient => {
      console.log(`- ${patient.fullName} (${patient.email}) - QR: ${patient.qrCodeData}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding patients:', error);
    process.exit(1);
  }
};

// Run if this file is executed directly
if (require.main === module) {
  seedPatients();
}

module.exports = { samplePatients, seedPatients };