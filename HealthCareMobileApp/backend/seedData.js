const mongoose = require('mongoose');
const Patient = require('./models/Patient');
const MedicalRecord = require('./models/MedicalRecord');
const Appointment = require('./models/Appointment');
require('dotenv').config();

const connectDB = require('./config/db');

const samplePatients = [
  {
    patientId: 'PAT30397610',
    fullName: 'John Doe',
    dateOfBirth: new Date('1990-05-15'),
    gender: 'male',
    address: '123 Main Street, Colombo',
    contactNumber: '+94771234567',
    email: 'john.doe@email.com',
    nicNumber: '199012345678',
    bloodGroup: 'O+',
    allergies: 'Penicillin, Peanuts',
    existingConditions: 'Hypertension',
    profileImage: '/uploads/profiles/john_doe.jpg',
    qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
    qrCodeData: 'UEFUSUVOVF9QQVQzMDM5NzYxMF8xNzM0NTY3ODkw',
    isActive: true
  },
  {
    patientId: 'PAT30397611',
    fullName: 'Jane Smith',
    dateOfBirth: new Date('1985-08-22'),
    gender: 'female',
    address: '456 Oak Avenue, Kandy',
    contactNumber: '+94779876543',
    email: 'jane.smith@email.com',
    nicNumber: '198523456789',
    bloodGroup: 'A+',
    allergies: 'None',
    existingConditions: 'Diabetes Type 2',
    profileImage: '/uploads/profiles/jane_smith.jpg',
    qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
    qrCodeData: 'UEFUSUVOVF9QQVQzMDM5NzYxMV8xNzM0NTY3ODkw',
    isActive: true
  }
];

const sampleMedicalRecords = [
  {
    patientId: 'PAT30397610',
    date: new Date('2024-01-15'),
    department: 'Cardiology',
    doctor: 'Dr. Sarah Wilson',
    visitType: 'OPD',
    chiefComplaint: 'Chest pain and shortness of breath',
    presentIllness: 'Patient reports chest pain for 2 days',
    clinicalFindings: 'BP: 140/90, HR: 85 bpm',
    provisionalDiagnosis: 'Hypertensive heart disease',
    finalDiagnosis: 'Hypertensive heart disease',
    prescription: 'Amlodipine 5mg once daily, Atorvastatin 20mg at night',
    followUpAdvice: 'Follow up in 2 weeks',
    nextAppointment: new Date('2024-01-29')
  },
  {
    patientId: 'PAT30397611',
    date: new Date('2024-01-10'),
    department: 'Endocrinology',
    doctor: 'Dr. Michael Brown',
    visitType: 'Follow-up',
    chiefComplaint: 'Diabetes follow-up',
    presentIllness: 'Regular diabetes check-up',
    clinicalFindings: 'HbA1c: 7.2%, BP: 130/80',
    provisionalDiagnosis: 'Type 2 Diabetes Mellitus',
    finalDiagnosis: 'Type 2 Diabetes Mellitus - well controlled',
    prescription: 'Metformin 500mg twice daily, continue current regimen',
    followUpAdvice: 'Continue medication, diet control',
    nextAppointment: new Date('2024-04-10')
  }
];

const sampleAppointments = [
  {
    patientId: 'PAT30397610',
    department: 'Cardiology',
    doctor: 'Dr. Sarah Wilson',
    patientName: 'John Doe',
    patientPhone: '+94771234567',
    patientAge: 34,
    date: new Date('2024-01-29'),
    time: '10:00',
    reason: 'Follow-up for hypertension',
    symptoms: 'Occasional chest discomfort',
    status: 'confirmed',
    priority: 'medium',
    appointmentType: 'follow-up'
  },
  {
    patientId: 'PAT30397610',
    department: 'Orthopedics',
    doctor: 'Dr. James Lee',
    patientName: 'John Doe',
    patientPhone: '+94771234567',
    patientAge: 34,
    date: new Date('2024-02-15'),
    time: '09:30',
    reason: 'Knee pain consultation',
    symptoms: 'Joint stiffness',
    status: 'completed',
    priority: 'low',
    appointmentType: 'consultation'
  },
  {
    patientId: 'PAT30397611',
    department: 'Endocrinology',
    doctor: 'Dr. Michael Brown',
    patientName: 'Jane Smith',
    patientPhone: '+94779876543',
    patientAge: 39,
    date: new Date('2024-04-10'),
    time: '14:30',
    reason: 'Diabetes follow-up',
    symptoms: 'None',
    status: 'pending',
    priority: 'low',
    appointmentType: 'follow-up'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await Patient.deleteMany({});
    await MedicalRecord.deleteMany({});
    await Appointment.deleteMany({});
    
    console.log('Cleared existing data');
    
    // Insert sample data
    await Patient.insertMany(samplePatients);
    console.log('Inserted sample patients');
    
    await MedicalRecord.insertMany(sampleMedicalRecords);
    console.log('Inserted sample medical records');
    
    await Appointment.insertMany(sampleAppointments);
    console.log('Inserted sample appointments');
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };