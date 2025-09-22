const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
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
  prescriptionNumber: {
    type: String,
    unique: true,
    required: true
  },
  medications: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    genericName: String,
    dosage: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      required: true
    },
    duration: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    instructions: String,
    sideEffects: [String],
    contraindications: [String]
  }],
  diagnosis: {
    primary: String,
    secondary: [String]
  },
  instructions: {
    general: String,
    dietary: String,
    lifestyle: String,
    followUp: String
  },
  validityPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'expired'],
    default: 'active'
  },
  pharmacy: {
    name: String,
    address: String,
    phone: String
  },
  notes: String,
  isDigital: {
    type: Boolean,
    default: true
  },
  refillAllowed: {
    type: Boolean,
    default: false
  },
  refillCount: {
    type: Number,
    default: 0
  },
  maxRefills: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
prescriptionSchema.index({ patientId: 1, createdAt: -1 });
prescriptionSchema.index({ doctorId: 1, createdAt: -1 });
prescriptionSchema.index({ prescriptionNumber: 1 });
prescriptionSchema.index({ status: 1 });

// Generate prescription number before saving
prescriptionSchema.pre('save', function(next) {
  if (!this.prescriptionNumber) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.prescriptionNumber = `RX${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
