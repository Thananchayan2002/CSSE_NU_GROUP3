import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser } from './../../../../utils/auth';

export const useAppointments = (showToast) => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = getCurrentUser();

  const fetchDepartments = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/departments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setDepartments(data.data);
      } else {
        console.error('Failed to load departments:', data.message);
        showToast('Failed to load departments', 'error');
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      showToast('Error fetching departments', 'error');
    }
  }, [showToast]);

  const fetchDoctors = useCallback(async (departmentName) => {
    try {
      const token = localStorage.getItem('token');
      const url = `${import.meta.env.VITE_API_BASE_URL || ''}/api/doctors?department=${encodeURIComponent(departmentName)}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setDoctors(data.data);
      } else {
        console.error('Failed to load doctors:', data.message);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  }, []);

  const fetchAppointments = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/patient`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        console.error('Failed to fetch appointments:', response.status);
        showToast('Failed to fetch appointments', 'error');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      showToast('Error fetching appointments', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchDepartments();
    fetchAppointments();
  }, [fetchDepartments, fetchAppointments]);

  return {
    departments,
    doctors,
    appointments,
    loading,
    fetchDoctors,  // Make sure this is returned
    fetchAppointments,
    setLoading
  };
};