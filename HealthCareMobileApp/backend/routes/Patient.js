const express = require('express');
const { 
  scanQR,
  getPatientByEmail,
  getPatientByEmailStandalone
} = require('../controllers/Patient');

const router = express.Router();

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Backend connected successfully!' });
});


  
// POST /api/patients/scan-qr - Get patient by QR code data
router.post('/scan-qr', scanQR);

// GET /api/patients/email/:email - Get patient by email
router.get('/email/:email', getPatientByEmail);
router.get('/standalone/:email', getPatientByEmailStandalone);


module.exports = router;