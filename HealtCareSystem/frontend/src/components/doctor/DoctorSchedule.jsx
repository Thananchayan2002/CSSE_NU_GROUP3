import React, { useState, useEffect } from "react";
import { getCurrentUser } from "../../utils/auth";
import { useToast } from "./DoctorSchedule/hooks/useToast";
import { useAppointmentManager } from "./DoctorSchedule/hooks/useAppointmentManager";
import { useWorkingHoursManager } from "./DoctorSchedule/hooks/useWorkingHoursManager";
import HeaderSection from "./DoctorSchedule/components/HeaderSection";
import NavigationControls from "./DoctorSchedule/components/NavigationControls";
import WeekView from "./DoctorSchedule/components/WeekView";
import DayView from "./DoctorSchedule/components/DayView";
import Toast from "./DoctorSchedule/utils/Toast";
import NewAppointmentModal from "./DoctorSchedule/components/modals/NewAppointmentModal";
import AppointmentDetailsModal from "./DoctorSchedule/components/modals/AppointmentDetailsModal";
import WorkingHoursModal from "./DoctorSchedule/components/modals/WorkingHoursModal";
import ConfirmationModal from "./DoctorSchedule/components/modals/ConfirmationModal";

const DoctorSchedule = () => {
  const user = getCurrentUser();
  const { toast, showToast } = useToast();
  
  // State
  const [currentView, setCurrentView] = useState('week');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showAppointmentDetailsModal, setShowAppointmentDetailsModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showWorkingHoursModal, setShowWorkingHoursModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);
  const [newAppointment, setNewAppointment] = useState({
    patientName: '',
    patientPhone: '',
    patientAge: '',
    date: '',
    startTime: '',
    endTime: '',
    type: 'consultation',
    reason: '',
    notes: ''
  });

  // Custom Hooks
  const {
    appointments,
    loading,
    fetchAppointments,
    createAppointment,
    cancelAppointment
  } = useAppointmentManager(user, showToast);

  const {
    workingHours,
    setWorkingHours,
    savingSchedule,
    loadSchedule,
    saveSchedule
  } = useWorkingHoursManager(user, showToast);

  // Effects
  useEffect(() => {
    if (user?.email) {
      fetchAppointments();
    }
  }, [fetchAppointments, user?.email]);

  // Ensure working hours are loaded on initial mount so availability UI can show them
  useEffect(() => {
    if (user?.email) {
      loadSchedule();
    }
  }, [loadSchedule, user?.email]);

  useEffect(() => {
    if (showWorkingHoursModal) {
      loadSchedule();
    }
  }, [showWorkingHoursModal, loadSchedule]);

  // Event Handlers
  const handleDateNavigate = (direction) => {
    const newDate = new Date(selectedDate);
    if (currentView === 'day') {
      newDate.setDate(newDate.getDate() + direction);
    } else {
      newDate.setDate(newDate.getDate() + (direction * 7));
    }
    setSelectedDate(newDate);
  };

  const handleAppointmentClick = (appointment) => {
    setSelectedAppointment(appointment);
    setShowAppointmentDetailsModal(true);
  };

  const handleAddAppointment = async () => {
    // Validate required fields
    if (!newAppointment.patientName || !newAppointment.patientPhone || !newAppointment.patientAge || 
        !newAppointment.date || !newAppointment.startTime || !newAppointment.endTime) {
      showToast('Please fill in all required fields: Patient Name, Phone, Age, Date, Start Time, and End Time', 'error');
      return;
    }

    try {
      const ageValue = parseInt(newAppointment.patientAge);
      if (isNaN(ageValue) || ageValue <= 0 || ageValue > 120) {
        showToast('Please enter a valid age between 1 and 120', 'error');
        return;
      }

      // Enforce 7-day scheduling window
      const { DateService } = await import('./DoctorSchedule/services/DateService');
      const { AppointmentService } = await import('./DoctorSchedule/services/AppointmentService');
      
      const allowed = DateService.get7DayWindow();
      if (!allowed.includes(newAppointment.date)) {
        showToast(`Appointments can only be scheduled within the next 7 days (${allowed[0]} to ${allowed[6]}). Please choose a date within this range.`, 'error');
        return;
      }

      // Enforce time availability
      if (!AppointmentService.isSlotAvailable(workingHours, appointments, newAppointment.date, newAppointment.startTime, newAppointment.endTime)) {
        showToast('Selected time is outside working hours or conflicts with an existing appointment. Please choose another time.', 'error');
        return;
      }
        
      // Prepare appointment data
      const appointmentData = {
        patientId: user.id,
        patientName: newAppointment.patientName,
        patientPhone: newAppointment.patientPhone || 'N/A',
        patientAge: ageValue,
        department: user.department || 'General Medicine',
        doctor: user.displayName || user.name || user.email,
        doctorEmail: user.email,
        doctorId: user.id,
        date: newAppointment.date,
        time: newAppointment.startTime,
        reason: newAppointment.reason || newAppointment.notes || 'Doctor scheduled appointment',
        symptoms: '',
        appointmentType: newAppointment.type,
        status: 'confirmed',
        createdBy: user.id,
        appointmentSource: 'doctor',
        emergencyContact: '',
        additionalDetails: newAppointment.notes || '',
        duration: 30
      };

      await createAppointment(appointmentData);
      
      // Reset form
      setNewAppointment({
        patientName: '',
        patientPhone: '',
        patientAge: '',
        date: '',
        startTime: '',
        endTime: '',
        type: 'consultation',
        reason: '',
        notes: ''
      });
      setShowAppointmentModal(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleDeleteConfirmation = (appointment) => {
    setAppointmentToCancel(appointment);
    setShowConfirmModal(true);
  };

  const handleDeleteAppointment = async () => {
    if (!appointmentToCancel) return;
    
    try {
      await cancelAppointment(appointmentToCancel);
      setShowConfirmModal(false);
      setShowAppointmentDetailsModal(false);
      setAppointmentToCancel(null);
      setSelectedAppointment(null);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleSaveWorkingHours = async () => {
    try {
      await saveSchedule();
      setShowWorkingHoursModal(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} />
      
      <HeaderSection
        user={user}
        loading={loading}
        onRefresh={fetchAppointments}
        onWorkingHours={() => setShowWorkingHoursModal(true)}
        onNewAppointment={() => setShowAppointmentModal(true)}
      />

      <NavigationControls
        currentView={currentView}
        selectedDate={selectedDate}
        onViewChange={setCurrentView}
        onDateNavigate={handleDateNavigate}
        onToday={() => setSelectedDate(new Date())}
      />

      {currentView === 'week' ? (
        <WeekView
          selectedDate={selectedDate}
          appointments={appointments}
          loading={loading}
          onAppointmentClick={handleAppointmentClick}
        />
      ) : (
        <DayView
          selectedDate={selectedDate}
          appointments={appointments}
          loading={loading}
          onNewAppointment={() => setShowAppointmentModal(true)}
          workingHours={workingHours}
          onAppointmentClick={handleAppointmentClick}
        />
      )}

      {/* Modal Components */}
      <NewAppointmentModal
        show={showAppointmentModal}
        onClose={() => setShowAppointmentModal(false)}
        newAppointment={newAppointment}
        onAppointmentChange={setNewAppointment}
        onCreateAppointment={handleAddAppointment}
        loading={loading}
        workingHours={workingHours}
        appointments={appointments}
      />

      <AppointmentDetailsModal
        show={showAppointmentDetailsModal}
        onClose={() => setShowAppointmentDetailsModal(false)}
        appointment={selectedAppointment}
        onCancelAppointment={handleDeleteConfirmation}
      />

      <WorkingHoursModal
        show={showWorkingHoursModal}
        onClose={() => setShowWorkingHoursModal(false)}
        workingHours={workingHours}
        onWorkingHoursChange={setWorkingHours}
        onSaveSchedule={handleSaveWorkingHours}
        savingSchedule={savingSchedule}
      />

      <ConfirmationModal
        show={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setAppointmentToCancel(null);
        }}
        onConfirm={handleDeleteAppointment}
        appointment={appointmentToCancel}
      />
    </div>
  );
};

export default DoctorSchedule;