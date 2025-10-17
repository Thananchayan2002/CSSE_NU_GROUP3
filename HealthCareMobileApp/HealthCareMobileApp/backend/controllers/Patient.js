const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');
const Appointment = require('../models/Appointment');

// Decode QR data to extract patient ID
const decodeQRData = (qrData) => {
  try {
    const decoded = Buffer.from(qrData, 'base64').toString();
    const match = decoded.match(/PATIENT_([^_]+)_/);
    return match ? match[1] : null;
  } catch (error) {
    console.error('Error decoding QR data:', error);
    return null;
  }
};


module.exports = {
  // Scan QR code to get patient
  scanQR: async (req, res) => {
    try {
      const { qrData } = req.body;

      if (!qrData) {
        return res.status(400).json({ 
          success: false, 
          message: 'QR code data is required' 
        });
      }

      const qrString = String(qrData);
      let patient = null;

      // Try exact match first
      patient = await Patient.findOne({ qrCode: qrString });
      if (patient) {
        return res.json({
          success: true,
          message: 'Patient found successfully',
          data: {
            patientId: patient.patientId,
            fullName: patient.fullName,
            email: patient.email
          }
        });
      }

      // Try to extract email from QR code
      const emailMatch = qrString.match(/email:\s*([^\n\r\s]+)/i) || 
                         qrString.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      if (emailMatch) {
        const extractedEmail = emailMatch[1].trim();
        patient = await Patient.findOne({ email: extractedEmail });
        if (patient) {
          return res.json({
            success: true,
            message: 'Patient found successfully',
            data: {
              patientId: patient.patientId,
              fullName: patient.fullName,
              email: patient.email
            }
          });
        }
      }

      // Try to extract patient ID
      const patientIdMatch = qrString.match(/patient\s+id:\s*([^\n\r\s]+)/i) ||
                             qrString.match(/\b(PAT\d+)\b/i);
      if (patientIdMatch) {
        const extractedPatientId = patientIdMatch[1] || patientIdMatch[0];
        patient = await Patient.findOne({ patientId: extractedPatientId });
        if (patient) {
          return res.json({
            success: true,
            message: 'Patient found successfully',
            data: {
              patientId: patient.patientId,
              fullName: patient.fullName,
              email: patient.email
            }
          });
        }
      }

      // Patient not found
      return res.status(404).json({ 
        success: false, 
        message: 'Patient not found. Please ensure this is a valid hospital QR code.' 
      });

    } catch (error) {
      console.error('Error scanning QR code:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Server error during QR scan' 
      });
    }
  },

  // Get patient by email (for detailed lookup)
  getPatientByEmail: async (req, res) => {
    try {
      const { email } = req.params;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        });
      }

      const patient = await Patient.findOne({ 
        email: email.toLowerCase(),
        isActive: true 
      });

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
      }

      res.json({
        success: true,
        message: 'Patient found successfully',
        data: patient
      });
    } catch (error) {
      console.error('Error fetching patient by email:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching patient by email',
        error: error.message
      });
    }
  },

  // Get patient details with medical records and appointments
  getPatientDetails: async (req, res) => {
  try {
    const { patientId } = req.params;
    
    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID is required'
      });
    }

    // Get patient basic info
    const patient = await Patient.findOne({ 
      patientId: patientId, 
      isActive: true 
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Get medical records
    const medicalRecords = await MedicalRecord.find({ 
      patientId: patientId 
    }).sort({ date: -1 }).limit(10);

    // Get appointments
    const appointments = await Appointment.find({ 
      patientId: patientId 
    }).sort({ date: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        patient: {
          patientId: patient.patientId,
          fullName: patient.fullName,
          email: patient.email,
          dateOfBirth: patient.dateOfBirth,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
          allergies: patient.allergies,
          existingConditions: patient.existingConditions,
          contactNumber: patient.contactNumber,
          address: patient.address,
          registrationDate: patient.registrationDate
        },
        medicalRecords,
        appointments
      }
    });
  } catch (error) {
    console.error('Error fetching patient details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient details',
      error: error.message
    });
  }
  },

  // Get patient by patient ID (simple)
  getPatientByPatientId: async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const patient = await Patient.findOne({ 
      patientId: patientId, 
      isActive: true 
    }).select('patientId fullName email dateOfBirth gender bloodGroup allergies existingConditions profileImage registrationDate');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Error fetching patient by patient ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient',
      error: error.message
    });
  }
  },

  // Get patient by email (efficient lookup)  
  getPatientByEmailStandalone: async (req, res) => {
  try {
    const { email } = req.params;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const patient = await Patient.findOne({ 
      email: email.toLowerCase(), 
      isActive: true 
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Get medical records
    const medicalRecords = await MedicalRecord.find({ 
      patientId: patient.patientId 
    }).sort({ date: -1 }).limit(10);

    // Get appointments
    const appointments = await Appointment.find({ 
      patientId: patient.patientId 
    }).sort({ date: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        patient: {
          patientId: patient.patientId,
          fullName: patient.fullName,
          email: patient.email,
          dateOfBirth: patient.dateOfBirth,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
          allergies: patient.allergies,
          existingConditions: patient.existingConditions,
          contactNumber: patient.contactNumber,
          address: patient.address,
          registrationDate: patient.registrationDate
        },
        medicalRecords,
        appointments
      }
    });
  } catch (error) {
    console.error('Error fetching patient by email:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient by email',
      error: error.message
    });
  }
  }
};