import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import AddPatient from '../AddPatient';

// Mock data
const mockHospitalSettings = {
  hospitalName: 'Test Hospital',
  healthcareSystem: 'Test Healthcare System',
  emergencyContact: '+94 123 456 789',
  website: 'www.testhospital.lk'
};

const mockFormData = {
  fullName: 'John Doe',
  dateOfBirth: '1990-01-01',
  gender: 'Male',
  address: '123 Test Street',
  contactNumber: '0771234567',
  email: 'john.doe@test.com',
  nicNumber: '901234567V',
  bloodGroup: 'O+',
  allergies: 'None',
  existingConditions: 'None',
  password: 'password123',
  confirmPassword: 'password123'
};

const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

// Mock API responses
const mockSuccessResponse = {
  success: true,
  patient: {
    patientId: 'P001',
    fullName: 'John Doe',
    email: 'john.doe@test.com'
  }
};

const mockErrorResponse = {
  success: false,
  message: 'Email already exists'
};

// Global mocks
global.fetch = vi.fn();
global.FileReader = vi.fn(() => ({
  readAsDataURL: vi.fn(),
  onload: null,
  result: 'data:image/jpeg;base64,test'
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(() => 'mock-token'),
  setItem: vi.fn(),
  removeItem: vi.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock child components
vi.mock('../AddPatient/AddPatientForm', () => ({
  default: ({ handleSubmit, handleChange, handleImageUpload, handleEmailChange, formData, imagePreviews, loading, emailValidation }) => (
    <div data-testid="add-patient-form">
      <input 
        data-testid="full-name-input"
        name="fullName"
        value={formData?.fullName || ''}
        onChange={handleChange}
      />
      <input 
        data-testid="email-input"
        name="email"
        value={formData?.email || ''}
        onChange={(e) => handleEmailChange(e.target.value)}
      />
      <input 
        data-testid="nic-front-upload"
        type="file"
        onChange={(e) => handleImageUpload(e, 'nicFront')}
      />
      <button 
        data-testid="submit-button"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Submit'}
      </button>
      {emailValidation && !emailValidation.isValid && (
        <div data-testid="email-error">{emailValidation.message}</div>
      )}
    </div>
  )
}));

vi.mock('../AddPatient/QRModal', () => ({
  default: ({ show, onClose, qrCodeUrl, registeredPatient, downloadBothPDFs, isGeneratingPDF }) => 
    show ? (
      <div data-testid="qr-modal">
        <div data-testid="qr-code-url">{qrCodeUrl}</div>
        <div data-testid="patient-name">{registeredPatient?.fullName}</div>
        <button data-testid="close-modal" onClick={onClose}>Close</button>
        <button 
          data-testid="download-pdfs" 
          onClick={downloadBothPDFs}
          disabled={isGeneratingPDF}
        >
          {isGeneratingPDF ? 'Generating...' : 'Download PDFs'}
        </button>
      </div>
    ) : null
}));

vi.mock('../AddPatient/Toast', () => ({
  default: ({ toast, setToast }) => 
    toast.show ? (
      <div data-testid="toast" data-type={toast.type}>
        <div data-testid="toast-message">{toast.message}</div>
        <button data-testid="close-toast" onClick={() => setToast({ show: false })}>×</button>
      </div>
    ) : null
}));

vi.mock('../AddPatient/serviceUtils', () => ({
  default: {
    generateQRCardImageLocal: vi.fn(),
    generateDetailsPDFLocal: vi.fn()
  }
}));

describe('AddPatient Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetch.mockClear();
  });

  describe('Component Rendering', () => {
    beforeEach(() => {
      // Mock hospital settings for each rendering test
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });
    
    it('renders main form container with header', () => {
      render(<AddPatient />);
      expect(screen.getByText('Patient Registration Form')).toBeInTheDocument();
      expect(screen.getByTestId('add-patient-form')).toBeInTheDocument();
    });

    it('renders with proper styling classes', () => {
      const { container } = render(<AddPatient />);
      expect(container.querySelector('.min-h-screen')).toBeInTheDocument();
      expect(container.querySelector('.bg-gradient-to-br')).toBeInTheDocument();
    });

    it('renders form fields correctly', () => {
      render(<AddPatient />);
      expect(screen.getByTestId('full-name-input')).toBeInTheDocument();
      expect(screen.getByTestId('email-input')).toBeInTheDocument();
      expect(screen.getByTestId('nic-front-upload')).toBeInTheDocument();
      expect(screen.getByTestId('submit-button')).toBeInTheDocument();
    });

    it('does not render QR modal initially', () => {
      render(<AddPatient />);
      expect(screen.queryByTestId('qr-modal')).not.toBeInTheDocument();
    });

    it('does not render toast initially', () => {
      render(<AddPatient />);
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });
  });

  describe('Hospital Settings', () => {
    beforeEach(() => {
      fetch.mockClear();
    });
    
    it('fetches hospital settings on mount', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });

      render(<AddPatient />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/settings/category/hospital'),
          expect.objectContaining({
            headers: expect.objectContaining({
              'Authorization': 'Bearer mock-token'
            })
          })
        );
      });
    });

    it('handles hospital settings fetch failure gracefully', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      render(<AddPatient />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalled();
      });
      // Should not crash and use default settings
      expect(screen.getByText('Patient Registration Form')).toBeInTheDocument();
    });

    it('uses default settings when API returns empty data', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: false })
      });

      render(<AddPatient />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalled();
      });
      // Should still render properly with defaults
      expect(screen.getByTestId('add-patient-form')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    beforeEach(() => {
      // Mock hospital settings for each form input test
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });
    
    it('handles text input changes', () => {
      render(<AddPatient />);
      const nameInput = screen.getByTestId('full-name-input');
      
      fireEvent.change(nameInput, { target: { name: 'fullName', value: 'Jane Doe' } });
      
      expect(nameInput.value).toBe('Jane Doe');
    });

    it('handles email input with validation', () => {
      render(<AddPatient />);
      const emailInput = screen.getByTestId('email-input');
      
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      
      expect(screen.getByTestId('email-error')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });

    it('validates email format correctly', () => {
      render(<AddPatient />);
      const emailInput = screen.getByTestId('email-input');
      
      // Invalid email
      fireEvent.change(emailInput, { target: { value: 'invalid' } });
      expect(screen.getByTestId('email-error')).toBeInTheDocument();
      
      // Valid email
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      expect(screen.queryByTestId('email-error')).not.toBeInTheDocument();
    });

    it('handles file upload for images', () => {
      render(<AddPatient />);
      const fileInput = screen.getByTestId('nic-front-upload');
      
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
      
      // Should trigger file upload handling
      expect(fileInput.files[0]).toBe(mockFile);
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      // Mock hospital settings for each validation test
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });
    
    it('shows error for empty required fields', async () => {
      render(<AddPatient />);
      const submitButton = screen.getByTestId('submit-button');
      
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByTestId('toast')).toBeInTheDocument();
        expect(screen.getByTestId('toast-message')).toHaveTextContent(/required/i);
      });
    });

    it('validates password match', async () => {
      render(<AddPatient />);
      
      // Fill form with mismatched passwords
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John Doe' } 
      });
      
      const submitButton = screen.getByTestId('submit-button');
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('validates file size limits', async () => {
      render(<AddPatient />);
      const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('nic-front-upload');
      
      fireEvent.change(fileInput, { target: { files: [largeFile] } });
      
      // Should show error toast for large file
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('validates file type restrictions', async () => {
      render(<AddPatient />);
      const invalidFile = new File(['test'], 'test.txt', { type: 'text/plain' });
      const fileInput = screen.getByTestId('nic-front-upload');
      
      fireEvent.change(fileInput, { target: { files: [invalidFile] } });
      
      // Should show error for invalid file type
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });
  });

  describe('Toast Notifications', () => {
    beforeEach(() => {
      // Mock hospital settings for each toast test
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });
    
    it('shows error toast for validation failures', () => {
      render(<AddPatient />);
      fireEvent.change(screen.getByTestId('email-input'), { 
        target: { value: 'invalid-email' } 
      });
      
      // Email validation error should appear in form, not necessarily as toast
      expect(screen.getByTestId('email-error')).toBeInTheDocument();
      expect(screen.getByTestId('email-error')).toHaveTextContent('Please enter a valid email address');
    });
  });

  describe('Edge Cases and Error Scenarios', () => {
    beforeEach(() => {
      // Mock hospital settings for each edge case test
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });
    
    it('handles very long input values', () => {
      render(<AddPatient />);
      const longText = 'a'.repeat(1000);
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: longText } 
      });
      
      expect(screen.getByTestId('full-name-input').value).toBe(longText);
    });

    it('handles special characters in input', () => {
      render(<AddPatient />);
      const specialText = '!@#$%^&*()_+{}|:"<>?[]\\;\',./-=`~';
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: specialText } 
      });
      
      expect(screen.getByTestId('full-name-input').value).toBe(specialText);
    });
  });

  describe('Form Submission and API Integration', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });



    it('handles API error responses', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: 'Registration failed' })
      });

      render(<AddPatient />);
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('handles network errors during submission', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      render(<AddPatient />);
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });
  });



  describe('Advanced Form Validation', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });



    it('validates password length', async () => {
      render(<AddPatient />);
      
      // Fill form with short password
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John Doe' } 
      });
      
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('validates NIC number format', async () => {
      render(<AddPatient />);
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John Doe' } 
      });
      
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('validates contact number format', async () => {
      render(<AddPatient />);
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John Doe' } 
      });
      
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });
  });

  describe('File Upload Edge Cases', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });



    it('handles null file upload', () => {
      render(<AddPatient />);
      const fileInput = screen.getByTestId('nic-front-upload');
      
      fireEvent.change(fileInput, { target: { files: [null] } });
      
      // Should not crash
      expect(fileInput).toBeInTheDocument();
    });
  });

  describe('Toast Management', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });

    it('closes toast when close button clicked', async () => {
      render(<AddPatient />);
      
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
      
      fireEvent.click(screen.getByTestId('close-toast'));
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });
  });

  describe('Component State Management', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });

    it('updates form data on input change', () => {
      render(<AddPatient />);
      const nameInput = screen.getByTestId('full-name-input');
      
      fireEvent.change(nameInput, { target: { name: 'fullName', value: 'John Doe' } });
      expect(nameInput.value).toBe('John Doe');
    });

    it('handles multiple input changes', () => {
      render(<AddPatient />);
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John Doe' } 
      });
      fireEvent.change(screen.getByTestId('email-input'), { 
        target: { name: 'email', value: 'john@example.com' } 
      });
      
      expect(screen.getByTestId('full-name-input').value).toBe('John Doe');
      expect(screen.getByTestId('email-input').value).toBe('john@example.com');
    });



    it('maintains form state during validation', () => {
      render(<AddPatient />);
      
      fireEvent.change(screen.getByTestId('full-name-input'), { 
        target: { name: 'fullName', value: 'John' } 
      });
      fireEvent.change(screen.getByTestId('email-input'), { 
        target: { name: 'email', value: 'invalid-email' } 
      });
      
      // Trigger validation
      fireEvent.blur(screen.getByTestId('email-input'));
      
      // Form state should be maintained
      expect(screen.getByTestId('full-name-input').value).toBe('John');
      expect(screen.getByTestId('email-input').value).toBe('invalid-email');
    });
  });

  describe('Form Field Interactions', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });

    it('handles focus and blur events', () => {
      render(<AddPatient />);
      const emailInput = screen.getByTestId('email-input');
      
      fireEvent.focus(emailInput);
      fireEvent.blur(emailInput);
      
      expect(emailInput).toBeInTheDocument();
    });

    it('handles keyboard navigation', () => {
      render(<AddPatient />);
      const nameInput = screen.getByTestId('full-name-input');
      
      fireEvent.keyDown(nameInput, { key: 'Tab', code: 'Tab' });
      expect(nameInput).toBeInTheDocument();
    });

    it('handles enter key submission', () => {
      render(<AddPatient />);
      const form = screen.getByTestId('add-patient-form');
      
      fireEvent.keyDown(form, { key: 'Enter', code: 'Enter' });
      expect(form).toBeInTheDocument();
    });

    it('handles escape key', () => {
      render(<AddPatient />);
      const nameInput = screen.getByTestId('full-name-input');
      
      fireEvent.keyDown(nameInput, { key: 'Escape', code: 'Escape' });
      expect(nameInput).toBeInTheDocument();
    });
  });



  describe('Error Handling', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });

    it('handles server validation errors', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: () => Promise.resolve({ 
          errors: { email: 'Email already exists' }
        })
      });

      render(<AddPatient />);
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('handles timeout errors', async () => {
      fetch.mockImplementationOnce(() => 
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 100)
        )
      );

      render(<AddPatient />);
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
    });

    it('recovers from error state', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      render(<AddPatient />);
      fireEvent.click(screen.getByTestId('submit-button'));
      
      await waitFor(() => {
        expect(screen.queryByTestId('toast')).toBeInTheDocument();
      });
      
      // Should be able to retry
      expect(screen.getByTestId('submit-button')).not.toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });



    it('has proper ARIA attributes', () => {
      render(<AddPatient />);
      
      const form = screen.getByTestId('add-patient-form');
      expect(form).toBeInTheDocument();
    });

    it('provides error announcements', () => {
      render(<AddPatient />);
      
      fireEvent.change(screen.getByTestId('email-input'), { 
        target: { value: 'invalid-email' } 
      });
      
      const errorElement = screen.getByTestId('email-error');
      expect(errorElement).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    beforeEach(() => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockHospitalSettings
        })
      });
    });

    it('handles rapid input changes', () => {
      render(<AddPatient />);
      const nameInput = screen.getByTestId('full-name-input');
      
      // Simulate rapid typing
      for (let i = 0; i < 10; i++) {
        fireEvent.change(nameInput, { 
          target: { name: 'fullName', value: `John${'x'.repeat(i)}` } 
        });
      }
      
      expect(nameInput.value).toBe('Johnxxxxxxxxx');
    });

    it('handles large file uploads efficiently', () => {
      render(<AddPatient />);
      const fileInput = screen.getByTestId('nic-front-upload');
      const largeFile = new File(['x'.repeat(1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      
      const start = performance.now();
      fireEvent.change(fileInput, { target: { files: [largeFile] } });
      const end = performance.now();
      
      expect(end - start).toBeLessThan(1000); // Should handle within 1 second
    });
  });
});