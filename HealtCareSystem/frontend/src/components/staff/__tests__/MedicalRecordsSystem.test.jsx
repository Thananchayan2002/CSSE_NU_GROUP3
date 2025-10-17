
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import MedicalRecordsSystem from '../MedicalRecordsSystem';

// Mock data
const mockPatients = [
  { patientId: '1', firstName: 'John', lastName: 'Doe', dateOfBirth: '1990-01-01', gender: 'Male' },
  { patientId: '2', firstName: 'Jane', lastName: 'Smith', dateOfBirth: '1985-05-15', gender: 'Female' }
];

const mockMedicalRecords = {
  '1': [{ _id: 'rec1', date: '2024-01-01', department: 'Cardiology', doctor: 'Dr. Smith' }]
};

const mockDepartments = ['Cardiology', 'Neurology', 'Orthopedics'];
const mockDoctors = [{ id: '1', name: 'Dr. Smith' }, { id: '2', name: 'Dr. Johnson' }];

// Default mock implementations
let mockUseMedicalRecords = {
  patients: [],
  medicalRecords: {},
  loading: false,
  departments: [],
  doctors: [],
  selectedPatient: null,
  searchTerm: '',
  showAddModal: false,
  showViewModal: false,
  showPatientModal: false,
  currentRecordIndex: 0,
  isEditMode: false,
  editingRecordId: null,
  confirmDialog: { show: false, message: '', onConfirm: null },
  formData: {},
  setSearchTerm: vi.fn(),
  setSelectedPatient: vi.fn(),
  setShowAddModal: vi.fn(),
  setShowViewModal: vi.fn(),
  setShowPatientModal: vi.fn(),
  setCurrentRecordIndex: vi.fn(),
  setIsEditMode: vi.fn(),
  setEditingRecordId: vi.fn(),
  setConfirmDialog: vi.fn(),
  setFormData: vi.fn(),
  handleSelectPatient: vi.fn(),
  handleAddRecord: vi.fn(),
  handleEditRecord: vi.fn(),
  handleDeleteRecord: vi.fn(),
  handleViewRecord: vi.fn(),
  resetForm: vi.fn(),
  fetchMedicalRecords: vi.fn(),
  fetchDoctors: vi.fn()
};

let mockUseToast = {
  toast: { show: false, message: '', type: '' },
  showToast: vi.fn(),
  hideToast: vi.fn()
};

// Mock hooks
vi.mock('../MedicalRecordSystem/hooks/useMedicalRecords', () => ({
  useMedicalRecords: vi.fn(() => mockUseMedicalRecords)
}));

vi.mock('../MedicalRecordSystem/hooks/useToast', () => ({
  useToast: vi.fn(() => mockUseToast)
}));

// Mock child components with proper prop handling
vi.mock('../MedicalRecordSystem/components/Toast', () => ({
  default: ({ message, type, onClose }) => (
    <div data-testid="toast" data-type={type} onClick={onClose}>
      {message}
    </div>
  )
}));

vi.mock('../MedicalRecordSystem/components/ConfirmationDialog', () => ({
  default: ({ isOpen, title, message, onConfirm, onCancel }) => 
    isOpen ? (
      <div data-testid="confirmation-dialog">
        <div data-testid="dialog-title">{title}</div>
        <div data-testid="dialog-message">{message}</div>
        <button data-testid="confirm-btn" onClick={onConfirm}>Confirm</button>
        <button data-testid="cancel-btn" onClick={onCancel}>Cancel</button>
      </div>
    ) : null
}));

vi.mock('../MedicalRecordSystem/components/PatientSearch', () => ({
  default: ({ searchTerm, setSearchTerm, patients, loading, onSelectPatient }) => (
    <div data-testid="patient-search">
      <input 
        data-testid="search-input" 
        value={searchTerm} 
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {loading && <div data-testid="loading">Loading...</div>}
      {patients.map(patient => (
        <div 
          key={patient.patientId} 
          data-testid={`patient-${patient.patientId}`}
          onClick={() => onSelectPatient(patient)}
        >
          {patient.firstName} {patient.lastName}
        </div>
      ))}
    </div>
  )
}));

