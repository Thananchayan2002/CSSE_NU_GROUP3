import React from 'react';
import { calculateAge } from '../utils/medicalRecordUtils';

const MedicalRecordView = ({
  showViewModal,
  selectedPatient,
  medicalRecords,
  currentRecordIndex,
  setShowViewModal,
  setCurrentRecordIndex
}) => {
  if (!showViewModal || !medicalRecords[selectedPatient?.patientId]?.length) return null;

  const handleNextRecord = () => {
    if (currentRecordIndex < medicalRecords[selectedPatient.patientId].length - 1) {
      setCurrentRecordIndex(currentRecordIndex + 1);
    }
  };

  const handlePrevRecord = () => {
    if (currentRecordIndex > 0) {
      setCurrentRecordIndex(currentRecordIndex - 1);
    }
  };

  const record = medicalRecords[selectedPatient.patientId][currentRecordIndex];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Medical Record Details
            </h2>
            <button 
              onClick={() => setShowViewModal(false)} 
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 hover:bg-gray-100 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          <div className="space-y-6">
            {/* Patient Header */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Patient ID</p>
                <p className="font-semibold text-gray-900">{selectedPatient.patientId}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Name</p>
                <p className="font-semibold text-gray-900">{selectedPatient.fullName}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Age/Gender</p>
                <p className="font-semibold text-gray-900">{calculateAge(selectedPatient.dateOfBirth)} / {selectedPatient.gender}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Blood Group</p>
                <p className="font-semibold text-red-600">{selectedPatient.bloodGroup}</p>
              </div>
            </div>

            {/* Visit Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Visit Date</p>
                <p className="font-semibold text-gray-900">{new Date(record.date).toLocaleDateString()}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Department</p>
                <p className="font-semibold text-gray-900">{record.department}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Doctor</p>
                <p className="font-semibold text-gray-900">{record.doctor}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Visit Type</p>
                <p className="font-semibold text-gray-900">{record.visitType}</p>
              </div>
            </div>

            {/* Clinical Information */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-3 mb-4 flex items-center">
                <span className="bg-blue-100 p-2 rounded-lg mr-3">🩺</span>
                Clinical Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chief Complaint</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.chiefComplaint || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Present Illness</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.presentIllness || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Past Medical History</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.pastMedicalHistory || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Surgical History</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.surgicalHistory || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Allergies</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.allergies || 'None reported'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Family History</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.familyHistory || 'Not specified'}</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Clinical Findings</label>
                <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.clinicalFindings || 'Not specified'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Provisional Diagnosis</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.provisionalDiagnosis || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Final Diagnosis</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.finalDiagnosis || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {/* Treatment & Prescription */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-3 mb-4 flex items-center">
                <span className="bg-purple-100 p-2 rounded-lg mr-3">💊</span>
                Treatment & Prescription
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prescription</label>
                <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.prescription || 'Not specified'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Procedures</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.procedures || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Lab Tests</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.labTests || 'Not specified'}</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Test Results</label>
                <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.testResults || 'Not specified'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Follow-up Advice</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.followUpAdvice || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Next Appointment</label>
                  <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.nextAppointment ? new Date(record.nextAppointment).toLocaleDateString() : 'Not scheduled'}</p>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
              <p className="bg-gray-50 p-4 rounded-xl border border-gray-200 min-h-[60px]">{record.additionalNotes || 'No additional notes'}</p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between items-center">
            <div className="flex space-x-2">
              <button 
                onClick={handlePrevRecord}
                disabled={currentRecordIndex === 0}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-all duration-200"
              >
                Previous
              </button>
              <button 
                onClick={handleNextRecord}
                disabled={currentRecordIndex === medicalRecords[selectedPatient.patientId].length - 1}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-all duration-200"
              >
                Next
              </button>
            </div>
            <button 
              onClick={() => setShowViewModal(false)} 
              className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecordView;