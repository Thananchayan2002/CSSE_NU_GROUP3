const express = require('express');
const { 
  registerPatient, 
  getAllPatients, 
  getPatientById, 
  getPatientByPatientId,
  getPatientByEmail,
  deletePatient,
  updatePatient,
  getMyProfile,
  updateMyProfile
} = require('../controllers/Patient');
const { testController } = require('../controllers/PatientSimple');
const { authenticateToken, requireStaff } = require('../middleware/auth');
const { uploadPatientImages } = require('../middleware/upload');

const router = express.Router();

// Routes
// Test route
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Patient routes working' });
});

// Simple registration without file upload for testing
router.post('/register-simple', authenticateToken, requireStaff, testController);

// POST /api/patients/register - Register new patient (staff only)
router.post('/register', authenticateToken, requireStaff, uploadPatientImages, registerPatient);

// GET /api/patients/my-profile - Get current patient's profile (patient only)
router.get('/my-profile', authenticateToken, getMyProfile);

// PUT /api/patients/my-profile - Update current patient's profile (patient only)
router.put('/my-profile', authenticateToken, updateMyProfile);

// GET /api/patients - Get all patients (staff only)
router.get('/', authenticateToken, requireStaff, getAllPatients);

// GET /api/patients/:id - Get patient by database ID (staff only)
router.get('/:id', authenticateToken, requireStaff, getPatientById);

// GET /api/patients/patient-id/:patientId - Get patient by patient ID (for QR scanning)
router.get('/patient-id/:patientId', authenticateToken, getPatientByPatientId);

// GET /api/patients/email/:email - Get patient by email
router.get('/email/:email', authenticateToken, getPatientByEmail);

// PUT /api/patients/:id - Update patient (staff only)
router.put('/:id', authenticateToken, requireStaff, uploadPatientImages, updatePatient);

// DELETE /api/patients/:id - Delete patient (staff only)
router.delete('/:id', authenticateToken, requireStaff, deletePatient);

module.exports = router;