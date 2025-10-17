import React from 'react';
import { useAppointments } from './MyAppointment/hooks/useAppointments';
import { useToast } from './MyAppointment/hooks/useToast';
import { useForm } from './MyAppointment/hooks/useForm';
import Toast from './MyAppointment/components/Toast';
import Header from './MyAppointment/components/Header';
import BookingForm from './MyAppointment/components/BookingForm';
import AppointmentList from './MyAppointment/components/AppointmentList';

const MyAppointment = () => {
  const { toasts, showToast } = useToast();
  
  const {
    departments,
    doctors,
    appointments,
    loading,
    fetchAppointments,
    fetchDoctors  // Add this line
  } = useAppointments(showToast);

  const {
    form,
    showBookingForm,
    setShowBookingForm,
    handleChange,
    handleSubmit,
    selectedDoctorObj,
    doctorScheduleEntries,
    doctorAppointmentsList,
    getWorkingHoursForDate,
    isSlotAvailable,
    isSlotWithinWorkingHours,
    formatTime
  } = useForm(showToast, fetchAppointments, departments, doctors, fetchDoctors); // Add fetchDoctors here

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Header 
          showBookingForm={showBookingForm}
          setShowBookingForm={setShowBookingForm}
        />

        <BookingForm
          showBookingForm={showBookingForm}
          setShowBookingForm={setShowBookingForm}
          form={form}
          departments={departments}
          doctors={doctors}
          selectedDoctorObj={selectedDoctorObj}
          doctorScheduleEntries={doctorScheduleEntries}
          doctorAppointmentsList={doctorAppointmentsList}
          getWorkingHoursForDate={getWorkingHoursForDate}
          isSlotAvailable={isSlotAvailable}
          isSlotWithinWorkingHours={isSlotWithinWorkingHours}
          formatTime={formatTime}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          loading={loading}
        />

        <AppointmentList appointments={appointments} />

        {/* Toast container */}
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 items-end">
          {toasts.map(t => (
            <Toast key={t.id} type={t.type} text={t.text} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyAppointment;