import React, { useState } from 'react';
import { getCurrentUser } from '../../../utils/auth';

// useAppointments
export const useAppointments = (user) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/doctor-email?email=${encodeURIComponent(user.email)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        console.error('Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        setAppointments(prev => prev.map(apt => 
          apt._id === appointmentId ? { ...apt, status: newStatus } : apt
        ));
        return { success: true };
      } else {
        const error = await response.json();
        return { success: false, error: error.message };
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
      return { success: false, error: 'Failed to update appointment' };
    }
  };

  return {
    appointments,
    loading,
    fetchAppointments,
    updateAppointmentStatus,
    setAppointments
  };
};

export const useUIState = () => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ 
    show: false, 
    title: '', 
    message: '', 
    confirmText: '', 
    cancelText: 'Cancel', 
    onConfirm: null, 
    tone: 'primary' 
  });
  const [toast, setToast] = useState({ 
    show: false, 
    type: 'success', 
    message: '' 
  });

  const showToast = (type, message, duration = 3000) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type, message: '' }), duration);
  };

  const showConfirmDialog = (dialogConfig) => {
    setConfirmDialog({ ...dialogConfig, show: true });
  };

  const hideConfirmDialog = () => {
    setConfirmDialog(prev => ({ ...prev, show: false }));
  };

  const clearFilters = () => {
    setFilterStatus('all');
    setSelectedDate('');
  };

  return {
    filterStatus,
    setFilterStatus,
    selectedDate,
    setSelectedDate,
    confirmDialog,
    toast,
    showToast,
    showConfirmDialog,
    hideConfirmDialog,
    clearFilters
  };
};

export const useAppointmentActions = (updateAppointmentStatus, showToast, showConfirmDialog, hideConfirmDialog) => {
  const handleAccept = (appointmentId) => {
    showConfirmDialog({
      title: 'Accept Appointment',
      message: 'Are you sure you want to accept this appointment? The patient will be notified.',
      confirmText: 'Accept',
      cancelText: 'Cancel',
      tone: 'success',
      onConfirm: async () => {
        const result = await updateAppointmentStatus(appointmentId, 'confirmed');
        hideConfirmDialog();
        if (result.success) {
          showToast('success', 'Appointment accepted successfully!');
        } else {
          showToast('error', `Failed to accept appointment: ${result.error}`);
        }
      }
    });
  };

  const handleReject = (appointmentId) => {
    showConfirmDialog({
      title: 'Reject Appointment',
      message: 'Are you sure you want to reject this appointment? This action cannot be undone.',
      confirmText: 'Reject',
      cancelText: 'Keep Pending',
      tone: 'danger',
      onConfirm: async () => {
        const result = await updateAppointmentStatus(appointmentId, 'cancelled');
        hideConfirmDialog();
        if (result.success) {
          showToast('success', 'Appointment rejected successfully!');
        } else {
          showToast('error', `Failed to reject appointment: ${result.error}`);
        }
      }
    });
  };

  return {
    handleAccept,
    handleReject
  };
};

export const useAppointmentUtils = () => {
  const getStatusColor = (status) => {
    const statusColors = {
      'confirmed': 'text-green-600 bg-green-50 border-green-200',
      'pending': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'cancelled': 'text-red-600 bg-red-50 border-red-200',
      'completed': 'text-blue-600 bg-blue-50 border-blue-200'
    };
    return statusColors[status] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getStatusIcon = (status) => {
    const statusIcons = {
      'confirmed': (
        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
      'pending': (
        <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      'cancelled': (
        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
      'completed': (
        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    };
    return statusIcons[status] || null;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01 ${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filterAppointments = (appointments, filterStatus, selectedDate) => {
    return appointments.filter(apt => {
      const statusMatch = filterStatus === 'all' || apt.status === filterStatus;
      const dateMatch = !selectedDate || apt.date.startsWith(selectedDate);
      return statusMatch && dateMatch;
    });
  };

  return {
    getStatusColor,
    getStatusIcon,
    formatDate,
    formatTime,
    filterAppointments
  };
};
