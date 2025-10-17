import React from 'react';
import { getStatusColor, formatDate } from '../utils/appointmentUtils';

const AppointmentList = ({ appointments }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Appointments</h2>
      
      {appointments.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-500 text-lg">No appointments found</p>
          <p className="text-gray-400">Book your first appointment to get started</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((appointment) => (
            <div key={appointment._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold text-gray-900">Dr. {appointment.doctor}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                    {appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1)}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  {formatDate(appointment.date)} at {appointment.time}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div><span className="font-medium">Department:</span> {appointment.department}</div>
                <div><span className="font-medium">Patient:</span> {appointment.patientName}</div>
                <div><span className="font-medium">Reason:</span> {appointment.reason}</div>
                <div><span className="font-medium">Phone:</span> {appointment.patientPhone}</div>
              </div>
              {appointment.symptoms && (
                <div className="mt-3 text-sm">
                  <span className="font-medium">Symptoms:</span> {appointment.symptoms}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppointmentList;