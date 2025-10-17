const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin, authenticateToken } = require('../middleware/auth');
const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
} = require('../controllers/Department');

// Routes for viewing departments (with authentication)
router.get('/', authenticateToken, getAllDepartments);
router.get('/:id', authenticateToken, getDepartmentById);

// Admin-only routes for department management
router.post('/', verifyToken, isAdmin, createDepartment);
router.put('/:id', verifyToken, isAdmin, updateDepartment);
router.delete('/:id', verifyToken, isAdmin, deleteDepartment);

module.exports = router;