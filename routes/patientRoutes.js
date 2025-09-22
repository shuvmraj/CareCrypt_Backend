const express = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  getMedicalRecords,
  getMedicalRecord,
  getPrescriptions,
  getPrescription,
  searchPatients,
  getPatientById
} = require('../controllers/patientController');
const { protect, authorize, canAccessPatientData } = require('../middleware/authMiddleware');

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
  body('personalInfo.dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('personalInfo.gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  body('medicalInfo.bloodGroup')
    .optional()
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .withMessage('Invalid blood group'),
  body('identification.aadharNumber')
    .optional()
    .isLength({ min: 12, max: 12 })
    .isNumeric()
    .withMessage('Aadhar number must be 12 digits')
];

// Patient profile routes (Patient only)
// @route   GET /api/patients/profile
// @desc    Get patient profile
// @access  Private (Patient only)
router.get('/profile', protect, authorize('patient'), getProfile);

// @route   PUT /api/patients/profile
// @desc    Update patient profile
// @access  Private (Patient only)
router.put('/profile', protect, authorize('patient'), updateProfileValidation, updateProfile);

// @route   GET /api/patients/medical-records
// @desc    Get patient medical records
// @access  Private (Patient only)
router.get('/medical-records', protect, authorize('patient'), getMedicalRecords);

// @route   GET /api/patients/medical-records/:id
// @desc    Get specific medical record
// @access  Private (Patient only)
router.get('/medical-records/:id', protect, authorize('patient'), getMedicalRecord);

// @route   GET /api/patients/prescriptions
// @desc    Get patient prescriptions
// @access  Private (Patient only)
router.get('/prescriptions', protect, authorize('patient'), getPrescriptions);

// @route   GET /api/patients/prescriptions/:id
// @desc    Get specific prescription
// @access  Private (Patient only)
router.get('/prescriptions/:id', protect, authorize('patient'), getPrescription);

// Search and access routes (Doctor/Admin only)
// @route   GET /api/patients/search
// @desc    Search patients by Aadhar, phone, or name
// @access  Private (Doctor/Admin only)
router.get('/search', protect, authorize('doctor', 'admin'), searchPatients);

// @route   GET /api/patients/:id
// @desc    Get patient by ID
// @access  Private (Doctor/Admin only)
router.get('/:id', protect, authorize('doctor', 'admin'), canAccessPatientData, getPatientById);

module.exports = router;
