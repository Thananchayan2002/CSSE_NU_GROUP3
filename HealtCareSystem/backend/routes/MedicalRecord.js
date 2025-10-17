const express = require('express');
const router = express.Router();
const { createMedicalRecord, getMedicalRecordsByPatient, updateMedicalRecord, deleteMedicalRecord, searchPatients, getDepartments, getDoctorsByDepartment } = require('../controllers/MedicalRecord');
const { authenticateToken } = require('../middleware/auth');

router.get('/search/patients', authenticateToken, searchPatients);
router.get('/departments', authenticateToken, getDepartments);
router.get('/doctors', authenticateToken, getDoctorsByDepartment);
router.post('/', authenticateToken, createMedicalRecord);
router.get('/patient/:patientId', authenticateToken, getMedicalRecordsByPatient);
router.put('/:id', authenticateToken, updateMedicalRecord);
router.delete('/:id', authenticateToken, deleteMedicalRecord);

module.exports = router;
