// DoctorMyAppointment.jsx - CLEANED UP VERSION
import React, { useEffect } from 'react';
import { getCurrentUser } from './../../utils/auth';
import { useAppointments, useUIState, useAppointmentActions, useAppointmentUtils } from './DoctorMyAppointments/hooks';
import LoadingSpinner from './DoctorMyAppointments/LoadingSpinner';
import ConfirmationDialog from './DoctorMyAppointments/ConfirmationDialog';
import ToastNotification from './DoctorMyAppointments/ToastNotification';
import AppointmentCard from './DoctorMyAppointments/AppointmentCard';
import EmptyAppointmentsState from './DoctorMyAppointments/EmptyAppointmentsState';

const DoctorMyAppointment = () => {
  const user = getCurrentUser();
  
  // Use extracted hooks
  const { 
    appointments, 
    loading, 
    fetchAppointments, 
    updateAppointmentStatus 
  } = useAppointments(user);
  
  const {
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
  } = useUIState();
  
  const {
    handleAccept,
    handleReject
  } = useAppointmentActions(updateAppointmentStatus, showToast, showConfirmDialog, hideConfirmDialog);
  
  const {
    getStatusColor,
    getStatusIcon,
    formatDate,
    formatTime,
    filterAppointments
  } = useAppointmentUtils();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const filteredAppointments = filterAppointments(appointments, filterStatus, selectedDate);
  const hasActiveFilters = filterStatus !== 'all' || selectedDate;

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-8 border border-white/20 hover-lift">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6">
            <div className="text-center lg:text-left mb-6 lg:mb-0">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">
                My Appointments
              </h1>
              <p className="text-lg text-gray-600 mt-2">Manage and review your appointment requests</p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-2xl shadow-lg text-center">
                <div className="text-2xl font-bold">{appointments.length}</div>
                <div className="text-sm font-medium">Total Appointments</div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row items-start lg:items-end space-y-4 lg:space-y-0 lg:space-x-6">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
              />
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-200 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Appointments List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <EmptyAppointmentsState
            hasAppointments={appointments.length > 0}
            hasFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            appointments={filteredAppointments}
          />
          
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
              onAccept={handleAccept}
              onReject={handleReject}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              formatDate={formatDate}
              formatTime={formatTime}
            />
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        dialog={confirmDialog}
        onClose={hideConfirmDialog}
        onConfirm={confirmDialog.onConfirm}
      />

      {/* Toast Notification */}
      <ToastNotification
        toast={toast}
        onClose={() => showToast(toast.type, '', 0)}
      />
    </div>
  );
};

export default DoctorMyAppointment;