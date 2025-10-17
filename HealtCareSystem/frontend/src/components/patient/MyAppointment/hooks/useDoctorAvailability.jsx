import { useState, useEffect, useCallback } from 'react';
import { formatLocalDate, calculateEndTime, timeToMinutes, overlaps } from '../utils/timeUtils';

// This hook can be used if you want to further separate doctor availability logic
export const useDoctorAvailability = (selectedDoctor, selectedDate) => {
  const [doctorScheduleEntries, setDoctorScheduleEntries] = useState([]);
  const [doctorAppointmentsList, setDoctorAppointmentsList] = useState([]);

  const loadDoctorSchedule = useCallback(async (email, weekStart) => {
    // Same implementation as in useForm
  }, []);

  const loadDoctorAppointments = useCallback(async (email) => {
    // Same implementation as in useForm
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDoctor.email) {
      loadDoctorAppointments(selectedDoctor.email);
      const weekStart = formatLocalDate(selectedDate || new Date());
      loadDoctorSchedule(selectedDoctor.email, weekStart);
    }
  }, [selectedDoctor, selectedDate, loadDoctorSchedule, loadDoctorAppointments]);

  return {
    doctorScheduleEntries,
    doctorAppointmentsList,
    loadDoctorSchedule,
    loadDoctorAppointments
  };
};