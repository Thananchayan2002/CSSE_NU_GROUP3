import React from 'react';
import { calculateAge, getVisitTypeBadge } from '../utils/medicalRecordUtils';

const PatientDetailsModal = ({
  showPatientModal,
  selectedPatient,
  medicalRecords,
  setShowPatientModal,
  setShowAddModal,
  onViewRecord,
  onEditRecord,
  onDeleteRecord
}) => {
  if (!showPatientModal || !selectedPatient) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Patient Details</h2>
            <button 
              onClick={() => setShowPatientModal(false)} 
              className="text-gray-400 hover:text-gray-600 text-2xl transition-colors duration-200 hover:bg-gray-100 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          {/* Patient Info */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-6 border border-blue-100">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Patient ID</p>
                <p className="font-semibold text-lg text-gray-900">{selectedPatient.patientId}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Full Name</p>
                <p className="font-semibold text-lg text-gray-900">{selectedPatient.fullName}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Age</p>
                <p className="font-semibold text-lg text-gray-900">{calculateAge(selectedPatient.dateOfBirth)} years</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Gender</p>
                <p className="font-semibold text-lg text-gray-900 capitalize">{selectedPatient.gender}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Blood Group</p>
                <p className="font-semibold text-lg text-red-600">{selectedPatient.bloodGroup}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-sm text-gray-600 mb-1">Contact</p>
                <p className="font-semibold text-lg text-gray-900">{selectedPatient.contactNumber}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border col-span-2">
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="font-semibold text-gray-900">{selectedPatient.email}</p>
              </div>
            </div>
          </div>

          {/* Medical Records Section */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Medical Records</h3>
              <div className="space-x-3">
                <button 
                  onClick={() => setShowAddModal(true)} 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
                >
                  <span>+</span>
                  <span>Add Record</span>
                </button>
              </div>
            </div>

            <div className="border-2 border-gray-100 rounded-2xl overflow-hidden bg-white">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Doctor</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Diagnosis</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Visit Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {medicalRecords[selectedPatient.patientId]?.map(record => (
                    <tr key={record._id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{new Date(record.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{record.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{record.doctor}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{record.finalDiagnosis || record.provisionalDiagnosis}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getVisitTypeBadge(record.visitType)}`}>
                          {record.visitType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        <button 
                          onClick={() => onViewRecord(record._id)} 
                          className="text-green-600 hover:text-green-900 font-medium transition-colors duration-200"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => onEditRecord(record)} 
                          className="text-blue-600 hover:text-blue-900 font-medium transition-colors duration-200"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => onDeleteRecord(record._id)} 
                          className="text-red-600 hover:text-red-900 font-medium transition-colors duration-200"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {medicalRecords[selectedPatient.patientId]?.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-gray-500 text-lg">No medical records found</p>
                  <p className="text-gray-400 mt-2">Add the first medical record for this patient</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailsModal;