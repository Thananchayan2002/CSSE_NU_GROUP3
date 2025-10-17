const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const User = require('../models/User');
const { sendMail } = require('../utils/mailer');

// Get all appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: 1, time: 1 });
    
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get appointments for a specific patient
const getPatientAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const appointments = await Appointment.find({ patientId })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, time: -1 });
    
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get appointments for a specific doctor
const getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    
    let query = { doctorId };
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .sort({ date: 1, time: 1 });
    
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error fetching doctor appointments:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create new appointment
const createAppointment = async (req, res) => {
  try {
    const {
      department,
      doctor,
      doctorEmail,
      doctorId,
      patientName,
      patientPhone,
      patientAge,
      emergencyContact,
      date,
      time,
      reason,
      symptoms,
      additionalDetails,
      appointmentType,
      priority,
      status,
      createdBy,
      appointmentSource
    } = req.body;

    // Validate required fields
    if (!department || !doctor || !patientName || !patientPhone || !patientAge || !date || !time || !reason) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Find the doctor by name and department
    const doctorRecord = await Doctor.findOne({ 
      name: doctor, 
      department: department 
    });

    if (!doctorRecord) {
      return res.status(404).json({ message: 'Doctor not found in the specified department' });
    }

    // Check if appointment time is available
    const existingAppointment = await Appointment.findOne({
      doctorId: doctorRecord._id,
      date: new Date(date),
      time: time,
      status: { $nin: ['cancelled'] }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'This time slot is already booked' });
    }

    // Create new appointment
    const appointment = new Appointment({
      patientId: req.user.id,
      doctorId: doctorRecord._id,
      department,
      doctor,
      doctorEmail: doctorEmail || doctorRecord.email,
      patientName,
      patientPhone,
      patientAge,
      emergencyContact,
      date: new Date(date),
      time,
      reason,
      symptoms,
      additionalDetails,
      appointmentType: appointmentType || 'consultation',
      priority: priority || 'medium',
      status: status || 'pending', // Use provided status or default to pending
      appointmentSource: appointmentSource || 'patient', // Track appointment source
      createdBy: createdBy || req.user.id
    });

    await appointment.save();
    
    res.status(201).json({ 
      message: 'Appointment created successfully', 
      appointment 
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update appointment
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Add modifiedBy field
    updateData.modifiedBy = req.user.id;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ 
      message: 'Appointment updated successfully', 
      appointment 
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Cancel appointment
const cancelAppointment = async (req, res) => { 
  try {
    const { id } = req.params;
    const { reason = 'No reason provided' } = req.body || {};
    let appointment = await Appointment.findById(id).populate('patientId', 'name email');
    if (!appointment) {
      console.error(`[cancelAppointment] Appointment not found for id: ${id}`);
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.status = 'cancelled';
    appointment.notes = reason ? `Cancelled: ${reason}` : 'Cancelled';
    appointment.modifiedBy = req.user.id;
    await appointment.save();

    // send email to patient if email available
    try {
      if (appointment.patientId && appointment.patientId.email) {
        const to = appointment.patientId.email;
        const subject = `Appointment ${appointment.appointmentId || ''} Cancelled`;
        const text = `Dear ${appointment.patientId.name || appointment.patientName},\n\nYour appointment on ${appointment.date.toDateString()} at ${appointment.time} has been cancelled.\n\nReason: ${reason || 'No reason provided'}\n\nRegards,\nHealthcare Team`;
        await sendMail({ to, subject, text });
      } else {
        console.error(`[cancelAppointment] No patient email found for appointment id: ${id}`);
      }
    } catch (mailErr) {
      console.error(`[cancelAppointment] Error sending cancellation email for appointment id: ${id}`);
      console.error(mailErr);
    }

    res.status(200).json({ 
      message: 'Appointment cancelled successfully', 
      appointment 
    });
  } catch (error) {
    console.error(`[cancelAppointment] Error cancelling appointment id: ${req.params.id}`);
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message, stack: error.stack });
  }
};

// Get appointment by ID
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findById(id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization department');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json(appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get available time slots for a doctor on a specific date
const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'Doctor ID and date are required' });
    }

    // Get doctor's working hours
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get existing appointments for the date
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    const existingAppointments = await Appointment.find({
      doctorId,
      date: { $gte: startDate, $lt: endDate },
      status: { $nin: ['cancelled'] }
    }).select('time');

    const bookedSlots = existingAppointments.map(apt => apt.time);

    // Generate available slots based on working hours
    const workingHours = doctor.workingHours;
    const startTime = workingHours.start;
    const endTime = workingHours.end;
    
    // Generate 30-minute time slots
    const slots = [];
    let current = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    
    while (current < end) {
      const timeStr = current.toTimeString().slice(0, 5);
      if (!bookedSlots.includes(timeStr)) {
        slots.push(timeStr);
      }
      current.setMinutes(current.getMinutes() + 30);
    }

    res.status(200).json({ availableSlots: slots });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get appointments for a specific doctor by email
const getDoctorAppointmentsByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ message: 'Doctor email is required' });
    }

    console.log('Fetching appointments for doctor email:', email);
    
    const appointments = await Appointment.find({ doctorEmail: email })
      .populate('patientId', 'name email phone')
      .sort({ date: 1, time: 1 });
    
    console.log('Found appointments:', appointments.length);
    
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error fetching doctor appointments by email:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'rescheduled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    let appointment = await Appointment.findById(id).populate('patientId', 'name email');
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.status = status;
    appointment.modifiedBy = req.user.id;
    await appointment.save();

    // send email to patient notifying status change
    try {
      if (appointment.patientId && appointment.patientId.email) {
        const to = appointment.patientId.email;
        const subject = `Appointment ${appointment.appointmentId || ''} Status Updated`;
        const text = `Dear ${appointment.patientId.name || appointment.patientName},\n\nYour appointment scheduled on ${appointment.date.toDateString()} at ${appointment.time} status has been updated to: ${status}.\n\nRegards,\nHealthcare Team`;
        await sendMail({ to, subject, text });
      }
    } catch (mailErr) {
      console.error('Error sending status update email:', mailErr);
    }

    res.status(200).json({ 
      message: 'Appointment status updated successfully', 
      appointment 
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllAppointments,
  getPatientAppointments,
  getDoctorAppointments,
  getDoctorAppointmentsByEmail,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getAppointmentById,
  getAvailableSlots
};