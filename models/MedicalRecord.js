const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  recordType: {
    type: String,
    enum: ['consultation', 'prescription', 'lab_report', 'imaging', 'vaccination', 'surgery', 'emergency', 'other'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  diagnosis: {
    primary: String,
    secondary: [String]
  },
  symptoms: [String],
  vitalSigns: {
    bloodPressure: {
      systolic: Number,
      diastolic: Number
    },
    heartRate: Number,
    temperature: Number,
    respiratoryRate: Number,
    oxygenSaturation: Number
  },
  treatment: {
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
      instructions: String
    }],
    procedures: [String],
    recommendations: [String]
  },
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    date: Date,
    notes: String
  },
  attachments: [{
    filename: String,
    originalName: String,
    filePath: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPrivate: {
    type: Boolean,
    default: false
  },
  tags: [String],
  visitDate: {
    type: Date,
    required: true
  },
  location: {
    hospital: String,
    department: String,
    room: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
medicalRecordSchema.index({ patientId: 1, visitDate: -1 });
medicalRecordSchema.index({ doctorId: 1, visitDate: -1 });
medicalRecordSchema.index({ recordType: 1 });
medicalRecordSchema.index({ 'diagnosis.primary': 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
