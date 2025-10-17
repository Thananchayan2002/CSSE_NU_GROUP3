import React from 'react';
import { DateService } from '../services/DateService';
import { AppointmentService } from '../services/AppointmentService';

const DayView = ({ selectedDate, appointments, loading, onNewAppointment, onAppointmentClick, workingHours }) => {
  const dayAppointments = appointments.filter(apt => 
    apt.date === DateService.formatLocalDate(selectedDate)
  );
  const dayLocal = DateService.formatLocalDate(selectedDate);
  const d = new Date(dayLocal + 'T00:00:00');
  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
  const wh = workingHours ? (workingHours[dayName] || null) : null;

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="text-center py-12">
          <div className="animate-spin w-16 h-16 border-4 border-gray-300 border-t-green-600 rounded-full mx-auto mb-4"></div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading appointments...</h3>
          <p className="text-gray-500">Please wait while we fetch your schedule.</p>
        </div>
      </div>
    );
  }

  if (dayAppointments.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {DateService.formatDisplayDate(selectedDate)}
          </h2>
        </div>
        <div className="text-center py-12">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No confirmed appointments scheduled</h3>
          <p className="text-gray-500 mb-4">You have a free day! Perfect time to catch up on other tasks.</p>
          <button
            onClick={onNewAppointment}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Schedule an appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          {DateService.formatDisplayDate(selectedDate)}
        </h2>
      </div>
      {/* Working hours summary for the selected date */}
      <div className="p-4 border-b border-gray-100">
        {!wh || !wh.enabled ? (
          <div className="text-sm text-red-600">This day is marked as an off day for the doctor.</div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Working hours</div>
              <div className="font-medium text-gray-900">{DateService.formatTime(wh.start)} — {DateService.formatTime(wh.end)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Lunch</div>
              {wh.hasLunch && wh.lunchStart && wh.lunchEnd ? (
                <div className="font-medium text-orange-700">{DateService.formatTime(wh.lunchStart)} — {DateService.formatTime(wh.lunchEnd)}</div>
              ) : (
                <div className="font-medium text-gray-600">No lunch break</div>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="p-6 space-y-4">
        {dayAppointments.map((appointment) => {
          const typeConfig = AppointmentService.getAppointmentTypeConfig(appointment.type);
          return (
            <div
              key={appointment.id}
              onClick={() => onAppointmentClick(appointment)}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer hover:border-green-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-4 h-4 ${typeConfig.color} rounded-full`}></div>
                  <div>
                    <div className="font-semibold text-gray-900 flex items-center">
                      {appointment.patientName}
                      {appointment.isWalkIn && (
                        <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Walk-in
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 capitalize">{appointment.type}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">
                    {DateService.formatTime(appointment.startTime)} - {DateService.formatTime(appointment.endTime)}
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${
                    appointment.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {appointment.status}
                  </div>
                </div>
              </div>
              {appointment.notes && (
                <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {appointment.notes}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DayView;