const express = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  createMedicalRecord,
  getMedicalRecords,
  createPrescription,
  getPrescriptions,
  getPatientMedicalHistory,
  getAllDoctors
} = require('../controllers/doctorController');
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
  body('professionalInfo.licenseNumber')
    .optional()
    .notEmpty()
    .withMessage('License number cannot be empty'),
  body('professionalInfo.specialization')
    .optional()
    .notEmpty()
    .withMessage('Specialization cannot be empty'),
  body('professionalInfo.experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer')
];

const createMedicalRecordValidation = [
  body('patientId')
    .isMongoId()
    .withMessage('Valid patient ID is required'),
  body('recordType')
    .isIn(['consultation', 'prescription', 'lab_report', 'imaging', 'vaccination', 'surgery', 'emergency', 'other'])
    .withMessage('Invalid record type'),
  body('title')
    .notEmpty()
    .withMessage('Title is required'),
  body('description')
    .notEmpty()
    .withMessage('Description is required'),
  body('visitDate')
    .isISO8601()
    .withMessage('Valid visit date is required')
];

const createPrescriptionValidation = [
  body('patientId')
    .isMongoId()
    .withMessage('Valid patient ID is required'),
  body('medications')
    .isArray({ min: 1 })
    .withMessage('At least one medication is required'),
  body('medications.*.name')
    .notEmpty()
    .withMessage('Medication name is required'),
  body('medications.*.dosage')
    .notEmpty()
    .withMessage('Medication dosage is required'),
  body('medications.*.frequency')
    .notEmpty()
    .withMessage('Medication frequency is required'),
  body('medications.*.duration')
    .notEmpty()
    .withMessage('Medication duration is required'),
  body('medications.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Medication quantity must be at least 1'),
  body('validityPeriod.startDate')
    .isISO8601()
    .withMessage('Valid start date is required'),
  body('validityPeriod.endDate')
    .isISO8601()
    .withMessage('Valid end date is required')
];

// Doctor profile routes (Doctor only)
// @route   GET /api/doctors/profile
// @desc    Get doctor profile
// @access  Private (Doctor only)
router.get('/profile', protect, authorize('doctor'), getProfile);

// @route   PUT /api/doctors/profile
// @desc    Update doctor profile
// @access  Private (Doctor only)
router.put('/profile', protect, authorize('doctor'), updateProfileValidation, updateProfile);

// Medical records routes (Doctor only)
// @route   POST /api/doctors/medical-records
// @desc    Create medical record
// @access  Private (Doctor only)
router.post('/medical-records', protect, authorize('doctor'), createMedicalRecordValidation, createMedicalRecord);

// @route   GET /api/doctors/medical-records
// @desc    Get medical records created by doctor
// @access  Private (Doctor only)
router.get('/medical-records', protect, authorize('doctor'), getMedicalRecords);

// Prescription routes (Doctor only)
// @route   POST /api/doctors/prescriptions
// @desc    Create prescription
// @access  Private (Doctor only)
router.post('/prescriptions', protect, authorize('doctor'), createPrescriptionValidation, createPrescription);

// @route   GET /api/doctors/prescriptions
// @desc    Get prescriptions created by doctor
// @access  Private (Doctor only)
router.get('/prescriptions', protect, authorize('doctor'), getPrescriptions);

// Patient data access routes (Doctor only)
// @route   GET /api/doctors/patients/:patientId/medical-history
// @desc    Get patient medical history
// @access  Private (Doctor only)
router.get('/patients/:patientId/medical-history', protect, authorize('doctor'), getPatientMedicalHistory);

// Admin routes
// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Private (Admin only)
router.get('/', protect, authorize('admin'), getAllDoctors);

module.exports = router;
