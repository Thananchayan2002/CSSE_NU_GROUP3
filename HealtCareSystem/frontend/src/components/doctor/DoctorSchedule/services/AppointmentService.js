import { DateService } from './DateService';
import { APPOINTMENT_TYPES } from '../constants';

export const AppointmentService = {
  overlaps(s1, e1, s2, e2) {
    return Math.max(s1, s2) < Math.min(e1, e2);
  },

  isSlotWithinWorkingHours(workingHours, dateStr, startTime, endTime) {
    const dayName = new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' });
    const wh = workingHours[dayName];
    
    if (!wh || !wh.enabled) return false;
    
    const s = DateService.timeToMinutes(startTime);
    const e = DateService.timeToMinutes(endTime);
    const whStart = DateService.timeToMinutes(wh.start);
    const whEnd = DateService.timeToMinutes(wh.end);
    
    if (s < whStart || e > whEnd || s >= e) return false;
    
    if (wh.hasLunch && wh.lunchStart && wh.lunchEnd) {
      const ls = DateService.timeToMinutes(wh.lunchStart);
      const le = DateService.timeToMinutes(wh.lunchEnd);
      if (this.overlaps(s, e, ls, le)) return false;
    }
    
    return true;
  },

  isSlotAvailable(workingHours, appointments, dateStr, startTime, endTime) {
    if (!this.isSlotWithinWorkingHours(workingHours, dateStr, startTime, endTime)) return false;
    
    const s = DateService.timeToMinutes(startTime);
    const e = DateService.timeToMinutes(endTime);
    
    const booked = appointments.filter(a => a.date === dateStr);
    for (const appointment of booked) {
      const bs = DateService.timeToMinutes(appointment.startTime);
      const be = DateService.timeToMinutes(appointment.endTime);
      if (this.overlaps(s, e, bs, be)) return false;
    }
    
    return true;
  },

  buildAppointmentNotes(appointment) {
    const parts = [];
    if (appointment.reason) parts.push(appointment.reason);
    if (appointment.symptoms) parts.push(`Symptoms: ${appointment.symptoms}`);
    if (appointment.additionalDetails) parts.push(appointment.additionalDetails);
    return parts.join(' - ');
  },

  transformAppointmentData(apiAppointment) {
    return {
      id: apiAppointment._id,
      patientName: apiAppointment.patientName,
      date: apiAppointment.date.split('T')[0],
      startTime: apiAppointment.time,
      endTime: DateService.calculateEndTime(apiAppointment.time, 30),
      type: apiAppointment.appointmentType || 'consultation',
      notes: this.buildAppointmentNotes(apiAppointment),
      status: apiAppointment.status,
      patientPhone: apiAppointment.patientPhone || 'N/A',
      patientAge: apiAppointment.patientAge || 'N/A',
      emergencyContact: apiAppointment.emergencyContact || 'N/A',
      additionalDetails: apiAppointment.additionalDetails || '',
      appointmentSource: apiAppointment.appointmentSource || 'patient',
      isWalkIn: apiAppointment.appointmentSource === 'doctor'
    };
  },

  getAppointmentTypeConfig(type) {
    return APPOINTMENT_TYPES.find(t => t.value === type) || APPOINTMENT_TYPES[0];
  }
};