vi.mock('../MedicalRecordSystem/components/PatientDetailsModal', () => ({
  default: ({ showPatientModal, selectedPatient, medicalRecords, setShowPatientModal, setShowAddModal, onViewRecord, onEditRecord, onDeleteRecord }) => 
    showPatientModal ? (
      <div data-testid="patient-details-modal">
        <div data-testid="patient-name">{selectedPatient?.firstName} {selectedPatient?.lastName}</div>
        <button data-testid="close-modal" onClick={() => setShowPatientModal(false)}>Close</button>
        <button data-testid="add-record" onClick={() => setShowAddModal(true)}>Add Record</button>
        {medicalRecords[selectedPatient?.patientId]?.map(record => (
          <div key={record._id} data-testid={`record-${record._id}`}>
            <button onClick={() => onViewRecord(record._id)}>View</button>
            <button onClick={() => onEditRecord(record)}>Edit</button>
            <button onClick={() => onDeleteRecord(record._id)}>Delete</button>
          </div>
        ))}
      </div>
    ) : null
}));

vi.mock('../MedicalRecordSystem/components/MedicalRecordForm', () => ({
  default: ({ showAddModal, isEditMode, formData, departments, doctors, setFormData, onResetForm, onAddRecord, onFetchDoctors }) => 
    showAddModal ? (
      <div data-testid="medical-record-form">
        <div data-testid="form-mode">{isEditMode ? 'Edit' : 'Add'} Record</div>
        <input 
          data-testid="form-input" 
          value={formData?.chiefComplaint || ''} 
          onChange={(e) => setFormData({...formData, chiefComplaint: e.target.value})}
        />
        <button data-testid="save-record" onClick={onAddRecord}>Save</button>
        <button data-testid="reset-form" onClick={onResetForm}>Reset</button>
        <select data-testid="department-select" onChange={(e) => onFetchDoctors(e.target.value)}>
          {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
        </select>
      </div>
    ) : null
}));

vi.mock('../MedicalRecordSystem/components/MedicalRecordView', () => ({
  default: ({ showViewModal, selectedPatient, medicalRecords, currentRecordIndex, setShowViewModal, setCurrentRecordIndex }) => 
    showViewModal ? (
      <div data-testid="medical-record-view">
        <div data-testid="record-details">
          {medicalRecords[selectedPatient?.patientId]?.[currentRecordIndex]?.department}
        </div>
        <button data-testid="close-view" onClick={() => setShowViewModal(false)}>Close</button>
        <button data-testid="prev-record" onClick={() => setCurrentRecordIndex(currentRecordIndex - 1)}>Previous</button>
        <button data-testid="next-record" onClick={() => setCurrentRecordIndex(currentRecordIndex + 1)}>Next</button>
      </div>
    ) : null
}));

describe('MedicalRecordsSystem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mocks to default state
    mockUseMedicalRecords = {
      patients: [],
      medicalRecords: {},
      loading: false,
      departments: [],
      doctors: [],
      selectedPatient: null,
      searchTerm: '',
      showAddModal: false,
      showViewModal: false,
      showPatientModal: false,
      currentRecordIndex: 0,
      isEditMode: false,
      editingRecordId: null,
      confirmDialog: { show: false, message: '', onConfirm: null },
      formData: {},
      setSearchTerm: vi.fn(),
      setSelectedPatient: vi.fn(),
      setShowAddModal: vi.fn(),
      setShowViewModal: vi.fn(),
      setShowPatientModal: vi.fn(),
      setCurrentRecordIndex: vi.fn(),
      setIsEditMode: vi.fn(),
      setEditingRecordId: vi.fn(),
      setConfirmDialog: vi.fn(),
      setFormData: vi.fn(),
      handleSelectPatient: vi.fn(),
      handleAddRecord: vi.fn(),
      handleEditRecord: vi.fn(),
      handleDeleteRecord: vi.fn(),
      handleViewRecord: vi.fn(),
      resetForm: vi.fn(),
      fetchMedicalRecords: vi.fn(),
      fetchDoctors: vi.fn()
    };
    
    mockUseToast = {
      toast: { show: false, message: '', type: '' },
      showToast: vi.fn(),
      hideToast: vi.fn()
    };
  });

  describe('Component Rendering', () => {
    it('renders main header and title correctly', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.getByText('Medical Records System')).toBeInTheDocument();
      expect(screen.getByText('Manage patient records efficiently and securely')).toBeInTheDocument();
    });

    it('displays correct patient count when no patients', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.getByText('Total Patients: 0')).toBeInTheDocument();
    });

    it('displays correct patient count with patients', () => {
      mockUseMedicalRecords.patients = mockPatients;
      render(<MedicalRecordsSystem />);
      expect(screen.getByText('Total Patients: 2')).toBeInTheDocument();
    });

    it('renders all child components', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.getByTestId('patient-search')).toBeInTheDocument();
      expect(screen.queryByTestId('patient-details-modal')).not.toBeInTheDocument();
      expect(screen.queryByTestId('medical-record-form')).not.toBeInTheDocument();
      expect(screen.queryByTestId('medical-record-view')).not.toBeInTheDocument();
    });
  });

  describe('Toast Functionality', () => {
    it('does not render toast when show is false', () => {
      mockUseToast.toast = { show: false, message: '', type: '' };
      render(<MedicalRecordsSystem />);
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });

    it('renders toast when show is true', () => {
      mockUseToast.toast = { show: true, message: 'Success message', type: 'success' };
      render(<MedicalRecordsSystem />);
      expect(screen.getByTestId('toast')).toBeInTheDocument();
      expect(screen.getByText('Success message')).toBeInTheDocument();
      expect(screen.getByTestId('toast')).toHaveAttribute('data-type', 'success');
    });

    it('calls hideToast when toast is clicked', () => {
      mockUseToast.toast = { show: true, message: 'Test message', type: 'info' };
      render(<MedicalRecordsSystem />);
      fireEvent.click(screen.getByTestId('toast'));
      expect(mockUseToast.hideToast).toHaveBeenCalledTimes(1);
    });

    it('renders different toast types correctly', () => {
      const types = ['success', 'error', 'warning', 'info'];
      types.forEach(type => {
        mockUseToast.toast = { show: true, message: `${type} message`, type };
        const { rerender } = render(<MedicalRecordsSystem />);
        expect(screen.getByTestId('toast')).toHaveAttribute('data-type', type);
        rerender(<div />); // Clear for next iteration
      });
    });
  });

  describe('Patient Search Integration', () => {
    it('passes correct props to PatientSearch', () => {
      mockUseMedicalRecords.patients = mockPatients;
      mockUseMedicalRecords.searchTerm = 'John';
      mockUseMedicalRecords.loading = true;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('search-input')).toHaveValue('John');
      expect(screen.getByTestId('loading')).toBeInTheDocument();
      expect(screen.getByTestId('patient-1')).toBeInTheDocument();
      expect(screen.getByTestId('patient-2')).toBeInTheDocument();
    });

    it('handles patient selection', () => {
      mockUseMedicalRecords.patients = mockPatients;
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('patient-1'));
      expect(mockUseMedicalRecords.handleSelectPatient).toHaveBeenCalledWith(mockPatients[0]);
    });

    it('handles search term changes', () => {
      render(<MedicalRecordsSystem />);
      
      fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'Jane' } });
      expect(mockUseMedicalRecords.setSearchTerm).toHaveBeenCalledWith('Jane');
    });
  });

  describe('Patient Details Modal', () => {
    it('does not render modal when showPatientModal is false', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.queryByTestId('patient-details-modal')).not.toBeInTheDocument();
    });

    it('renders modal when showPatientModal is true', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = mockMedicalRecords;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('patient-details-modal')).toBeInTheDocument();
      expect(screen.getByTestId('patient-name')).toHaveTextContent('John Doe');
    });

    it('handles modal close', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('close-modal'));
      expect(mockUseMedicalRecords.setShowPatientModal).toHaveBeenCalledWith(false);
    });

    it('handles add record button', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('add-record'));
      expect(mockUseMedicalRecords.setShowAddModal).toHaveBeenCalledWith(true);
    });

    it('handles record actions (view, edit, delete)', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = mockMedicalRecords;
      
      render(<MedicalRecordsSystem />);
      
      const recordElement = screen.getByTestId('record-rec1');
      
      fireEvent.click(recordElement.querySelector('button:nth-child(1)'));
      expect(mockUseMedicalRecords.handleViewRecord).toHaveBeenCalledWith('rec1');
      
      fireEvent.click(recordElement.querySelector('button:nth-child(2)'));
      expect(mockUseMedicalRecords.handleEditRecord).toHaveBeenCalledWith(mockMedicalRecords['1'][0]);
      
      fireEvent.click(recordElement.querySelector('button:nth-child(3)'));
      expect(mockUseMedicalRecords.handleDeleteRecord).toHaveBeenCalledWith('rec1');
    });
  });

  describe('Medical Record Form', () => {
    it('does not render form when showAddModal is false', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.queryByTestId('medical-record-form')).not.toBeInTheDocument();
    });

    it('renders form in add mode', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.isEditMode = false;
      mockUseMedicalRecords.departments = mockDepartments;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('medical-record-form')).toBeInTheDocument();
      expect(screen.getByTestId('form-mode')).toHaveTextContent('Add Record');
    });

    it('renders form in edit mode', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.isEditMode = true;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('form-mode')).toHaveTextContent('Edit Record');
    });

    it('handles form input changes', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.formData = { chiefComplaint: 'Initial complaint' };
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.change(screen.getByTestId('form-input'), { target: { value: 'Updated complaint' } });
      expect(mockUseMedicalRecords.setFormData).toHaveBeenCalledWith({
        chiefComplaint: 'Updated complaint'
      });
    });

    it('handles save record', () => {
      mockUseMedicalRecords.showAddModal = true;
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('save-record'));
      expect(mockUseMedicalRecords.handleAddRecord).toHaveBeenCalledTimes(1);
    });

    it('handles form reset', () => {
      mockUseMedicalRecords.showAddModal = true;
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('reset-form'));
      expect(mockUseMedicalRecords.resetForm).toHaveBeenCalledTimes(1);
    });

    it('handles department selection and fetches doctors', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.departments = mockDepartments;
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.change(screen.getByTestId('department-select'), { target: { value: 'Cardiology' } });
      expect(mockUseMedicalRecords.fetchDoctors).toHaveBeenCalledWith('Cardiology');
    });
  });

  describe('Medical Record View', () => {
    it('does not render view when showViewModal is false', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.queryByTestId('medical-record-view')).not.toBeInTheDocument();
    });

    it('renders view when showViewModal is true', () => {
      mockUseMedicalRecords.showViewModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = mockMedicalRecords;
      mockUseMedicalRecords.currentRecordIndex = 0;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('medical-record-view')).toBeInTheDocument();
      expect(screen.getByTestId('record-details')).toHaveTextContent('Cardiology');
    });

    it('handles view close', () => {
      mockUseMedicalRecords.showViewModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('close-view'));
      expect(mockUseMedicalRecords.setShowViewModal).toHaveBeenCalledWith(false);
    });

    it('handles record navigation', () => {
      mockUseMedicalRecords.showViewModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.currentRecordIndex = 1;
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('prev-record'));
      expect(mockUseMedicalRecords.setCurrentRecordIndex).toHaveBeenCalledWith(0);
      
      fireEvent.click(screen.getByTestId('next-record'));
      expect(mockUseMedicalRecords.setCurrentRecordIndex).toHaveBeenCalledWith(2);
    });
  });

  describe('Confirmation Dialog', () => {
    it('does not render dialog when show is false', () => {
      render(<MedicalRecordsSystem />);
      expect(screen.queryByTestId('confirmation-dialog')).not.toBeInTheDocument();
    });

    it('renders dialog when show is true', () => {
      const mockOnConfirm = vi.fn();
      mockUseMedicalRecords.confirmDialog = {
        show: true,
        message: 'Are you sure?',
        onConfirm: mockOnConfirm
      };
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();
      expect(screen.getByTestId('dialog-title')).toHaveTextContent('Confirm Action');
      expect(screen.getByTestId('dialog-message')).toHaveTextContent('Are you sure?');
    });

    it('handles confirm action', () => {
      const mockOnConfirm = vi.fn();
      mockUseMedicalRecords.confirmDialog = {
        show: true,
        message: 'Are you sure?',
        onConfirm: mockOnConfirm
      };
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('confirm-btn'));
      expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('handles cancel action', () => {
      const mockOnConfirm = vi.fn();
      mockUseMedicalRecords.confirmDialog = {
        show: true,
        message: 'Are you sure?',
        onConfirm: mockOnConfirm
      };
      
      render(<MedicalRecordsSystem />);
      
      fireEvent.click(screen.getByTestId('cancel-btn'));
      expect(mockUseMedicalRecords.setConfirmDialog).toHaveBeenCalledWith({
        show: false,
        message: '',
        onConfirm: null
      });
    });
  });

  describe('Edge Cases and Error Scenarios', () => {
    it('handles null selectedPatient gracefully', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = null;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('patient-details-modal')).toBeInTheDocument();
      expect(screen.getByTestId('patient-name')).toHaveTextContent(''); // Empty content
    });

    it('handles empty medical records gracefully', () => {
      mockUseMedicalRecords.showViewModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = {};
      mockUseMedicalRecords.currentRecordIndex = 0;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('medical-record-view')).toBeInTheDocument();
      expect(screen.getByTestId('record-details')).toBeEmptyDOMElement();
    });

    it('handles undefined form data gracefully', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.formData = undefined;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('form-input')).toHaveValue('');
    });

    it('handles large patient count', () => {
      const largePatientList = Array.from({ length: 1000 }, (_, i) => ({
        patientId: `${i + 1}`,
        firstName: `Patient${i + 1}`,
        lastName: 'Test',
        dateOfBirth: '1990-01-01',
        gender: 'Male'
      }));
      
      mockUseMedicalRecords.patients = largePatientList;
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByText('Total Patients: 1000')).toBeInTheDocument();
    });

    it('handles loading state correctly', () => {
      mockUseMedicalRecords.loading = true;
      mockUseMedicalRecords.patients = [];
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('loading')).toBeInTheDocument();
    });

    it('handles empty departments array', () => {
      mockUseMedicalRecords.showAddModal = true;
      mockUseMedicalRecords.departments = [];
      
      render(<MedicalRecordsSystem />);
      
      const select = screen.getByTestId('department-select');
      expect(select.children).toHaveLength(0);
    });

    it('handles missing medical records for patient', () => {
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = { '2': [] }; // Different patient ID
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.queryByTestId('record-rec1')).not.toBeInTheDocument();
    });

    it('handles out of bounds record index', () => {
      mockUseMedicalRecords.showViewModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = mockMedicalRecords;
      mockUseMedicalRecords.currentRecordIndex = 999; // Out of bounds
      
      render(<MedicalRecordsSystem />);
      
      expect(screen.getByTestId('record-details')).toBeEmptyDOMElement();
    });
  });

  describe('Integration Tests', () => {
    it('handles complete workflow: search -> select -> view -> edit', async () => {
      // Initial state
      mockUseMedicalRecords.patients = mockPatients;
      const { rerender } = render(<MedicalRecordsSystem />);
      
      // Search for patient
      fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'John' } });
      expect(mockUseMedicalRecords.setSearchTerm).toHaveBeenCalledWith('John');
      
      // Select patient
      fireEvent.click(screen.getByTestId('patient-1'));
      expect(mockUseMedicalRecords.handleSelectPatient).toHaveBeenCalledWith(mockPatients[0]);
      
      // Update state to show patient modal
      mockUseMedicalRecords.showPatientModal = true;
      mockUseMedicalRecords.selectedPatient = mockPatients[0];
      mockUseMedicalRecords.medicalRecords = mockMedicalRecords;
      rerender(<MedicalRecordsSystem />);
      
      // View record
      const recordElement = screen.getByTestId('record-rec1');
      fireEvent.click(recordElement.querySelector('button:nth-child(1)'));
      expect(mockUseMedicalRecords.handleViewRecord).toHaveBeenCalledWith('rec1');
      
      // Edit record
      fireEvent.click(recordElement.querySelector('button:nth-child(2)'));
      expect(mockUseMedicalRecords.handleEditRecord).toHaveBeenCalledWith(mockMedicalRecords['1'][0]);
    });

    it('handles toast notifications throughout workflow', () => {
      // Success toast
      mockUseToast.toast = { show: true, message: 'Record saved successfully', type: 'success' };
      const { rerender } = render(<MedicalRecordsSystem />);
      
      expect(screen.getByText('Record saved successfully')).toBeInTheDocument();
      expect(screen.getByTestId('toast')).toHaveAttribute('data-type', 'success');
      
      // Error toast
      mockUseToast.toast = { show: true, message: 'Failed to save record', type: 'error' };
      rerender(<MedicalRecordsSystem />);
      
      expect(screen.getByText('Failed to save record')).toBeInTheDocument();
      expect(screen.getByTestId('toast')).toHaveAttribute('data-type', 'error');
    });
  });
});
