const Doctor = require('../models/Doctor');
const User = require('../models/User');
const mongoose = require('mongoose');
const path = require('path');

// Get all doctors
const getAllDoctors = async (req, res) => {
  try {
    const { department } = req.query;
    
    // Build query based on department filter
    let query = {};
    if (department) {
      query.department = department;
    }
    
    const doctors = await Doctor.find(query).sort({ createdAt: -1 });
    
    // Add full URL for images
    const doctorsWithFullUrls = doctors.map(doctor => {
      const doctorObj = doctor.toObject();
      if (doctorObj.profileImage) {
        doctorObj.profileImage = `${req.protocol}://${req.get('host')}${doctorObj.profileImage}`;
      }
      if (doctorObj.nicImage) {
        doctorObj.nicImage = `${req.protocol}://${req.get('host')}${doctorObj.nicImage}`;
      }
      return doctorObj;
    });
    
    res.json({
      success: true,
      data: doctorsWithFullUrls
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching doctors',
      error: error.message
    });
  }
};

// Get doctor by ID
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    // Add full URL for images
    const doctorObj = doctor.toObject();
    if (doctorObj.profileImage) {
      doctorObj.profileImage = `${req.protocol}://${req.get('host')}${doctorObj.profileImage}`;
    }
    if (doctorObj.nicImage) {
      doctorObj.nicImage = `${req.protocol}://${req.get('host')}${doctorObj.nicImage}`;
    }
    
    res.json({
      success: true,
      data: doctorObj
    });
  } catch (error) {
    console.error('Error fetching doctor:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching doctor',
      error: error.message
    });
  }
};

// Create new doctor
const createDoctor = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const {
      doctorId,
      name,
      email,
      password,
      phone,
      specialization,
      department,
      experience,
      workingDays,
      workingHours,
      status
    } = req.body;

    // Parse JSON strings if they exist
    const parsedWorkingDays = typeof workingDays === 'string' ? JSON.parse(workingDays) : workingDays;
    const parsedWorkingHours = typeof workingHours === 'string' ? JSON.parse(workingHours) : workingHours;

    // Check if email already exists in Doctor collection
    const existingDoctor = await Doctor.findOne({ email }).session(session);
    if (existingDoctor) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Doctor with this email already exists'
      });
    }

    // Check if email already exists in User collection
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Check if doctorId already exists (if provided)
    if (doctorId) {
      const existingDoctorId = await Doctor.findOne({ doctorId }).session(session);
      if (existingDoctorId) {
        await session.abortTransaction();
        await session.endSession();
        return res.status(400).json({
          success: false,
          message: 'Doctor ID already exists'
        });
      }
    }

    // Handle file uploads
    let profileImagePath = null;
    let nicImagePath = null;

    if (req.files) {
      if (req.files.profileImage && req.files.profileImage[0]) {
        profileImagePath = `/uploads/profiles/${req.files.profileImage[0].filename}`;
      }
      if (req.files.nicImage && req.files.nicImage[0]) {
        nicImagePath = `/uploads/documents/${req.files.nicImage[0].filename}`;
      }
    }

    // Create doctor record
    const doctor = new Doctor({
      doctorId,
      name,
      email,
      phone,
      specialization,
      department,
      experience,
      workingDays: parsedWorkingDays,
      workingHours: parsedWorkingHours,
      status,
      profileImage: profileImagePath,
      nicImage: nicImagePath
    });

    await doctor.save({ session });

    // Create user account for doctor if password is provided
    if (password) {
      const user = new User({
        displayName: name,
        email: email,
        password: password,
        role: 'doctor',
        employeeId: doctor._id.toString(),
        department: department,
        specialization: specialization,
        phoneNumber: phone,
        address: 'Not specified', // Default value
        dateOfBirth: new Date('1990-01-01'), // Default value - should be updated later
        gender: 'other', // Default to 'other' which is valid in enum
        emergencyContact: {
          name: 'Not specified',
          phone: 'Not specified',
          relationship: 'Not specified'
        },
        workSchedule: 'Standard hours' // Required for doctor role
      });

      await user.save({ session });
    }

    // Commit the transaction
    await session.commitTransaction();
    await session.endSession();
    
    // Return doctor with full URLs
    const doctorObj = doctor.toObject();
    if (doctorObj.profileImage) {
      doctorObj.profileImage = `${req.protocol}://${req.get('host')}${doctorObj.profileImage}`;
    }
    if (doctorObj.nicImage) {
      doctorObj.nicImage = `${req.protocol}://${req.get('host')}${doctorObj.nicImage}`;
    }
    
    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctorObj
    });
  } catch (error) {
    // Rollback the transaction on error
    await session.abortTransaction();
    await session.endSession();
    
    console.error('Error creating doctor:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Error creating doctor';
    if (error.code === 11000) {
      if (error.keyPattern?.email) {
        errorMessage = 'Email address is already in use';
      } else if (error.keyPattern?.doctorId) {
        errorMessage = 'Doctor ID is already in use';
      } else {
        errorMessage = 'Duplicate data detected';
      }
    } else if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage,
      error: error.message
    });
  }
};

// Update doctor
const updateDoctor = async (req, res) => {
  try {
    const {
      doctorId,
      name,
      email,
      phone,
      specialization,
      department,
      experience,
      workingDays,
      workingHours,
      status
    } = req.body;

    // Parse JSON strings if they exist
    const parsedWorkingDays = typeof workingDays === 'string' ? JSON.parse(workingDays) : workingDays;
    const parsedWorkingHours = typeof workingHours === 'string' ? JSON.parse(workingHours) : workingHours;

    // Find the existing doctor
    const existingDoctor = await Doctor.findById(req.params.id);
    if (!existingDoctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Prepare update data
    const updateData = {
      doctorId,
      name,
      email,
      phone,
      specialization,
      department,
      experience,
      workingDays: parsedWorkingDays,
      workingHours: parsedWorkingHours,
      status
    };

    // Handle file uploads
    if (req.files) {
      if (req.files.profileImage && req.files.profileImage[0]) {
        updateData.profileImage = `/uploads/profiles/${req.files.profileImage[0].filename}`;
      }
      if (req.files.nicImage && req.files.nicImage[0]) {
        updateData.nicImage = `/uploads/documents/${req.files.nicImage[0].filename}`;
      }
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    // Return doctor with full URLs
    const doctorObj = doctor.toObject();
    if (doctorObj.profileImage) {
      doctorObj.profileImage = `${req.protocol}://${req.get('host')}${doctorObj.profileImage}`;
    }
    if (doctorObj.nicImage) {
      doctorObj.nicImage = `${req.protocol}://${req.get('host')}${doctorObj.nicImage}`;
    }

    res.json({
      success: true,
      message: 'Doctor updated successfully',
      data: doctorObj
    });
  } catch (error) {
    console.error('Error updating doctor:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating doctor',
      error: error.message
    });
  }
};

// Delete doctor
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Doctor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting doctor',
      error: error.message
    });
  }
};

// Get doctors by department
const getDoctorsByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const doctors = await Doctor.find({ 
      department,
      status: 'Active'
    }).sort({ name: 1 });

    res.json({
      success: true,
      data: doctors
    });
  } catch (error) {
    console.error('Error fetching doctors by department:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching doctors by department',
      error: error.message
    });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorsByDepartment
};