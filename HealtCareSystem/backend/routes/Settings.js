const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  getAllSettings,
  getSettingsByCategory,
  updateSetting,
  updateHospitalInfo,
  updateMultipleSettings,
  getSetting,
  deleteSetting
} = require('../controllers/Settings');

// Get all settings
router.get('/', authenticateToken, getAllSettings);

// Get settings by category
router.get('/category/:category', authenticateToken, getSettingsByCategory);

// Get specific setting
router.get('/:settingKey', authenticateToken, getSetting);

// Update hospital information as single record (admin only)
router.put('/hospital', authenticateToken, requireAdmin, updateHospitalInfo);

// Update or create a setting (admin only)
router.put('/', authenticateToken, requireAdmin, updateSetting);

// Update multiple settings (admin only)
router.put('/bulk', authenticateToken, requireAdmin, updateMultipleSettings);

// Delete a setting (admin only)
router.delete('/:settingKey', authenticateToken, requireAdmin, deleteSetting);

module.exports = router;