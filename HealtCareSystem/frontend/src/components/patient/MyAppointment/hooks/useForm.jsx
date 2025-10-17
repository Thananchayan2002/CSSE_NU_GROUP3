import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser } from './../../../../utils/auth';
import { formatLocalDate, calculateEndTime, formatTime, timeToMinutes, overlaps } from '../utils/timeUtils';

const initialFormState = {
  department: "",
  doctor: "", 
  date: "",
  time: "",
  reason: "",
  symptoms: "",
  patientName: "",
  patientPhone: "",
  patientAge: "",
  emergencyContact: "",
  additionalDetails: ""
};

export const useForm = (showToast, fetchAppointments, departments, doctors, fetchDoctors) => {
  const [form, setForm] = useState(initialFormState);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [selectedDoctorObj, setSelectedDoctorObj] = useState(null);
  const [doctorScheduleEntries, setDoctorScheduleEntries] = useState([]);
  const [doctorAppointmentsList, setDoctorAppointmentsList] = useState([]);

  const user = getCurrentUser();

  const handleChange = useCallback((e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  // Fetch doctors when department changes
  useEffect(() => {
    if (form.department) {
      fetchDoctors(form.department);
    } else {
      setForm(prev => ({ ...prev, doctor: "" }));
    }
  }, [form.department, fetchDoctors]);

  // When doctor selection changes, set selected doctor object and load their schedule & appointments
  useEffect(() => {
    if (!form.doctor) {
      setSelectedDoctorObj(null);
      setDoctorScheduleEntries([]);
      setDoctorAppointmentsList([]);
      setForm(prev => ({ ...prev, date: "", time: "" })); // Clear date and time when doctor is cleared
      return;
    }
    const doc = doctors.find(d => d.name === form.doctor);
    setSelectedDoctorObj(doc || null);
    if (doc && doc.email) {
      // Clear the date and time when a new doctor is selected
      setForm(prev => ({ ...prev, date: "", time: "" }));
      loadDoctorAppointments(doc.email);
      const weekStart = formatLocalDate(new Date()); // Always start from current date for new doctor
      loadDoctorSchedule(doc.email, weekStart);
    }
  }, [form.doctor, doctors]);

  const loadDoctorSchedule = async (email, weekStart) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/doctor-schedule?email=${encodeURIComponent(email)}&weekStart=${encodeURIComponent(weekStart)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setDoctorScheduleEntries(data.entries || []);
      } else {
        setDoctorScheduleEntries([]);
      }
    } catch (err) {
      console.error('Failed to load doctor schedule', err);
      setDoctorScheduleEntries([]);
    }
  };

  const loadDoctorAppointments = async (email) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/doctor-email?email=${encodeURIComponent(email)}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const all = await res.json();
        const confirmed = all.filter(a => a.status === 'confirmed').map(a => ({
          id: a._id,
          date: a.date ? a.date.split('T')[0] : '',
          time: a.time,
          end: calculateEndTime(a.time, a.duration || 30)
        }));
        setDoctorAppointmentsList(confirmed);
      } else {
        setDoctorAppointmentsList([]);
      }
    } catch (err) {
      console.error('Failed to load doctor appointments', err);
      setDoctorAppointmentsList([]);
    }
  };

  const getWorkingHoursForDate = useCallback((dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr + 'T00:00:00');
    const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
    const entry = doctorScheduleEntries.find(e => e.day === dayName);
    if (entry) return entry;
    if (selectedDoctorObj && selectedDoctorObj.workingHours) {
      return { ...selectedDoctorObj.workingHours, enabled: !!selectedDoctorObj.workingHours.start };
    }
    return null;
  }, [doctorScheduleEntries, selectedDoctorObj]);

  const isSlotWithinWorkingHours = useCallback((dateStr, startTime, endTime) => {
    const wh = getWorkingHoursForDate(dateStr);
    if (!wh || !wh.enabled) return false;
    const s = timeToMinutes(startTime);
    const e = timeToMinutes(endTime);
    if (s == null || e == null) return false;
    const whStart = timeToMinutes(wh.start || '00:00');
    const whEnd = timeToMinutes(wh.end || '23:59');
    if (s < whStart || e > whEnd || s >= e) return false;
    if (wh.hasLunch && wh.lunchStart && wh.lunchEnd) {
      const ls = timeToMinutes(wh.lunchStart);
      const le = timeToMinutes(wh.lunchEnd);
      if (overlaps(s, e, ls, le)) return false;
    }
    return true;
  }, [getWorkingHoursForDate]);

  const isSlotAvailable = useCallback((dateStr, startTime, endTime) => {
    if (!isSlotWithinWorkingHours(dateStr, startTime, endTime)) return false;
    const s = timeToMinutes(startTime);
    const e = timeToMinutes(endTime);
    const booked = doctorAppointmentsList.filter(a => a.date === dateStr);
    for (const b of booked) {
      const bs = timeToMinutes(b.time || '00:00');
      const be = bs + 30;
      if (overlaps(s, e, bs, be)) return false;
    }
    return true;
  }, [isSlotWithinWorkingHours, doctorAppointmentsList]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const doc = doctors.find(d => d.name === form.doctor);
    if (!doc) {
      showToast('Please select a valid doctor.', 'error');
      setLoading(false);
      return;
    }

    const wh = getWorkingHoursForDate(form.date);
    if (!wh || !wh.enabled) {
      setLoading(false);
      return; // The date shouldn't be selectable, so no need for an error message
    }

    const start = form.time;
    const [h, m] = start.split(':').map(Number);
    const dt = new Date(); dt.setHours(h,m,0,0); dt.setMinutes(dt.getMinutes()+30);
    const end = dt.toTimeString().slice(0,5);
    
    if (!isSlotWithinWorkingHours(form.date, start, end)) {
      showToast('Selected time is outside the doctor\'s working hours or during lunch. Please pick another time.', 'error');
      setLoading(false);
      return;
    }
    
    if (!isSlotAvailable(form.date, start, end)) {
      showToast('Selected time conflicts with another appointment. Please choose a different time.', 'error');
      setLoading(false);
      return;
    }
    
    try {
      const selectedDoctor = doctors.find(doc => doc.name === form.doctor);

      const appointmentData = {
        ...form,
        patientId: user.id,
        doctorEmail: selectedDoctor ? selectedDoctor.email : '',
        doctorId: selectedDoctor ? selectedDoctor._id : '',
        status: 'pending'
      };

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(appointmentData)
      });

      const text = await response.text();
      let body = null;
      try { body = JSON.parse(text); } catch (e) { body = text; }

      if (response.ok) {
        showToast('Appointment booked successfully!', 'success');
        setShowBookingForm(false);
        setForm(initialFormState);
        fetchAppointments();
      } else {
        const serverMsg = body && (body.message || body.error) ? (body.message || body.error) : JSON.stringify(body);
        console.error('Appointment create failed', response.status, serverMsg);
        showToast(`Failed to book appointment (status ${response.status}): ${serverMsg}`, 'error');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      showToast(`Failed to book appointment: ${error.message || error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    showBookingForm,
    setShowBookingForm,
    loading,
    selectedDoctorObj,
    doctorScheduleEntries,
    doctorAppointmentsList,
    handleChange,
    handleSubmit,
    getWorkingHoursForDate,
    isSlotAvailable,
    isSlotWithinWorkingHours,
    formatTime
  };
};