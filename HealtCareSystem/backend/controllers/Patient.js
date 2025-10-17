const Patient = require('../models/Patient');
const User = require('../models/User');
const mongoose = require('mongoose');
const QRCode = require('qrcode');

// Generate unique patient ID
const generatePatientId = () => {
  return 'PAT' + Date.now().toString().slice(-8);
};

// Generate encrypted QR data
const generateQRData = (patientId) => {
  // Simple approach: just encode the patient ID with a prefix
  // In production, you'd want proper encryption
  const data = `PATIENT_${patientId}_${Date.now()}`;
  return Buffer.from(data).toString('base64');
};

// Register new patient
const registerPatient = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    const {
      fullName,
      dateOfBirth,
      gender,
      address,
      contactNumber,
      email,
      nicNumber,
      bloodGroup,
      allergies,
      existingConditions,
      password
    } = req.body;

    // Validate required fields
    if (!fullName || !dateOfBirth || !gender || !address || !contactNumber || 
        !email || !nicNumber || !bloodGroup || !password) {
      console.log('Missing required fields:', {
        fullName: !!fullName,
        dateOfBirth: !!dateOfBirth,
        gender: !!gender,
        address: !!address,
        contactNumber: !!contactNumber,
        email: !!email,
        nicNumber: !!nicNumber,
        bloodGroup: !!bloodGroup,
        password: !!password
      });
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    // Check if email already exists in User collection
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      console.log(`Email ${email} already exists in Users table for user: ${existingUser.displayName} (${existingUser.role})`);
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
        details: `The email ${email} is already registered in the system`
      });
    }

    // Check if email already exists in Patient collection
    const existingPatient = await Patient.findOne({ email }).session(session);
    if (existingPatient) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Patient with this email already exists'
      });
    }

    // Check if NIC already exists
    const existingNIC = await Patient.findOne({ nicNumber }).session(session);
    if (existingNIC) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Patient with this NIC number already exists'
      });
    }

    // Generate unique patient ID
    let patientId;
    let patientIdExists = true;
    while (patientIdExists) {
      patientId = generatePatientId();
      const existingPatientId = await Patient.findOne({ patientId }).session(session);
      if (!existingPatientId) {
        patientIdExists = false;
      }
    }

    // Handle file uploads
    let profileImagePath = null;
    let nicFrontImagePath = null;
    let nicBackImagePath = null;

    if (req.files) {
      if (req.files.profileImage && req.files.profileImage[0]) {
        profileImagePath = `/uploads/profiles/${req.files.profileImage[0].filename}`;
      }
      if (req.files.nicFrontImage && req.files.nicFrontImage[0]) {
        nicFrontImagePath = `/uploads/documents/${req.files.nicFrontImage[0].filename}`;
      }
      if (req.files.nicBackImage && req.files.nicBackImage[0]) {
        nicBackImagePath = `/uploads/documents/${req.files.nicBackImage[0].filename}`;
      }
    }

    // Validate required images
    if (!profileImagePath || !nicFrontImagePath || !nicBackImagePath) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Profile image, NIC front image, and NIC back image are required'
      });
    }

    // Generate QR code data and image
    const qrCodeData = generateQRData(patientId);
    const qrCodeImage = await QRCode.toDataURL(qrCodeData);

    // Create user record first (following doctor pattern)
    const user = new User({
      displayName: fullName,
      email: email.toLowerCase(),
      password: password,
      role: 'patient',
      phoneNumber: contactNumber,
      address: address,
      dateOfBirth: new Date(dateOfBirth),
      gender: gender,
      patientId: patientId,
      bloodGroup: bloodGroup,
      isActive: true
    });

    await user.save({ session });

    // Create patient record
    const patient = new Patient({
      patientId,
      fullName,
      dateOfBirth: new Date(dateOfBirth),
      gender,
      address,
      contactNumber,
      email: email.toLowerCase(),
      nicNumber,
      nicFrontImage: nicFrontImagePath,
      nicBackImage: nicBackImagePath,
      bloodGroup,
      allergies: allergies || '',
      existingConditions: existingConditions || '',
      profileImage: profileImagePath,
      qrCode: qrCodeImage,
      qrCodeData: qrCodeData,
      userId: user._id,
      isActive: true
    });

    await patient.save({ session });

    // Commit the transaction
    await session.commitTransaction();
    await session.endSession();
    
    // Return patient with full URLs (following doctor pattern)
    const patientObj = patient.toObject();
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}${patientObj.profileImage}`;
    }
    if (patientObj.nicFrontImage) {
      patientObj.nicFrontImage = `${req.protocol}://${req.get('host')}${patientObj.nicFrontImage}`;
    }
    if (patientObj.nicBackImage) {
      patientObj.nicBackImage = `${req.protocol}://${req.get('host')}${patientObj.nicBackImage}`;
    }
    
    res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      patient: patientObj
    });

  } catch (error) {
    // Rollback the transaction on error
    await session.abortTransaction();
    await session.endSession();
    
    console.error('Error registering patient:', error);
    
    // Provide more specific error messages (following doctor pattern)
    let errorMessage = 'Error registering patient';
    if (error.code === 11000) {
      if (error.keyPattern?.email) {
        errorMessage = 'Email address is already in use';
      } else if (error.keyPattern?.nicNumber) {
        errorMessage = 'NIC number is already in use';
      } else if (error.keyPattern?.patientId) {
        errorMessage = 'Patient ID is already in use';
      } else {
        errorMessage = 'Duplicate data detected';
      }
    } else if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      errorMessage = `Validation error: ${validationErrors.join(', ')}`;
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find({ isActive: true })
      .select('-password -qrCodeData -nicFrontImage -nicBackImage')
      .sort({ registrationDate: -1 });
    
    // Add full URL for images
    const patientsWithFullUrls = patients.map(patient => {
      const patientObj = patient.toObject();
      if (patientObj.profileImage) {
        patientObj.profileImage = `${req.protocol}://${req.get('host')}${patientObj.profileImage}`;
      }
      return patientObj;
    });
    
    res.json({
      success: true,
      data: patientsWithFullUrls
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patients',
      error: error.message
    });
  }
};

// Get patient by ID
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'displayName email isActive')
      .select('-qrCodeData');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Add full URL for images
    const patientObj = patient.toObject();
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}${patientObj.profileImage}`;
    }
    if (patientObj.nicFrontImage) {
      patientObj.nicFrontImage = `${req.protocol}://${req.get('host')}${patientObj.nicFrontImage}`;
    }
    if (patientObj.nicBackImage) {
      patientObj.nicBackImage = `${req.protocol}://${req.get('host')}${patientObj.nicBackImage}`;
    }
    
    res.json({
      success: true,
      data: patientObj
    });
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient',
      error: error.message
    });
  }
};

// Get patient by Patient ID (for QR code scanning)
const getPatientByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const patient = await Patient.findOne({ patientId, isActive: true })
      .select('patientId fullName dateOfBirth gender bloodGroup allergies existingConditions profileImage registrationDate')
      .populate('userId', 'displayName email');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Add full URL for profile image
    const patientObj = patient.toObject();
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}${patientObj.profileImage}`;
    }
    
    res.json({
      success: true,
      data: patientObj
    });
  } catch (error) {
    console.error('Error fetching patient by patient ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient',
      error: error.message
    });
  }
};

// Delete patient (soft delete - mark as inactive)
const deletePatient = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }
    
    // Find the patient
    const patient = await Patient.findById(id).session(session);
    if (!patient) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Soft delete - mark as inactive
    await Patient.findByIdAndUpdate(
      id,
      { 
        isActive: false,
        deletedAt: new Date()
      },
      { session }
    );
    
    // Also deactivate the associated user account
    if (patient.userId) {
      await User.findByIdAndUpdate(
        patient.userId,
        { 
          isActive: false,
          deletedAt: new Date()
        },
        { session }
      );
    }
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error deleting patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting patient',
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

// Update patient (for edit functionality)
const updatePatient = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }
    
    // Remove fields that shouldn't be updated directly
    delete updateData.patientId;
    delete updateData.userId;
    delete updateData.qrCode;
    delete updateData.registrationDate;
    
    // Handle file uploads if present
    if (req.files) {
      if (req.files.profileImage) {
        updateData.profileImage = req.files.profileImage[0].path.replace(/\\/g, '/');
      }
      if (req.files.nicImage) {
        updateData.nicImage = req.files.nicImage[0].path.replace(/\\/g, '/');
      }
    }
    
    // Update patient
    const updatedPatient = await Patient.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { 
        new: true, 
        session,
        runValidators: true 
      }
    ).populate('userId', 'displayName email');
    
    if (!updatedPatient) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    await session.commitTransaction();
    
    // Add full URLs for images
    const patientObj = updatedPatient.toObject();
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}/${patientObj.profileImage}`;
    }
    if (patientObj.nicImage) {
      patientObj.nicImage = `${req.protocol}://${req.get('host')}/${patientObj.nicImage}`;
    }
    if (patientObj.qrCode) {
      patientObj.qrCode = `${req.protocol}://${req.get('host')}/${patientObj.qrCode}`;
    }
    
    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: patientObj
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error updating patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating patient',
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

