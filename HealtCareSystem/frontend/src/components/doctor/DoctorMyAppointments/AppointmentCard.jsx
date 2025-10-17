import React from 'react';

const AppointmentCard = ({ 
  appointment, 
  onAccept, 
  onReject,
  getStatusColor,
  getStatusIcon,
  formatDate,
  formatTime 
}) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/20">
      <div className="p-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-4">
          <div className="flex items-center space-x-3 mb-3 lg:mb-0">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
              {appointment.patientName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{appointment.patientName}</h3>
              <p className="text-gray-600 text-sm">{appointment.reason}</p>
            </div>
          </div>
          <div className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center space-x-2 ${getStatusColor(appointment.status)}`}>
            {getStatusIcon(appointment.status)}
            <span>{appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-3 border border-green-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-600">Date</div>
                <div className="text-sm font-semibold text-gray-900">{formatDate(appointment.date)}</div>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-xl p-3 border border-blue-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-600">Time</div>
                <div className="text-sm font-semibold text-gray-900">{formatTime(appointment.time)}</div>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl p-3 border border-purple-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-600">Contact</div>
                <div className="text-sm font-semibold text-gray-900">{appointment.patientPhone}</div>
              </div>
            </div>
          </div>
          <div className="col-span-2">
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-gray-700">Notes: <span className="font-medium text-gray-900">{appointment.additionalDetails || '—'}</span></div>
              <div className="space-x-2">
                {appointment.status === 'pending' && (
                  <>
                    <button onClick={() => onAccept(appointment._id)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700">Accept</button>
                    <button onClick={() => onReject(appointment._id)} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Reject</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;
