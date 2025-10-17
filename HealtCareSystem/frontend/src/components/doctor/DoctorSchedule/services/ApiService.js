import { AppointmentService } from './AppointmentService';

export class ApiService {
  static getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  static getBaseUrl() {
    return import.meta.env.VITE_API_BASE_URL || '';
  }

  static async fetchConfirmedAppointments(userEmail) {
    const response = await fetch(
      `${this.getBaseUrl()}/api/appointments/doctor-email?email=${encodeURIComponent(userEmail)}`,
      { headers: this.getAuthHeaders() }
    );
    
    if (!response.ok) throw new Error('Failed to fetch appointments');
    
    const allAppointments = await response.json();
    return allAppointments
      .filter(apt => apt.status === 'confirmed')
      .map(apt => AppointmentService.transformAppointmentData(apt));
  }

  static async createAppointment(appointmentData) {
    const response = await fetch(`${this.getBaseUrl()}/api/appointments`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(appointmentData)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText);
    }
    
    return response.json();
  }

  static async cancelAppointment(appointmentId) {
    const response = await fetch(`${this.getBaseUrl()}/api/appointments/${appointmentId}/cancel`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ reason: 'Cancelled by doctor' })
    });
    
    if (!response.ok) throw new Error('Failed to cancel appointment');
    return response.json();
  }

  static async fetchDoctorSchedule(userEmail, weekStart) {
    const response = await fetch(
      `${this.getBaseUrl()}/api/doctor-schedule?email=${encodeURIComponent(userEmail)}&weekStart=${encodeURIComponent(weekStart)}`,
      { headers: this.getAuthHeaders() }
    );
    
    if (!response.ok) throw new Error('Failed to fetch schedule');
    return response.json();
  }

  static async saveDoctorSchedule(scheduleData) {
    const response = await fetch(`${this.getBaseUrl()}/api/doctor-schedule`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(scheduleData)
    });
    
    if (!response.ok) throw new Error('Failed to save schedule');
    return response.json();
  }
}