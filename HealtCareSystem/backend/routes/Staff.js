const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadStaffImages } = require('../middleware/upload');
const {
  getAllStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffByDepartment
} = require('../controllers/Staff');

// All routes require authentication and admin privileges
router.use(verifyToken);
router.use(isAdmin);

// GET /api/staff - Get all staff
router.get('/', getAllStaff);

// GET /api/staff/department/:department - Get staff by department
router.get('/department/:department', getStaffByDepartment);

// GET /api/staff/:id - Get staff by ID
router.get('/:id', getStaffById);

// POST /api/staff - Create new staff
router.post('/', uploadStaffImages, createStaff);

// PUT /api/staff/:id - Update staff
router.put('/:id', uploadStaffImages, updateStaff);

// DELETE /api/staff/:id - Delete staff
router.delete('/:id', deleteStaff);

module.exports = router;