import React from 'react';
import { AppointmentService } from '../services/AppointmentService';
import { DateService } from '../services/DateService';

const AppointmentCard = ({ appointment, onClick }) => {
  const typeConfig = AppointmentService.getAppointmentTypeConfig(appointment.type);

  return (
    <div
      onClick={onClick}
      className={`${typeConfig.color} text-white p-3 rounded-lg cursor-pointer hover:opacity-90 transition-all duration-200 transform hover:scale-105 relative`}
    >
      {appointment.isWalkIn && (
        <div className="absolute top-1 right-1 bg-white bg-opacity-20 rounded-full p-1" title="Doctor scheduled">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
      )}
      <div className="font-medium text-sm">{DateService.formatTime(appointment.startTime)}</div>
      <div className="font-semibold truncate flex items-center">
        {appointment.patientName}
        {appointment.isWalkIn && (
          <span className="ml-1 text-xs opacity-75">(Walk-in)</span>
        )}
      </div>
      <div className="text-xs opacity-90 capitalize">{appointment.type}</div>
    </div>
  );
};

export default AppointmentCard;