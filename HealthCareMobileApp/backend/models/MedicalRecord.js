const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    ref: 'Patient'
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  department: {
    type: String,
    required: true
  },
  doctor: {
    type: String,
    required: true
  },
  visitType: {
    type: String,
    required: true,
    enum: ['OPD', 'IPD', 'Emergency', 'Follow-up']
  },
  chiefComplaint: String,
  presentIllness: String,
  pastMedicalHistory: String,
  surgicalHistory: String,
  allergies: String,
  familyHistory: String,
  clinicalFindings: String,
  provisionalDiagnosis: String,
  finalDiagnosis: String,
  prescription: String,
  procedures: String,
  labTests: String,
  testResults: String,
  followUpAdvice: String,
  nextAppointment: Date,
  additionalNotes: String
}, {
  timestamps: true
});

medicalRecordSchema.index({ patientId: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
