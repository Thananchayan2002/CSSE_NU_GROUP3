import React from 'react';
import { DateService } from '../services/DateService';
import AppointmentCard from './AppointmentCard';

const WeekView = ({ selectedDate, appointments, loading, onAppointmentClick }) => {
  const weekDays = DateService.getWeekDays(selectedDate);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="grid grid-cols-7">
        {weekDays.map((day, index) => {
          const dayAppointments = appointments.filter(apt => 
            apt.date === DateService.formatLocalDate(day)
          );
          const isToday = day.toDateString() === new Date().toDateString();
          const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
          const dayNumber = day.getDate();
          
          return (
            <div key={index} className={`border-r border-gray-200 last:border-r-0 ${isToday ? 'bg-green-50' : ''}`}>
              <div className={`p-4 border-b border-gray-200 text-center ${isToday ? 'bg-green-100' : 'bg-gray-50'}`}>
                <div className="font-semibold text-gray-900">{dayName}</div>
                <div className={`text-2xl font-bold mt-1 ${isToday ? 'text-green-600' : 'text-gray-700'}`}>
                  {dayNumber}
                </div>
              </div>
              
              <div className="p-3 min-h-96 space-y-2">
                {loading ? (
                  <div className="text-center text-gray-400 mt-8">
                    <div className="animate-spin w-8 h-8 border-4 border-gray-300 border-t-green-600 rounded-full mx-auto mb-2"></div>
                    <p className="text-sm">Loading appointments...</p>
                  </div>
                ) : dayAppointments.length === 0 ? (
                  <div className="text-center text-gray-400 mt-8">
                    <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm">No confirmed appointments</p>
                  </div>
                ) : (
                  dayAppointments.map((appointment) => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      onClick={() => onAppointmentClick(appointment)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeekView;