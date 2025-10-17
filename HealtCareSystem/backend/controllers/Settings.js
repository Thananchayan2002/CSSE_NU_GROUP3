const Settings = require('../models/Settings');

// Get all settings
const getAllSettings = async (req, res) => {
  try {
    const settings = await Settings.find().populate('updatedBy', 'displayName email');
    
    // Transform to key-value pairs for easier frontend use
    const settingsMap = {};
    settings.forEach(setting => {
      settingsMap[setting.settingKey] = {
        value: setting.settingValue,
        category: setting.category,
        description: setting.description,
        updatedBy: setting.updatedBy,
        updatedAt: setting.updatedAt
      };
    });
    
    res.json({
      success: true,
      data: settingsMap
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};

// Get settings by category
const getSettingsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    const settings = await Settings.find({ category }).populate('updatedBy', 'displayName email');
    
    // For hospital category, return as single object if it exists
    if (category === 'hospital' && settings.length > 0) {
      const hospitalSetting = settings.find(s => s.settingKey === 'hospitalInfo');
      if (hospitalSetting) {
        return res.json({
          success: true,
          data: hospitalSetting.settingValue
        });
      }
    }
    
    // Fallback to individual settings format for backward compatibility
    const settingsMap = {};
    settings.forEach(setting => {
      settingsMap[setting.settingKey] = {
        value: setting.settingValue,
        description: setting.description,
        updatedBy: setting.updatedBy,
        updatedAt: setting.updatedAt
      };
    });
    
    res.json({
      success: true,
      data: settingsMap
    });
  } catch (error) {
    console.error('Get settings by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};

// Update or create a setting
const updateSetting = async (req, res) => {
  try {
    const { settingKey, settingValue, category, description } = req.body;
    
    if (!settingKey || settingValue === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Setting key, value, and category are required'
      });
    }
    
    const setting = await Settings.findOneAndUpdate(
      { settingKey },
      {
        settingValue,
        category,
        description,
        updatedBy: req.user._id
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    ).populate('updatedBy', 'displayName email');
    
    res.json({
      success: true,
      message: 'Setting updated successfully',
      data: setting
    });
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating setting',
      error: error.message
    });
  }
};

// Update hospital information as single record
const updateHospitalInfo = async (req, res) => {
  try {
    const { hospitalInfo } = req.body;
    
    if (!hospitalInfo) {
      return res.status(400).json({
        success: false,
        message: 'Hospital information is required'
      });
    }
    
    const setting = await Settings.findOneAndUpdate(
      { settingKey: 'hospitalInfo', category: 'hospital' },
      {
        settingValue: hospitalInfo,
        category: 'hospital',
        description: 'Complete hospital information',
        updatedBy: req.user._id
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    ).populate('updatedBy', 'displayName email');
    
    res.json({
      success: true,
      message: 'Hospital information updated successfully',
      data: setting
    });
  } catch (error) {
    console.error('Update hospital info error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating hospital information',
      error: error.message
    });
  }
};

// Update multiple settings
const updateMultipleSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    
    if (!settings || !Array.isArray(settings)) {
      return res.status(400).json({
        success: false,
        message: 'Settings array is required'
      });
    }
    
    const updatePromises = settings.map(({ settingKey, settingValue, category, description }) => {
      return Settings.findOneAndUpdate(
        { settingKey },
        {
          settingValue,
          category,
          description,
          updatedBy: req.user._id
        },
        {
          new: true,
          upsert: true,
          runValidators: true
        }
      );
    });
    
    const updatedSettings = await Promise.all(updatePromises);
    
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: updatedSettings
    });
  } catch (error) {
    console.error('Update multiple settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
};

// Get a specific setting
const getSetting = async (req, res) => {
  try {
    const { settingKey } = req.params;
    
    const setting = await Settings.findOne({ settingKey }).populate('updatedBy', 'displayName email');
    
    if (!setting) {
      return res.status(404).json({
        success: false,
        message: 'Setting not found'
      });
    }
    
    res.json({
      success: true,
      data: setting
    });
  } catch (error) {
    console.error('Get setting error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching setting',
      error: error.message
    });
  }
};

// Delete a setting
const deleteSetting = async (req, res) => {
  try {
    const { settingKey } = req.params;
    
    const setting = await Settings.findOneAndDelete({ settingKey });
    
    if (!setting) {
      return res.status(404).json({
        success: false,
        message: 'Setting not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Setting deleted successfully'
    });
  } catch (error) {
    console.error('Delete setting error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting setting',
      error: error.message
    });
  }
};

module.exports = {
  getAllSettings,
  getSettingsByCategory,
  updateSetting,
  updateHospitalInfo,
  updateMultipleSettings,
  getSetting,
  deleteSetting
};