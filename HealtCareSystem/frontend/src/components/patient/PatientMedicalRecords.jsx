import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../utils/auth';

const PatientMedicalRecords = () => {
  const user = getCurrentUser();
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchPatientData();
  }, []);

  useEffect(() => {
    if (patientData?.patientId) {
      fetchMedicalRecords();
    }
  }, [patientData]);

  const fetchPatientData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/patients/email/${user.email}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setPatientData(data.data);
      }
    } catch (error) {
      console.error('Error fetching patient data:', error);
    }
  };

  const fetchMedicalRecords = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/medical-records/patient/${patientData.patientId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMedicalRecords(data.data);
      }
    } catch (error) {
      console.error('Error fetching medical records:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewRecord = (record) => {
    setSelectedRecord(record);
    setShowModal(true);
  };

  const calculateAge = (dob) => {
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Medical Records</h1>

        {medicalRecords.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-500 text-lg">No medical records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Diagnosis</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Visit Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {medicalRecords.map((record) => (
                  <tr key={record._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm">{record.department}</td>
                    <td className="px-6 py-4 text-sm">{record.doctor}</td>
                    <td className="px-6 py-4 text-sm">{record.finalDiagnosis || record.provisionalDiagnosis}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded text-xs ${record.visitType === 'Emergency' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {record.visitType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button onClick={() => handleViewRecord(record)} className="text-blue-600 hover:text-blue-900">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Medical Record Details</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div><p className="text-sm text-gray-600">Patient ID</p><p className="font-semibold">{patientData?.patientId}</p></div>
                  <div><p className="text-sm text-gray-600">Name</p><p className="font-semibold">{patientData?.fullName}</p></div>
                  <div><p className="text-sm text-gray-600">Age/Gender</p><p className="font-semibold">{calculateAge(patientData?.dateOfBirth)} / {patientData?.gender}</p></div>
                  <div><p className="text-sm text-gray-600">Blood Group</p><p className="font-semibold">{patientData?.bloodGroup}</p></div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-blue-50 rounded-lg">
                  <div><p className="text-sm text-gray-600">Visit Date</p><p className="font-semibold">{new Date(selectedRecord.date).toLocaleDateString()}</p></div>
                  <div><p className="text-sm text-gray-600">Department</p><p className="font-semibold">{selectedRecord.department}</p></div>
                  <div><p className="text-sm text-gray-600">Doctor</p><p className="font-semibold">{selectedRecord.doctor}</p></div>
                  <div><p className="text-sm text-gray-600">Visit Type</p><p className="font-semibold">{selectedRecord.visitType}</p></div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Clinical Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.chiefComplaint || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Present Illness</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.presentIllness || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Past Medical History</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.pastMedicalHistory || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Surgical History</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.surgicalHistory || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.allergies || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Family History</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.familyHistory || 'N/A'}</p></div>
                  </div>
                  <div className="mt-4"><label className="block text-sm font-medium text-gray-700 mb-1">Clinical Findings</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.clinicalFindings || 'N/A'}</p></div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Provisional Diagnosis</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.provisionalDiagnosis || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Final Diagnosis</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.finalDiagnosis || 'N/A'}</p></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Treatment & Prescription</h3>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Prescription</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.prescription || 'N/A'}</p></div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Procedures</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.procedures || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Lab Tests</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.labTests || 'N/A'}</p></div>
                  </div>
                  <div className="mt-4"><label className="block text-sm font-medium text-gray-700 mb-1">Test Results</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.testResults || 'N/A'}</p></div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Advice</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.followUpAdvice || 'N/A'}</p></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Next Appointment</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.nextAppointment ? new Date(selectedRecord.nextAppointment).toLocaleDateString() : 'N/A'}</p></div>
                  </div>
                </div>

                <div><label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label><p className="bg-gray-50 p-3 rounded">{selectedRecord.additionalNotes || 'N/A'}</p></div>
              </div>

              <div className="flex justify-end mt-6 pt-4 border-t">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientMedicalRecords;
