const Patient = require('../models/Patient');
const User = require('../models/User');

// Simple test function
const testController = async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Patient controller is working',
      body: req.body
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error in patient controller',
      error: error.message
    });
  }
};

module.exports = {
  testController
};