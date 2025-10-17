const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware to authenticate token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: "Access token required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

// Middleware to check if user is staff (non-patient)
const requireStaff = (req, res, next) => {
  const staffRoles = [
    'admin', 
    'doctor', 
    'nurse', 
    'nurse assistant',
    'lab technician',
    'pharmacist', 
    'radiologist',
    'physiotherapist',
    'receptionist',
    'security guard',
    'cleaner',
    'administrator'
  ];
  
  if (!staffRoles.includes(req.user.role)) {
    return res.status(403).json({ message: "Staff access required" });
  }
  next();
};

module.exports = { 
  authenticateToken, 
  requireAdmin,
  requireStaff,
  verifyToken: authenticateToken,
  isAdmin: requireAdmin 
};