// Get patient profile by userId (for patients to view their own profile)
const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id; // From authentication middleware
    
    const patient = await Patient.findOne({ 
      userId: userId,
      isActive: true 
    }).populate('userId', 'displayName email isActive');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }
    
    // Convert to object and add full URLs for images
    const patientObj = patient.toObject();
    
    // Add full URLs for images
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}/${patientObj.profileImage}`;
    }
    if (patientObj.nicFrontImage) {
      patientObj.nicFrontImage = `${req.protocol}://${req.get('host')}/${patientObj.nicFrontImage}`;
    }
    if (patientObj.nicBackImage) {
      patientObj.nicBackImage = `${req.protocol}://${req.get('host')}/${patientObj.nicBackImage}`;
    }
    if (patientObj.qrCode) {
      patientObj.qrCode = `${req.protocol}://${req.get('host')}/${patientObj.qrCode}`;
    }
    
    res.json({
      success: true,
      message: 'Patient profile retrieved successfully',
      data: patientObj
    });
  } catch (error) {
    console.error('Error getting patient profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving patient profile',
      error: error.message
    });
  }
};

// Update patient profile by userId (for patients to update their own profile)
const updateMyProfile = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const userId = req.user.id; // From authentication middleware
    const updateData = req.body;
    
    // Find patient by userId
    const existingPatient = await Patient.findOne({ 
      userId: userId,
      isActive: true 
    }).session(session);
    
    if (!existingPatient) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }
    
    // Only allow certain fields to be updated by patients
    const allowedFields = [
      'fullName', 
      'contactNumber', 
      'email', 
      'address', 
      'allergies', 
      'existingConditions'
    ];
    
    const filteredUpdateData = {};
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        filteredUpdateData[field] = updateData[field];
      }
    });
    
    // Update patient
    const updatedPatient = await Patient.findByIdAndUpdate(
      existingPatient._id,
      { ...filteredUpdateData, updatedAt: new Date() },
      { 
        new: true, 
        session,
        runValidators: true 
      }
    ).populate('userId', 'displayName email isActive');
    
    if (!updatedPatient) {
      await session.abortTransaction();
      await session.endSession();
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    await session.commitTransaction();
    
    // Convert to object and add full URLs for images
    const patientObj = updatedPatient.toObject();
    
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}/${patientObj.profileImage}`;
    }
    if (patientObj.nicFrontImage) {
      patientObj.nicFrontImage = `${req.protocol}://${req.get('host')}/${patientObj.nicFrontImage}`;
    }
    if (patientObj.nicBackImage) {
      patientObj.nicBackImage = `${req.protocol}://${req.get('host')}/${patientObj.nicBackImage}`;
    }
    if (patientObj.qrCode) {
      patientObj.qrCode = `${req.protocol}://${req.get('host')}/${patientObj.qrCode}`;
    }
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: patientObj
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error updating patient profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

// Get patient by email
const getPatientByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    
    const patient = await Patient.findOne({ email: email.toLowerCase(), isActive: true })
      .select('-qrCodeData');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    const patientObj = patient.toObject();
    if (patientObj.profileImage) {
      patientObj.profileImage = `${req.protocol}://${req.get('host')}${patientObj.profileImage}`;
    }
    
    res.json({
      success: true,
      data: patientObj
    });
  } catch (error) {
    console.error('Error fetching patient by email:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient',
      error: error.message
    });
  }
};

module.exports = {
  registerPatient,
  getAllPatients,
  getPatientById,
  getPatientByPatientId,
  getPatientByEmail,
  deletePatient,
  updatePatient,
  getMyProfile,
  updateMyProfile
};