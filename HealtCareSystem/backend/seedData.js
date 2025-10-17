const mongoose = require('mongoose');
const Department = require('./models/Department');
const Doctor = require('./models/Doctor');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare');
    console.log('Connected to database');
    
    // Add sample departments
    const departments = [
      {
        name: 'Cardiology',
        description: 'Heart and cardiovascular diseases',
        phone: '+1-555-0101',
        email: 'cardiology@hospital.com'
      },
      {
        name: 'Neurology',
        description: 'Brain and nervous system disorders',
        phone: '+1-555-0102',
        email: 'neurology@hospital.com'
      },
      {
        name: 'Orthopedics',
        description: 'Bone, joint and muscle conditions',
        phone: '+1-555-0103',
        email: 'orthopedics@hospital.com'
      },
      {
        name: 'Pediatrics',
        description: 'Medical care for children',
        phone: '+1-555-0104',
        email: 'pediatrics@hospital.com'
      }
    ];

    // Check if departments exist
    const existingDeptCount = await Department.countDocuments();
    if (existingDeptCount === 0) {
      await Department.insertMany(departments);
      console.log('Sample departments added successfully!');
    } else {
      console.log(`${existingDeptCount} departments already exist`);
    }

    // Add sample doctors
    const doctors = [
      {
        name: 'John Smith',
        email: 'john.smith@hospital.com',
        phone: '+1-555-1001',
        specialization: 'Cardiologist',
        department: 'Cardiology',
        experience: 15,
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        workingHours: { start: '09:00', end: '17:00' },
        status: 'Active'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@hospital.com',
        phone: '+1-555-1002',
        specialization: 'Neurologist',
        department: 'Neurology',
        experience: 12,
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        workingHours: { start: '08:00', end: '16:00' },
        status: 'Active'
      },
      {
        name: 'Michael Brown',
        email: 'michael.brown@hospital.com',
        phone: '+1-555-1003',
        specialization: 'Orthopedic Surgeon',
        department: 'Orthopedics',
        experience: 18,
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        workingHours: { start: '07:00', end: '15:00' },
        status: 'Active'
      },
      {
        name: 'Emily Davis',
        email: 'emily.davis@hospital.com',
        phone: '+1-555-1004',
        specialization: 'Pediatrician',
        department: 'Pediatrics',
        experience: 10,
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        workingHours: { start: '09:00', end: '17:00' },
        status: 'Active'
      }
    ];

    // Check if doctors exist
    const existingDocCount = await Doctor.countDocuments();
    if (existingDocCount === 0) {
      await Doctor.insertMany(doctors);
      console.log('Sample doctors added successfully!');
    } else {
      console.log(`${existingDocCount} doctors already exist`);
    }

    console.log('Seeding completed!');
    process.exit(0);
    
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();