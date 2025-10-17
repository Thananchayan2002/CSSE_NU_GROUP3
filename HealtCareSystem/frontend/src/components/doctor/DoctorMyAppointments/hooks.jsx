// hooks.jsx - CORRECTED VERSION
import { useState } from 'react';

export function useAppointments(user) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/doctor-email?email=${encodeURIComponent(user.email)}`,
        {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          }
        }
      );
      
      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error('fetchAppointments error', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || ''}/api/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
          body: JSON.stringify({ status })
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.message };
      }
      
      setAppointments(prev => 
        prev.map(appointment => 
          appointment._id === appointmentId 
            ? { ...appointment, status } 
            : appointment
        )
      );
      return { success: true };
    } catch (error) {
      console.error('updateAppointmentStatus error', error);
      return { success: false, error: error.message };
    }
  };

  return { 
    appointments, 
    loading, 
    fetchAppointments, 
    updateAppointmentStatus, 
    setAppointments 
  };
}

export function useUIState() {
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
  
  // ADD THE MISSING TOAST STATE
  const [toast, setToast] = useState({ 
    show: false, 
    type: 'success', 
    message: '' 
  });

  // ADD THE MISSING SHOWTOAST FUNCTION
  const showToast = (type, message, duration = 3000) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: 'success', message: '' }), duration);
  };

  const showConfirmDialog = (config) => {
    setConfirmDialog({ ...config, show: true });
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
    toast, // MAKE SURE TO RETURN TOAST
    showToast, // MAKE SURE TO RETURN SHOWTOAST
    showConfirmDialog, 
    hideConfirmDialog, 
    clearFilters 
  };
}

export function useAppointmentActions(
  updateAppointmentStatus, 
  showToast, 
  showConfirmDialog, 
  hideConfirmDialog
) {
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
          showToast('error', result.error || 'Failed to accept appointment');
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
          showToast('error', result.error || 'Failed to reject appointment');
        }
      }
    });
  };

  return { handleAccept, handleReject };
}

export function useAppointmentUtils() {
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
    return appointments.filter(appointment => {
      const statusMatch = filterStatus === 'all' || appointment.status === filterStatus;
      const dateMatch = !selectedDate || appointment.date.startsWith(selectedDate);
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
}