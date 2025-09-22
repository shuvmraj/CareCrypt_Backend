const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const updateProfileValidation = [
  body('personalInfo.firstName')
    .optional()
    .notEmpty()
    .withMessage('First name cannot be empty'),
  body('personalInfo.lastName')
    .optional()
    .notEmpty()
    .withMessage('Last name cannot be empty'),
  body('personalInfo.phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('adminType')
    .optional()
    .isIn(['super_admin', 'admin', 'moderator'])
    .withMessage('Invalid admin type')
];

// Admin profile routes (Admin only)
// @route   GET /api/admin/profile
// @desc    Get admin profile
// @access  Private (Admin only)
router.get('/profile', protect, authorize('admin'), getProfile);

// @route   PUT /api/admin/profile
// @desc    Update admin profile
// @access  Private (Admin only)
router.put('/profile', protect, authorize('admin'), updateProfileValidation, updateProfile);

// User management routes (Admin only)
// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', protect, authorize('admin'), getAllUsers);

// @route   GET /api/admin/patients
// @desc    Get all patients
// @access  Private (Admin only)
router.get('/patients', protect, authorize('admin'), getAllPatients);

// @route   GET /api/admin/doctors
// @desc    Get all doctors
// @access  Private (Admin only)
router.get('/doctors', protect, authorize('admin'), getAllDoctors);

// @route   GET /api/admin/search
// @desc    Search users
// @access  Private (Admin only)
router.get('/search', protect, authorize('admin'), searchUsers);

// Verification routes (Admin only)
// @route   PUT /api/admin/doctors/:id/verify
// @desc    Verify doctor
// @access  Private (Admin only)
router.put('/doctors/:id/verify', protect, authorize('admin'), verifyDoctor);

// @route   PUT /api/admin/patients/:id/verify
// @desc    Verify patient
// @access  Private (Admin only)
router.put('/patients/:id/verify', protect, authorize('admin'), verifyPatient);

// User status management routes (Admin only)
// @route   PUT /api/admin/users/:id/deactivate
// @desc    Deactivate user
// @access  Private (Admin only)
router.put('/users/:id/deactivate', protect, authorize('admin'), deactivateUser);

// @route   PUT /api/admin/users/:id/activate
// @desc    Activate user
// @access  Private (Admin only)
router.put('/users/:id/activate', protect, authorize('admin'), activateUser);

// Statistics and analytics routes (Admin only)
// @route   GET /api/admin/statistics
// @desc    Get system statistics
// @access  Private (Admin only)
router.get('/statistics', protect, authorize('admin'), getStatistics);

module.exports = router;
