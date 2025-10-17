const User = require("../models/User");
const jwt = require("jsonwebtoken");

const allowedRoles = [
  "admin", 
  "doctor", 
  "nurse", 
  "nurse assistant",
  "lab technician",
  "pharmacist", 
  "radiologist",
  "physiotherapist",
  "receptionist",
  "security guard",
  "cleaner",
  "administrator",
  "patient"
];

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "7d",
  });
};

// Generate unique IDs
const generateEmployeeId = () => {
  return 'EMP' + Date.now().toString().slice(-8);
};

const generatePatientId = () => {
  return 'PAT' + Date.now().toString().slice(-8);
};

async function register(req, res) {
  try {
    const { 
      displayName, 
      email, 
      password, 
      role, 
      department, 
      specialization, 
      phoneNumber, 
      address, 
      dateOfBirth, 
      gender, 
      emergencyContact, 
      bloodGroup, 
      medicalHistory, 
      workSchedule 
    } = req.body;

    // Validate required fields
    if (!displayName || !email || !password || !phoneNumber || !address || !dateOfBirth || !gender || !emergencyContact) {
      return res.status(400).json({ 
        message: "All required fields must be provided" 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        message: "Password must be at least 6 characters long" 
      });
    }

    // Validate emergency contact
    if (!emergencyContact.name || !emergencyContact.phone || !emergencyContact.relationship) {
      return res.status(400).json({ 
        message: "Emergency contact details are incomplete" 
      });
    }

    const userRole = allowedRoles.includes(role) ? role : "patient";

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    const userData = {
      displayName,
      email,
      password,
      role: userRole,
      phoneNumber,
      address,
      dateOfBirth: new Date(dateOfBirth),
      gender,
      emergencyContact,
    };

    // Role-specific data
    if (userRole === 'patient') {
      if (!bloodGroup) {
        return res.status(400).json({ message: "Blood group is required for patients" });
      }
      userData.patientId = generatePatientId();
      userData.bloodGroup = bloodGroup;
      userData.medicalHistory = medicalHistory || "";
    } else {
      // Staff members
      userData.employeeId = generateEmployeeId();
      
      if (['doctor', 'nurse', 'receptionist'].includes(userRole)) {
        if (!department || !workSchedule) {
          return res.status(400).json({ 
            message: "Department and work schedule are required for staff members" 
          });
        }
        userData.department = department;
        userData.workSchedule = workSchedule;
      }
      
      if (userRole === 'doctor' && !specialization) {
        return res.status(400).json({ message: "Specialization is required for doctors" });
      }
      
      if (userRole === 'doctor') {
        userData.specialization = specialization;
      }
    }

    const newUser = new User(userData);
    await newUser.save();

    const token = generateToken(newUser._id);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        displayName: newUser.displayName,
        email: newUser.email,
        role: newUser.role,
        employeeId: newUser.employeeId,
        patientId: newUser.patientId,
        department: newUser.department,
        specialization: newUser.specialization,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        displayName: user.displayName,
        email: user.email,
        role: user.role,
        department: user.department,
        employeeId: user.employeeId,
        isActive: user.isActive,
        lastLogin: new Date()
      },
    });

    // Update last login time
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
}

module.exports = { generateToken, register, login };