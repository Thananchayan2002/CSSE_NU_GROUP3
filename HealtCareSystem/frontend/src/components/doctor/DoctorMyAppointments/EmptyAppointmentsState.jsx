import React from 'react';

const EmptyAppointmentsState = ({ hasAppointments, hasFilters, onClearFilters, appointments }) => {
  if (appointments && appointments.length > 0) return null;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 text-center border border-white/20 md:col-span-2">
      <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-1">No Appointments Found</h3>
      <p className="text-gray-600 text-base mb-4">Appointments will appear here when patients book with you.</p>
      {hasFilters && (
        <button
          onClick={onClearFilters}
          className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-semibold"
        >
          Show All Appointments
        </button>
      )}
    </div>
  );
};

export default EmptyAppointmentsState;
