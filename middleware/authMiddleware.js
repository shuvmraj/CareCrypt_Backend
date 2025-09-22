const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user not found'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated'
        });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token'
    });
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, please login'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }

    next();
  };
};

// Get user profile based on role
const getUserProfile = async (req, res, next) => {
  try {
    let profile = null;
    
    switch (req.user.role) {
      case 'patient':
        profile = await Patient.findOne({ userId: req.user._id });
        break;
      case 'doctor':
        profile = await Doctor.findOne({ userId: req.user._id });
        break;
      case 'admin':
        profile = await Admin.findOne({ userId: req.user._id });
        break;
    }

    req.userProfile = profile;
    next();
  } catch (error) {
    console.error('Error getting user profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting user profile'
    });
  }
};

// Check if user can access patient data
const canAccessPatientData = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Admin can access all patient data
    if (userRole === 'admin') {
      return next();
    }

    // Patient can only access their own data
    if (userRole === 'patient') {
      const patient = await Patient.findOne({ userId });
      if (patient && patient._id.toString() === patientId) {
        return next();
      }
    }

    // Doctor can access patient data (you might want to add additional checks here)
    if (userRole === 'doctor') {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this patient data'
    });
  } catch (error) {
    console.error('Error checking patient data access:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking access permissions'
    });
  }
};

module.exports = {
  generateToken,
  protect,
  authorize,
  getUserProfile,
  canAccessPatientData
};
