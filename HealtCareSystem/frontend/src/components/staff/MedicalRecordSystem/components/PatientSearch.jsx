import React from 'react';
import { calculateAge } from '../utils/medicalRecordUtils';

const PatientSearch = ({ searchTerm, setSearchTerm, patients, loading, onSelectPatient }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200 transition-all duration-300 hover:shadow-xl">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <span className="bg-blue-100 p-2 rounded-lg mr-3">
          🔍
        </span>
        Search Patient by Name
      </h2>
      <div className="relative">
        <input
          type="text"
          placeholder="Search by Patient Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
        />
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
          👤
        </div>
      </div>
      
      <div className="max-h-120 overflow-y-auto mt-4 space-y-2">
        {patients.map(patient => (
          <div
            key={patient.patientId}
            onClick={() => onSelectPatient(patient)}
            className="p-4 border-2 border-gray-100 rounded-xl cursor-pointer transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md group"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg group-hover:bg-blue-200 transition-colors">
                  👨‍⚕️
                </div>
                <div>
                  <span className="font-semibold text-gray-900 group-hover:text-blue-700">{patient.fullName}</span>
                  <p className="text-sm text-gray-600">ID: {patient.patientId}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm text-gray-500">{calculateAge(patient.dateOfBirth)} years</span>
                <p className="text-sm text-gray-500">{patient.gender}</p>
              </div>
            </div>
          </div>
        ))}
        {patients.length === 0 && searchTerm && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">😕</div>
            No patients found matching "{searchTerm}"
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientSearch;