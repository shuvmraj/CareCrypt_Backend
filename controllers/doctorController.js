const { validationResult } = require('express-validator');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const User = require('../models/User');

// @desc    Get doctor profile
// @route   GET /api/doctors/profile
// @access  Private (Doctor only)
const getProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    res.json({
      success: true,
      data: doctor
    });
  } catch (error) {
    console.error('Get doctor profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private (Doctor only)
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

    const doctor = await Doctor.findOne({ userId: req.user._id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    // Update profile fields
    const updateData = req.body;
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        if (key === 'personalInfo' || key === 'professionalInfo' || key === 'identification') {
          doctor[key] = { ...doctor[key], ...updateData[key] };
        } else {
          doctor[key] = updateData[key];
        }
      }
    });

    await doctor.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: doctor
    });
  } catch (error) {
    console.error('Update doctor profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Create medical record
// @route   POST /api/doctors/medical-records
// @access  Private (Doctor only)
const createMedicalRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    const { patientId, ...recordData } = req.body;
    
    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Create medical record
    const medicalRecord = await MedicalRecord.create({
      ...recordData,
      patientId,
      doctorId: doctor._id
    });

    // Populate patient and doctor info
    await medicalRecord.populate([
      { path: 'patientId', select: 'personalInfo identification' },
      { path: 'doctorId', select: 'personalInfo professionalInfo' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Medical record created successfully',
      data: medicalRecord
    });
  } catch (error) {
    console.error('Create medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create medical record',
      error: error.message
    });
  }
};

// @desc    Get medical records created by doctor
// @route   GET /api/doctors/medical-records
// @access  Private (Doctor only)
const getMedicalRecords = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    const { page = 1, limit = 10, patientId, recordType } = req.query;
    const query = { doctorId: doctor._id };

    if (patientId) {
      query.patientId = patientId;
    }
    if (recordType) {
      query.recordType = recordType;
    }

    const records = await MedicalRecord.find(query)
      .populate('patientId', 'personalInfo identification')
      .sort({ visitDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MedicalRecord.countDocuments(query);

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get medical records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get medical records',
      error: error.message
    });
  }
};

// @desc    Create prescription
// @route   POST /api/doctors/prescriptions
// @access  Private (Doctor only)
const createPrescription = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    const { patientId, ...prescriptionData } = req.body;
    
    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Create prescription
    const prescription = await Prescription.create({
      ...prescriptionData,
      patientId,
      doctorId: doctor._id
    });

    // Populate patient and doctor info
    await prescription.populate([
      { path: 'patientId', select: 'personalInfo identification' },
      { path: 'doctorId', select: 'personalInfo professionalInfo' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription
    });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create prescription',
      error: error.message
    });
  }
};

// @desc    Get prescriptions created by doctor
// @route   GET /api/doctors/prescriptions
// @access  Private (Doctor only)
const getPrescriptions = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }

    const { page = 1, limit = 10, patientId, status } = req.query;
    const query = { doctorId: doctor._id };

    if (patientId) {
      query.patientId = patientId;
    }
    if (status) {
      query.status = status;
    }

    const prescriptions = await Prescription.find(query)
      .populate('patientId', 'personalInfo identification')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Prescription.countDocuments(query);

    res.json({
      success: true,
      data: {
        prescriptions,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get prescriptions',
      error: error.message
    });
  }
};

// @desc    Get patient medical history
// @route   GET /api/doctors/patients/:patientId/medical-history
// @access  Private (Doctor only)
const getPatientMedicalHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10, recordType } = req.query;

    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const query = { patientId };
    if (recordType) {
      query.recordType = recordType;
    }

    const records = await MedicalRecord.find(query)
      .populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization')
      .sort({ visitDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const prescriptions = await Prescription.find({ patientId })
      .populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization')
      .sort({ createdAt: -1 })
      .limit(5);

    const total = await MedicalRecord.countDocuments(query);

    res.json({
      success: true,
      data: {
        patient: {
          id: patient._id,
          personalInfo: patient.personalInfo,
          medicalInfo: patient.medicalInfo,
          identification: patient.identification
        },
        medicalRecords: {
          records,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
          }
        },
        recentPrescriptions: prescriptions
      }
    });
  } catch (error) {
    console.error('Get patient medical history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get patient medical history',
      error: error.message
    });
  }
};

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private (Admin only)
const getAllDoctors = async (req, res) => {
  try {
    const { page = 1, limit = 10, specialization, isVerified } = req.query;
    const query = {};

    if (specialization) {
      query['professionalInfo.specialization'] = new RegExp(specialization, 'i');
    }
    if (isVerified !== undefined) {
      query.isVerified = isVerified === 'true';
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

module.exports = {
  getProfile,
  updateProfile,
  createMedicalRecord,
  getMedicalRecords,
  createPrescription,
  getPrescriptions,
  getPatientMedicalHistory,
  getAllDoctors
};
