import { useState, useCallback } from "react";
import { ApiService } from "../services/ApiService";

export const useAppointmentManager = (user, showToast) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAppointments = useCallback(async () => {
    if (!user?.email) return;

    try {
      setLoading(true);
      const data = await ApiService.fetchConfirmedAppointments(user.email);
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      showToast('Failed to fetch appointments', 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.email, showToast]);

  const createAppointment = async (appointmentData) => {
    try {
      setLoading(true);
      const savedAppointment = await ApiService.createAppointment(appointmentData);
      await fetchAppointments();
      showToast('Appointment scheduled successfully', 'success');
      return savedAppointment;
    } catch (error) {
      console.error('Error creating appointment:', error);
      showToast(`Failed to create appointment: ${error.message}`, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointment) => {
    try {
      setLoading(true);
      await ApiService.cancelAppointment(appointment.id);
      setAppointments(prev => prev.filter(apt => apt.id !== appointment.id));
      showToast('Appointment cancelled and email sent', 'success');
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      showToast('Failed to cancel appointment', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    appointments,
    loading,
    fetchAppointments,
    createAppointment,
    cancelAppointment
  };
};