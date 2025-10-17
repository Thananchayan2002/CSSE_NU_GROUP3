const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin, authenticateToken } = require('../middleware/auth');
const { uploadDoctorImages } = require('../middleware/upload');
const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorsByDepartment
} = require('../controllers/Doctor');

// Routes for viewing doctors (with authentication)
router.get('/', authenticateToken, getAllDoctors);
router.get('/department/:department', authenticateToken, getDoctorsByDepartment);
router.get('/:id', authenticateToken, getDoctorById);

// Admin-only routes for doctor management
router.post('/', verifyToken, isAdmin, uploadDoctorImages, createDoctor);

// Admin-only routes for doctor management
router.post('/', verifyToken, isAdmin, uploadDoctorImages, createDoctor);
router.put('/:id', verifyToken, isAdmin, uploadDoctorImages, updateDoctor);
router.delete('/:id', verifyToken, isAdmin, deleteDoctor);

module.exports = router;