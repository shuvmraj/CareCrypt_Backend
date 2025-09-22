const { validationResult } = require('express-validator');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');

// @desc    Get admin profile
// @route   GET /api/admin/profile
// @access  Private (Admin only)
const getProfile = async (req, res) => {
  try {
    const admin = await Admin.findOne({ userId: req.user._id });
    
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin profile not found'
      });
    }

    res.json({
      success: true,
      data: admin
    });
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Update admin profile
// @route   PUT /api/admin/profile
// @access  Private (Admin only)
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const admin = await Admin.findOne({ userId: req.user._id });
    
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin profile not found'
      });
    }

    // Update profile fields
    const updateData = req.body;
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        if (key === 'personalInfo' || key === 'permissions') {
          admin[key] = { ...admin[key], ...updateData[key] };
        } else {
          admin[key] = updateData[key];
        }
      }
    });

    await admin.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: admin
    });
  } catch (error) {
    console.error('Update admin profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, isActive } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
      error: error.message
    });
  }
};

// @desc    Get all patients
// @route   GET /api/admin/patients
// @access  Private (Admin only)
const getAllPatients = async (req, res) => {
  try {
    const { page = 1, limit = 10, isVerified, bloodGroup } = req.query;
    const query = {};

    if (isVerified !== undefined) {
      query.isVerified = isVerified === 'true';
    }
    if (bloodGroup) {
      query['medicalInfo.bloodGroup'] = bloodGroup;
    }

    const patients = await Patient.find(query)
      .populate('userId', 'email isActive lastLogin')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Patient.countDocuments(query);

    res.json({
      success: true,
      data: {
        patients,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get all patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get patients',
      error: error.message
    });
  }
};

// @desc    Get all doctors
// @route   GET /api/admin/doctors
// @access  Private (Admin only)
const getAllDoctors = async (req, res) => {
  try {
    const { page = 1, limit = 10, isVerified, specialization } = req.query;
    const query = {};

    if (isVerified !== undefined) {
      query.isVerified = isVerified === 'true';
    }
    if (specialization) {
      query['professionalInfo.specialization'] = new RegExp(specialization, 'i');
    }

    const doctors = await Doctor.find(query)
      .populate('userId', 'email isActive lastLogin')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Doctor.countDocuments(query);

    res.json({
      success: true,
      data: {
        doctors,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get all doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get doctors',
      error: error.message
    });
  }
};

// @desc    Verify doctor
// @route   PUT /api/admin/doctors/:id/verify
// @access  Private (Admin only)
const verifyDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    doctor.isVerified = true;
    await doctor.save();

    res.json({
      success: true,
      message: 'Doctor verified successfully',
      data: doctor
    });
  } catch (error) {
    console.error('Verify doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify doctor',
      error: error.message
    });
  }
};

// @desc    Verify patient
// @route   PUT /api/admin/patients/:id/verify
// @access  Private (Admin only)
const verifyPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    patient.isVerified = true;
    await patient.save();

    res.json({
      success: true,
      message: 'Patient verified successfully',
      data: patient
    });
  } catch (error) {
    console.error('Verify patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify patient',
      error: error.message
    });
  }
};

// @desc    Deactivate user
// @route   PUT /api/admin/users/:id/deactivate
// @access  Private (Admin only)
const deactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate user',
      error: error.message
    });
  }
};

// @desc    Activate user
// @route   PUT /api/admin/users/:id/activate
// @access  Private (Admin only)
const activateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = true;
    await user.save();

    res.json({
      success: true,
      message: 'User activated successfully'
    });
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to activate user',
      error: error.message
    });
  }
};

// @desc    Get system statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin only)
const getStatistics = async (req, res) => {
  try {
    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      totalAdmins,
      totalMedicalRecords,
      totalPrescriptions,
      verifiedPatients,
      verifiedDoctors,
      activeUsers,
      recentRegistrations
    ] = await Promise.all([
      User.countDocuments(),
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Admin.countDocuments(),
      MedicalRecord.countDocuments(),
      Prescription.countDocuments(),
      Patient.countDocuments({ isVerified: true }),
      Doctor.countDocuments({ isVerified: true }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
    ]);

    // Get recent medical records
    const recentMedicalRecords = await MedicalRecord.find()
      .populate('patientId', 'personalInfo.firstName personalInfo.lastName')
      .populate('doctorId', 'personalInfo.firstName personalInfo.lastName')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalPatients,
          totalDoctors,
          totalAdmins,
          totalMedicalRecords,
          totalPrescriptions,
          verifiedPatients,
          verifiedDoctors,
          activeUsers,
          recentRegistrations
        },
        recentActivity: {
          medicalRecords: recentMedicalRecords
        }
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics',
      error: error.message
    });
  }
};

// @desc    Search users
// @route   GET /api/admin/search
// @access  Private (Admin only)
const searchUsers = async (req, res) => {
  try {
    const { query, role } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchQuery = { $text: { $search: query } };
    if (role) {
      searchQuery.role = role;
    }

    const users = await User.find(searchQuery)
      .select('-password')
      .limit(20);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users',
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  getAllPatients,
  getAllDoctors,
  verifyDoctor,
  verifyPatient,
  deactivateUser,
  activateUser,
  getStatistics,
  searchUsers
};
