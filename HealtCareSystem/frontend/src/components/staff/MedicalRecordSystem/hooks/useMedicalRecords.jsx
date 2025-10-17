import { useState, useEffect, useCallback } from 'react';
import * as medicalRecordService from './../../../../services/medicalRecordService';
import { calculateAge, getVisitTypeBadge, initialFormData } from '../utils/medicalRecordUtils';

export const useMedicalRecords = (showToast) => {
  const [patients, setPatients] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [currentRecordIndex, setCurrentRecordIndex] = useState(0);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ show: false, message: '', onConfirm: null });
  const [formData, setFormData] = useState(initialFormData());

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const response = await medicalRecordService.searchPatients(searchTerm || '');
      setPatients(response.data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      showToast('Error fetching patients', 'error');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, showToast]);

  const fetchMedicalRecords = useCallback(async () => {
    if (!selectedPatient) return;
    
    try {
      setLoading(true);
      const response = await medicalRecordService.getMedicalRecordsByPatient(selectedPatient.patientId);
      setMedicalRecords(prev => ({ ...prev, [selectedPatient.patientId]: response.data || [] }));
    } catch (error) {
      console.error('Error fetching medical records:', error);
      showToast('Error fetching medical records', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedPatient, showToast]);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await medicalRecordService.getDepartments();
      setDepartments(response.data || []);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  }, []);

  const fetchDoctors = useCallback(async (department) => {
    try {
      const response = await medicalRecordService.getDoctorsByDepartment(department);
      setDoctors(response.data || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  }, []);

  const handleSelectPatient = useCallback((patient) => {
    setSelectedPatient(patient);
    setShowPatientModal(true);
  }, []);

  const handleAddRecord = useCallback(async () => {
    try {
      setLoading(true);
      const recordData = { ...formData, patientId: selectedPatient.patientId };
      
      if (isEditMode) {
        await medicalRecordService.updateMedicalRecord(editingRecordId, recordData);
        showToast('Medical record updated successfully!', 'success');
      } else {
        await medicalRecordService.createMedicalRecord(recordData);
        showToast('Medical record added successfully!', 'success');
      }
      
      await fetchMedicalRecords();
      resetForm();
    } catch (error) {
      console.error('Error saving medical record:', error);
      showToast('Error saving medical record', 'error');
    } finally {
      setLoading(false);
    }
  }, [formData, selectedPatient, isEditMode, editingRecordId, fetchMedicalRecords, showToast]);

  const handleEditRecord = useCallback((record) => {
    setFormData({
      date: record.date?.split('T')[0] || '',
      department: record.department || '',
      doctor: record.doctor || '',
      visitType: record.visitType || 'OPD',
      chiefComplaint: record.chiefComplaint || '',
      presentIllness: record.presentIllness || '',
      pastMedicalHistory: record.pastMedicalHistory || '',
      surgicalHistory: record.surgicalHistory || '',
      allergies: record.allergies || '',
      familyHistory: record.familyHistory || '',
      clinicalFindings: record.clinicalFindings || '',
      provisionalDiagnosis: record.provisionalDiagnosis || '',
      finalDiagnosis: record.finalDiagnosis || '',
      prescription: record.prescription || '',
      procedures: record.procedures || '',
      labTests: record.labTests || '',
      testResults: record.testResults || '',
      followUpAdvice: record.followUpAdvice || '',
      nextAppointment: record.nextAppointment?.split('T')[0] || '',
      additionalNotes: record.additionalNotes || ''
    });
    setIsEditMode(true);
    setEditingRecordId(record._id);
    setShowAddModal(true);
  }, []);

  const handleDeleteRecord = useCallback((recordId) => {
    const onConfirm = async () => {
      try {
        await medicalRecordService.deleteMedicalRecord(recordId);
        await fetchMedicalRecords();
        setConfirmDialog({ show: false, message: '', onConfirm: null });
        showToast('Medical record deleted successfully!', 'success');
      } catch (error) {
        console.error('Error deleting medical record:', error);
        showToast('Error deleting medical record', 'error');
      }
    };

    setConfirmDialog({
      show: true,
      message: 'Are you sure you want to delete this medical record? This action cannot be undone.',
      onConfirm
    });
  }, [fetchMedicalRecords, showToast]);

  const handleViewRecord = useCallback((recordId) => {
    const recordsForPatient = medicalRecords[selectedPatient.patientId] || [];
    const index = recordsForPatient.findIndex(r => r._id === recordId);
    if (index !== -1) {
      setCurrentRecordIndex(index);
      setShowViewModal(true);
    }
  }, [selectedPatient, medicalRecords]);

  const resetForm = useCallback(() => {
    setShowAddModal(false);
    setIsEditMode(false);
    setEditingRecordId(null);
    setFormData(initialFormData());
  }, []);

  useEffect(() => {
    fetchPatients();
    fetchDepartments();
  }, [fetchPatients, fetchDepartments]);

  useEffect(() => {
    if (selectedPatient) {
      fetchMedicalRecords();
    }
  }, [selectedPatient, fetchMedicalRecords]);

  return {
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
    fetchDoctors,
    calculateAge,
    getVisitTypeBadge
  };
};