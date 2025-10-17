import React from 'react';
import { DateService } from '../../services/DateService';
import { AppointmentService } from '../../services/AppointmentService';
import { APPOINTMENT_TYPES } from '../../constants';

const NewAppointmentModal = ({ 
  show, 
  onClose, 
  newAppointment, 
  onAppointmentChange, 
  onCreateAppointment, 
  loading, 
  workingHours, 
  appointments 
}) => {
  const conflictsForSelectedDate = () => {
    if (!newAppointment.date) return [];
    return appointments.filter(a => a.date === newAppointment.date).map(a => ({
      start: a.startTime,
      end: a.endTime,
      patientName: a.patientName
    }));
  };

  const isSlotAvailable = (dateStr, startTime, endTime) => {
    return AppointmentService.isSlotAvailable(workingHours, appointments, dateStr, startTime, endTime);
  };

  const getWorkingHoursForDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr + 'T00:00:00');
    const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
    return workingHours[dayName] || null;
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Schedule New Appointment
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name *</label>
            <input
              type="text"
              value={newAppointment.patientName}
              onChange={(e) => onAppointmentChange({ ...newAppointment, patientName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter patient name"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                value={newAppointment.patientPhone}
                onChange={(e) => onAppointmentChange({ ...newAppointment, patientPhone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Patient phone"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
              <input
                type="number"
                value={newAppointment.patientAge}
                onChange={(e) => onAppointmentChange({ ...newAppointment, patientAge: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Age"
                min="1"
                max="150"
                required
              />
            </div>
          </div>

          {/* Conflicts / availability hint */}
          <div className="mt-2">
            <div className="text-sm text-gray-600 mb-1">Availability</div>
            {newAppointment.date ? (
              (() => {
                const conflicts = conflictsForSelectedDate();
                const valid = isSlotAvailable(newAppointment.date, newAppointment.startTime, newAppointment.endTime);
                const wh = getWorkingHoursForDate(newAppointment.date);

                return (
                  <div className="space-y-3">
                    {/* Working hours + lunch info */}
                    <div className="px-3 py-2 rounded bg-gray-50 border border-gray-200">
                      <div className="text-sm text-gray-700 font-medium mb-1">Schedule for {newAppointment.date}</div>
                      {!wh || !wh.enabled ? (
                        <div className="text-sm text-red-600">This day is marked as an off day for the doctor.</div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6">
                          <div className="text-sm text-gray-700">
                            <div className="text-xs text-gray-500">Working hours</div>
                            <div className="font-medium text-gray-900">{DateService.formatTime(wh.start)} — {DateService.formatTime(wh.end)}</div>
                          </div>
                          <div className="text-sm text-gray-700 mt-2 sm:mt-0">
                            <div className="text-xs text-gray-500">Lunch</div>
                            {wh.hasLunch && wh.lunchStart && wh.lunchEnd ? (
                              <div className="font-medium text-orange-700">{DateService.formatTime(wh.lunchStart)} — {DateService.formatTime(wh.lunchEnd)} (blocked)</div>
                            ) : (
                              <div className="font-medium text-gray-600">No lunch break</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Existing bookings for the date */}
                    {conflicts.length > 0 && (
                      <div className="text-sm text-gray-700">
                        <div className="font-medium mb-1">Booked slots on {newAppointment.date}:</div>
                        <ul className="list-disc pl-5 space-y-1">
                          {conflicts.map((c, i) => (
                            <li key={i}>{DateService.formatTime(c.start)} - {DateService.formatTime(c.end)} • {c.patientName}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="text-sm text-gray-500">Select a date to see availability, working hours and lunch time</div>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <select
              value={newAppointment.date}
              onChange={(e) => onAppointmentChange({ ...newAppointment, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Select a date</option>
              {DateService.get7DayWindow().map(d => {
                const wh = getWorkingHoursForDate(d);
                if (!wh || !wh.enabled) return null;
                return (
                  <option key={d} value={d}>{d} ({new Date(d).toLocaleDateString()})</option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Appointment Type</label>
            <select
              value={newAppointment.type}
              onChange={(e) => onAppointmentChange({ ...newAppointment, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {APPOINTMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
              <input
                type="time"
                value={newAppointment.startTime}
                onChange={(e) => onAppointmentChange({ ...newAppointment, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
              <input
                type="time"
                value={newAppointment.endTime}
                onChange={(e) => onAppointmentChange({ ...newAppointment, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Visit</label>
            <input
              type="text"
              value={newAppointment.reason}
              onChange={(e) => onAppointmentChange({ ...newAppointment, reason: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Regular checkup, Follow-up, Consultation"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
            <textarea
              value={newAppointment.notes}
              onChange={(e) => onAppointmentChange({ ...newAppointment, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows="3"
              placeholder="Any additional notes or special instructions"
            />
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onCreateAppointment}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Schedule Appointment</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewAppointmentModal;