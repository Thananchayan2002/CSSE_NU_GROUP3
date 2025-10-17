const Department = require('../models/Department');

// Get all departments
const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });

    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching departments',
      error: error.message
    });
  }
};

// Get department by ID
const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: department
    });
  } catch (error) {
    console.error('Error fetching department:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching department',
      error: error.message
    });
  }
};

// Create new department
const createDepartment = async (req, res) => {
  try {
    const {
      name,
      description,
      phone,
      email,
      location,
      services,
      operatingHours,
      headOfDepartment,
      roomsAssigned
    } = req.body;

    // Check if department name already exists
    const existingDepartment = await Department.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (existingDepartment) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists'
      });
    }

    // Parse services and rooms if they're strings
    const parsedServices = typeof services === 'string' ? services.split(',').map(s => s.trim()).filter(s => s) : services || [];
    const parsedRooms = typeof roomsAssigned === 'string' ? roomsAssigned.split(',').map(r => r.trim()).filter(r => r) : roomsAssigned || [];

    const department = new Department({
      name,
      description,
      phone,
      email,
      location,
      services: parsedServices,
      operatingHours,
      headOfDepartment,
      roomsAssigned: parsedRooms
    });

    await department.save();

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating department',
      error: error.message
    });
  }
};

// Update department
const updateDepartment = async (req, res) => {
  try {
    const {
      name,
      description,
      phone,
      email,
      location,
      services,
      operatingHours,
      headOfDepartment,
      roomsAssigned
    } = req.body;

    // Check if new name conflicts with existing department
    if (name) {
      const existingDepartment = await Department.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      
      if (existingDepartment) {
        return res.status(400).json({
          success: false,
          message: 'Department with this name already exists'
        });
      }
    }

    // Parse services and rooms if they're strings
    const parsedServices = typeof services === 'string' ? services.split(',').map(s => s.trim()).filter(s => s) : services || [];
    const parsedRooms = typeof roomsAssigned === 'string' ? roomsAssigned.split(',').map(r => r.trim()).filter(r => r) : roomsAssigned || [];

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        phone,
        email,
        location,
        services: parsedServices,
        operatingHours,
        headOfDepartment,
        roomsAssigned: parsedRooms
      },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating department',
      error: error.message
    });
  }
};

// Delete department
const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting department',
      error: error.message
    });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};