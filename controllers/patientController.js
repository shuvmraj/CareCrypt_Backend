const { validationResult } = require('express-validator');
const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const User = require('../models/User');

// @desc    Get patient profile
// @route   GET /api/patients/profile
// @access  Private (Patient only)
const getProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private (Patient only)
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

    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    // Update profile fields
    const updateData = req.body;
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        if (key === 'personalInfo' || key === 'medicalInfo' || key === 'identification') {
          patient[key] = { ...patient[key], ...updateData[key] };
        } else {
          patient[key] = updateData[key];
        }
      }
    });

    await patient.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: patient
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Get patient medical records
// @route   GET /api/patients/medical-records
// @access  Private (Patient only)
const getMedicalRecords = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    const { page = 1, limit = 10, recordType, startDate, endDate } = req.query;
    const query = { patientId: patient._id };

    // Add filters
    if (recordType) {
      query.recordType = recordType;
    }
    if (startDate || endDate) {
      query.visitDate = {};
      if (startDate) query.visitDate.$gte = new Date(startDate);
      if (endDate) query.visitDate.$lte = new Date(endDate);
    }

    const records = await MedicalRecord.find(query)
      .populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization')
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

// @desc    Get specific medical record
// @route   GET /api/patients/medical-records/:id
// @access  Private (Patient only)
const getMedicalRecord = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    const record = await MedicalRecord.findOne({
      _id: req.params.id,
      patientId: patient._id
    }).populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Medical record not found'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Get medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get medical record',
      error: error.message
    });
  }
};

// @desc    Get patient prescriptions
// @route   GET /api/patients/prescriptions
// @access  Private (Patient only)
const getPrescriptions = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    const { page = 1, limit = 10, status } = req.query;
    const query = { patientId: patient._id };

    if (status) {
      query.status = status;
    }

    const prescriptions = await Prescription.find(query)
      .populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization')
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

// @desc    Get specific prescription
// @route   GET /api/patients/prescriptions/:id
// @access  Private (Patient only)
const getPrescription = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    const prescription = await Prescription.findOne({
      _id: req.params.id,
      patientId: patient._id
    }).populate('doctorId', 'personalInfo.firstName personalInfo.lastName professionalInfo.specialization');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }

    res.json({
      success: true,
      data: prescription
    });
  } catch (error) {
    console.error('Get prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get prescription',
      error: error.message
    });
  }
};

// @desc    Search patients by Aadhar or phone
// @route   GET /api/patients/search
// @access  Private (Doctor/Admin only)
const searchPatients = async (req, res) => {
  try {
    const { aadhar, phone, name } = req.query;
    const query = {};

    if (aadhar) {
      query['identification.aadharNumber'] = aadhar;
    }
    if (phone) {
      query['personalInfo.phone'] = phone;
    }
    if (name) {
      const nameRegex = new RegExp(name, 'i');
      query.$or = [
        { 'personalInfo.firstName': nameRegex },
        { 'personalInfo.lastName': nameRegex }
      ];
    }

    const patients = await Patient.find(query)
      .select('personalInfo identification medicalInfo.bloodGroup isVerified')
      .limit(10);

    res.json({
      success: true,
      data: patients
    });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search patients',
      error: error.message
    });
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Private (Doctor/Admin only)
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'email isActive lastLogin');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Get patient by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get patient',
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getMedicalRecords,
  getMedicalRecord,
  getPrescriptions,
  getPrescription,
  searchPatients,
  getPatientById
};
