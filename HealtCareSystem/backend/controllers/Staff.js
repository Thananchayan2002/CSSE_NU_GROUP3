const Staff = require('../models/Staff');
const User = require('../models/User');
const mongoose = require('mongoose');
const path = require('path');

// Get all staff
const getAllStaff = async (req, res) => {
  try {
    const staff = await Staff.find().sort({ createdAt: -1 });
    
    // Add full URL for images
    const staffWithFullUrls = staff.map(staffMember => {
      const staffObj = staffMember.toObject();
      if (staffObj.profileImage) {
        staffObj.profileImage = `${req.protocol}://${req.get('host')}${staffObj.profileImage}`;
      }
      if (staffObj.nicImage) {
        staffObj.nicImage = `${req.protocol}://${req.get('host')}${staffObj.nicImage}`;
      }
      return staffObj;
    });
    
    res.json({
      success: true,
      data: staffWithFullUrls
    });
  } catch (error) {
    console.error('Error fetching staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching staff',
      error: error.message
    });
  }
};

// Get staff by ID
const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Add full URL for images
    const staffObj = staff.toObject();
    if (staffObj.profileImage) {
      staffObj.profileImage = `${req.protocol}://${req.get('host')}${staffObj.profileImage}`;
    }
    if (staffObj.nicImage) {
      staffObj.nicImage = `${req.protocol}://${req.get('host')}${staffObj.nicImage}`;
    }
    
    res.json({
      success: true,
      data: staffObj
    });
  } catch (error) {
    console.error('Error fetching staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching staff',
      error: error.message
    });
  }
};

// Create new staff
const createStaff = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const {
      staffId,
      name,
      role,
      department,
      contact,
      email,
      password,
      shift,
      status
    } = req.body;

    // Check if email already exists in Staff collection
    const existingStaff = await Staff.findOne({ email }).session(session);
    if (existingStaff) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Staff member with this email already exists'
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

    // Check if staffId already exists (if provided)
    if (staffId) {
      const existingStaffId = await Staff.findOne({ staffId }).session(session);
      if (existingStaffId) {
        await session.abortTransaction();
        await session.endSession();
        return res.status(400).json({
          success: false,
          message: 'Staff ID already exists'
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

    // Create staff record
    const staff = new Staff({
      staffId,
      name,
      role,
      department,
      contact,
      email,
      shift,
      status,
      profileImage: profileImagePath,
      nicImage: nicImagePath
    });

    await staff.save({ session });

    // Create user account for staff if password is provided
    if (password) {
      // Convert role to lowercase for user schema enum
      const userRole = role.toLowerCase().replace(' ', ' ');
      
      const user = new User({
        displayName: name,
        email: email,
        password: password,
        role: userRole,
        employeeId: staff._id.toString(),
        department: department,
        phoneNumber: contact,
        address: 'Not specified', // Default value
        dateOfBirth: new Date('1990-01-01'), // Default value - should be updated later
        gender: 'other', // Default to 'other' which is valid in enum
        emergencyContact: {
          name: 'Not specified',
          phone: 'Not specified',
          relationship: 'Not specified'
        },
        workSchedule: shift || 'Standard hours' // Use shift or default
      });

      await user.save({ session });
    }

    // Commit the transaction
    await session.commitTransaction();
    await session.endSession();
    
    // Return staff with full URLs
    const staffObj = staff.toObject();
    if (staffObj.profileImage) {
      staffObj.profileImage = `${req.protocol}://${req.get('host')}${staffObj.profileImage}`;
    }
    if (staffObj.nicImage) {
      staffObj.nicImage = `${req.protocol}://${req.get('host')}${staffObj.nicImage}`;
    }
    
    res.status(201).json({
      success: true,
      message: 'Staff created successfully',
      data: staffObj
    });
  } catch (error) {
    // Rollback the transaction on error
    await session.abortTransaction();
    await session.endSession();
    
    console.error('Error creating staff:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Error creating staff';
    if (error.code === 11000) {
      if (error.keyPattern?.email) {
        errorMessage = 'Email address is already in use';
      } else if (error.keyPattern?.staffId) {
        errorMessage = 'Staff ID is already in use';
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

// Update staff
const updateStaff = async (req, res) => {
  try {
    const {
      staffId,
      name,
      role,
      department,
      contact,
      email,
      shift,
      status
    } = req.body;

    // Find the existing staff
    const existingStaff = await Staff.findById(req.params.id);
    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    // Prepare update data
    const updateData = {
      staffId,
      name,
      role,
      department,
      contact,
      email,
      shift,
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

    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    // Return staff with full URLs
    const staffObj = staff.toObject();
    if (staffObj.profileImage) {
      staffObj.profileImage = `${req.protocol}://${req.get('host')}${staffObj.profileImage}`;
    }
    if (staffObj.nicImage) {
      staffObj.nicImage = `${req.protocol}://${req.get('host')}${staffObj.nicImage}`;
    }

    res.json({
      success: true,
      message: 'Staff member updated successfully',
      data: staffObj
    });
  } catch (error) {
    console.error('Error updating staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating staff',
      error: error.message
    });
  }
};

// Delete staff
const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.json({
      success: true,
      message: 'Staff member deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting staff',
      error: error.message
    });
  }
};

// Get staff by department
const getStaffByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const staff = await Staff.find({ 
      department,
      status: 'Active'
    }).sort({ name: 1 });

    res.json({
      success: true,
      data: staff
    });
  } catch (error) {
    console.error('Error fetching staff by department:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching staff by department',
      error: error.message
    });
  }
};

module.exports = {
  getAllStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffByDepartment
};