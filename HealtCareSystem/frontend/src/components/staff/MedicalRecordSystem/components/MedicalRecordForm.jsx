import React from 'react';
import { visitTypes } from '../utils/medicalRecordUtils';

const MedicalRecordForm = ({
  showAddModal,
  isEditMode,
  formData,
  departments,
  doctors,
  setFormData,
  onResetForm,
  onAddRecord,
  onFetchDoctors
}) => {
  if (!showAddModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditMode ? '✏️ Edit' : '➕ Add'} Medical Record
            </h2>
            <button 
              onClick={onResetForm} 
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 hover:bg-gray-100 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          <div className="space-y-8">
            {/* Visit Information */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="bg-blue-100 p-2 rounded-lg mr-3">🏥</span>
                Visit Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input 
                    type="date" 
                    value={formData.date} 
                    onChange={(e) => setFormData({...formData, date: e.target.value})} 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select 
                    value={formData.department} 
                    onChange={(e) => {
                      setFormData({...formData, department: e.target.value, doctor: ''});
                      onFetchDoctors(e.target.value);
                    }} 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Doctor</label>
                  <select 
                    value={formData.doctor} 
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})} 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    disabled={!formData.department}
                    required
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Visit Type</label>
                  <select 
                    value={formData.visitType} 
                    onChange={(e) => setFormData({...formData, visitType: e.target.value})} 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  >
                    {visitTypes.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Clinical Information */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="bg-green-100 p-2 rounded-lg mr-3">🩺</span>
                Clinical Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chief Complaint</label>
                  <textarea 
                    value={formData.chiefComplaint} 
                    onChange={(e) => setFormData({...formData, chiefComplaint: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200" 
                    placeholder="Describe the main complaint..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Present Illness</label>
                  <textarea 
                    value={formData.presentIllness} 
                    onChange={(e) => setFormData({...formData, presentIllness: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Describe the present illness..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Past Medical History</label>
                    <textarea 
                      value={formData.pastMedicalHistory} 
                      onChange={(e) => setFormData({...formData, pastMedicalHistory: e.target.value})} 
                      rows="2" 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Any past medical conditions..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Surgical History</label>
                    <textarea 
                      value={formData.surgicalHistory} 
                      onChange={(e) => setFormData({...formData, surgicalHistory: e.target.value})} 
                      rows="2" 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Any surgical history..."
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Allergies</label>
                    <input 
                      value={formData.allergies} 
                      onChange={(e) => setFormData({...formData, allergies: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="List any allergies..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Family History</label>
                    <input 
                      value={formData.familyHistory} 
                      onChange={(e) => setFormData({...formData, familyHistory: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Family medical history..."
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Clinical Findings</label>
                  <textarea 
                    value={formData.clinicalFindings} 
                    onChange={(e) => setFormData({...formData, clinicalFindings: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Clinical examination findings..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Provisional Diagnosis</label>
                    <input 
                      value={formData.provisionalDiagnosis} 
                      onChange={(e) => setFormData({...formData, provisionalDiagnosis: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Initial diagnosis..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Final Diagnosis</label>
                    <input 
                      value={formData.finalDiagnosis} 
                      onChange={(e) => setFormData({...formData, finalDiagnosis: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Confirmed diagnosis..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Treatment */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="bg-purple-100 p-2 rounded-lg mr-3">💊</span>
                Treatment & Prescription
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prescription</label>
                  <textarea 
                    value={formData.prescription} 
                    onChange={(e) => setFormData({...formData, prescription: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Medications and dosage..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Procedures</label>
                    <input 
                      value={formData.procedures} 
                      onChange={(e) => setFormData({...formData, procedures: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Any procedures performed..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Lab Tests</label>
                    <input 
                      value={formData.labTests} 
                      onChange={(e) => setFormData({...formData, labTests: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Lab tests ordered..."
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Test Results</label>
                  <textarea 
                    value={formData.testResults} 
                    onChange={(e) => setFormData({...formData, testResults: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Results of lab tests..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Follow-up Advice</label>
                    <textarea 
                      value={formData.followUpAdvice} 
                      onChange={(e) => setFormData({...formData, followUpAdvice: e.target.value})} 
                      rows="2" 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      placeholder="Follow-up instructions..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Next Appointment</label>
                    <input 
                      type="date" 
                      value={formData.nextAppointment} 
                      onChange={(e) => setFormData({...formData, nextAppointment: e.target.value})} 
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
                  <textarea 
                    value={formData.additionalNotes} 
                    onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})} 
                    rows="2" 
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Any additional notes..."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
            <button 
              onClick={onResetForm} 
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button 
              onClick={onAddRecord} 
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
            >
              {isEditMode ? 'Update' : 'Save'} Record
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecordForm;