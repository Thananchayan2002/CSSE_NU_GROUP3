const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');

exports.createMedicalRecord = async (req, res) => {
  try {
    const medicalRecord = new MedicalRecord(req.body);
    await medicalRecord.save();
    res.status(201).json({ success: true, data: medicalRecord });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getMedicalRecordsByPatient = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patientId: req.params.patientId }).sort({ date: -1 });
    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateMedicalRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: record });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteMedicalRecord = async (req, res) => {
  try {
    await MedicalRecord.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.searchPatients = async (req, res) => {
  try {
    const { name } = req.query;
    const patients = await Patient.find({
      fullName: { $regex: name, $options: 'i' },
      isActive: true
    }).select('patientId fullName dateOfBirth gender bloodGroup contactNumber email');
    res.status(200).json({ success: true, data: patients });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().select('name');
    res.status(200).json({ success: true, data: departments });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getDoctorsByDepartment = async (req, res) => {
  try {
    const { department } = req.query;
    const doctors = await Doctor.find({ department, status: 'Active' }).select('name');
    res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
