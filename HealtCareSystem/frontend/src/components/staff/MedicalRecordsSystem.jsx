import React from 'react';
import { useMedicalRecords } from './MedicalRecordSystem/hooks/useMedicalRecords';
import { useToast } from './MedicalRecordSystem/hooks/useToast';
import Toast from './MedicalRecordSystem/components/Toast';
import ConfirmationDialog from './MedicalRecordSystem/components/ConfirmationDialog';
import PatientSearch from './MedicalRecordSystem/components/PatientSearch';
import PatientDetailsModal from './MedicalRecordSystem/components/PatientDetailsModal';
import MedicalRecordForm from './MedicalRecordSystem/components/MedicalRecordForm';
import MedicalRecordView from './MedicalRecordSystem/components/MedicalRecordView';

const MedicalRecordsSystem = () => {
  const { toast, showToast, hideToast } = useToast();

  const {
    patients,
    medicalRecords,
    loading,
    departments,
    doctors,
    selectedPatient,
    searchTerm,
    showAddModal,
    showViewModal,
    showPatientModal,
    currentRecordIndex,
    isEditMode,
    editingRecordId,
    confirmDialog,
    formData,
    setSearchTerm,
    setSelectedPatient,
    setShowAddModal,
    setShowViewModal,
    setShowPatientModal,
    setCurrentRecordIndex,
    setIsEditMode,
    setEditingRecordId,
    setConfirmDialog,
    setFormData,
    handleSelectPatient,
    handleAddRecord,
    handleEditRecord,
    handleDeleteRecord,
    handleViewRecord,
    resetForm,
    fetchMedicalRecords,
    fetchDoctors
  } = useMedicalRecords(showToast);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Medical Records System
              </h1>
              <p className="text-gray-600 mt-1">Manage patient records efficiently and securely</p>
            </div>
            <div className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold">
              Total Patients: {patients.length}
            </div>
          </div>
        </div>

        <PatientSearch
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          patients={patients}
          loading={loading}
          onSelectPatient={handleSelectPatient}
        />

        <PatientDetailsModal
          showPatientModal={showPatientModal}
          selectedPatient={selectedPatient}
          medicalRecords={medicalRecords}
          setShowPatientModal={setShowPatientModal}
          setShowAddModal={setShowAddModal}
          onViewRecord={handleViewRecord}
          onEditRecord={handleEditRecord}
          onDeleteRecord={handleDeleteRecord}
        />

        <MedicalRecordForm
          showAddModal={showAddModal}
          isEditMode={isEditMode}
          formData={formData}
          departments={departments}
          doctors={doctors}
          setFormData={setFormData}
          onResetForm={resetForm}
          onAddRecord={handleAddRecord}
          onFetchDoctors={fetchDoctors}
        />

        <MedicalRecordView
          showViewModal={showViewModal}
          selectedPatient={selectedPatient}
          medicalRecords={medicalRecords}
          currentRecordIndex={currentRecordIndex}
          setShowViewModal={setShowViewModal}
          setCurrentRecordIndex={setCurrentRecordIndex}
        />

        {/* Toast Notification */}
        {toast.show && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={hideToast} 
          />
        )}

        {/* Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={confirmDialog.show}
          title="Confirm Action"
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog({ show: false, message: '', onConfirm: null })}
        />
      </div>
    </div>
  );
};

export default MedicalRecordsSystem;