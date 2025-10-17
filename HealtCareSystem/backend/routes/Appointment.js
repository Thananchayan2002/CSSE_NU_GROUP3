const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getAllAppointments,
  getPatientAppointments,
  getDoctorAppointments,
  getDoctorAppointmentsByEmail,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getAppointmentById,
  getAvailableSlots
} = require('../controllers/Appointment');

// Get all appointments (admin/staff only)
router.get('/', authenticateToken, getAllAppointments);

// Get patient's own appointments
router.get('/patient', authenticateToken, getPatientAppointments);

// Get doctor's appointments by email
router.get('/doctor-email', authenticateToken, getDoctorAppointmentsByEmail);

// Get doctor's appointments
router.get('/doctor/:doctorId', authenticateToken, getDoctorAppointments);

// Update appointment status
router.patch('/:id/status', authenticateToken, updateAppointmentStatus);

// Get available time slots
router.get('/available-slots', authenticateToken, getAvailableSlots);

// Get appointment by ID
router.get('/:id', authenticateToken, getAppointmentById);

// Create new appointment
router.post('/', authenticateToken, createAppointment);

// Update appointment
router.put('/:id', authenticateToken, updateAppointment);

// Cancel appointment
router.patch('/:id/cancel', authenticateToken, cancelAppointment);

module.exports = router;