const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  personalInfo: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: {
        type: String,
        default: 'India'
      }
    }
  },
  professionalInfo: {
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    specialization: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: Number,
      required: true,
      min: 0
    },
    qualifications: [String],
    hospital: {
      name: String,
      address: String,
      phone: String
    },
    consultationFee: {
      type: Number,
      default: 0
    }
  },
  identification: {
    aadharNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    panNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    }
  },
  profilePicture: String,
  isVerified: {
    type: Boolean,
    default: false
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Index for faster searches
doctorSchema.index({ 'professionalInfo.licenseNumber': 1 });
doctorSchema.index({ 'professionalInfo.specialization': 1 });
doctorSchema.index({ 'personalInfo.phone': 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
