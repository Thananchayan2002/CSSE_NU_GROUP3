// Error Handler Class
class ErrorHandler {
  getErrorMessage(status, errorData, formData) {
    const errorMap = {
      400: () => this.handleBadRequest(errorData, formData),
      409: () => 'A patient with this information already exists in the system.',
      413: () => 'One or more uploaded files are too large. Please use images smaller than 5MB.',
      403: () => 'You do not have permission to register patients. Please contact your administrator.',
      default: () => errorData.message || 'Failed to register patient'
    };

    return (errorMap[status] || errorMap.default)();
  }

  handleBadRequest(errorData, formData) {
    const message = errorData.message || '';
    
    const errorCases = [
      {
        condition: () => message.includes('User with this email already exists'),
        message: `Email "${formData.email}" is already registered in the Users table.`
      },
      {
        condition: () => message.includes('Patient with this email already exists'),
        message: `Email "${formData.email}" is already registered as a patient.`
      },
      {
        condition: () => message.toLowerCase().includes('email') && message.includes('already'),
        message: `Email "${formData.email}" is already in use.`
      },
      {
        condition: () => message.includes('NIC'),
        message: `NIC number "${formData.nicNumber}" is already registered.`
      },
      {
        condition: () => message.includes('required'),
        message: 'Please fill in all required fields and upload all required images.'
      },
      {
        condition: () => message.includes('duplicate') || message.includes('Duplicate'),
        message: 'Duplicate information detected. Please check your email and NIC number.'
      }
    ];

    const matchedCase = errorCases.find(caseItem => caseItem.condition());
    return matchedCase ? matchedCase.message : message;
  }
}

import { API_CONFIG } from '../../../config/api';

// Form Data Preparer Class
class FormDataPreparer {
  static FILE_FIELDS = ['nicFrontImage', 'nicBackImage', 'profileImage'];
  static EXCLUDED_FIELDS = ['confirmPassword', ...this.FILE_FIELDS];

  prepare(formData) {
    const formDataToSend = new FormData();
    
    // Add text fields
    Object.keys(formData).forEach(key => {
      if (!this.shouldExcludeField(key)) {
        formDataToSend.append(key, formData[key]);
      }
    });

    // Add role and files
    formDataToSend.append('role', 'patient');
    this.appendFiles(formData, formDataToSend);
    
    return formDataToSend;
  }

  shouldExcludeField(fieldName) {
    return FormDataPreparer.EXCLUDED_FIELDS.includes(fieldName);
  }

  appendFiles(formData, formDataToSend) {
    FormDataPreparer.FILE_FIELDS.forEach(field => {
      if (formData[field]) {
        formDataToSend.append(field, formData[field]);
      }
    });
  }
}

// Form Resetter Class
class FormResetter {
  static DEFAULT_FORM_DATA = {
    fullName: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    contactNumber: '',
    email: '',
    nicNumber: '',
    nicFrontImage: null,
    nicBackImage: null,
    bloodGroup: '',
    allergies: '',
    existingConditions: '',
    profileImage: null,
    password: '',
    confirmPassword: ''
  };

  static DEFAULT_IMAGE_PREVIEWS = {
    nicFront: null,
    nicBack: null,
    profile: null
  };

  reset(formSetters) {
    const { setFormData, setImagePreviews } = formSetters;
    
    setFormData({ ...FormResetter.DEFAULT_FORM_DATA });
    setImagePreviews({ ...FormResetter.DEFAULT_IMAGE_PREVIEWS });
    this.resetFileInputs();
  }

  resetFileInputs() {
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => input.value = '');
  }
}


// Registration Result Handler Class
class RegistrationResultHandler {
  constructor(callbacks) {
    this.callbacks = callbacks;
  }

  async handleSuccess(result, originalFormData) {
    const { generateQRCode, setQrCodeUrl, setRegisteredPatient, setShowQRModal, showToast } = this.callbacks;
    
    const patientWithOriginalData = { ...result.data, originalFormData };

    try {
      const qrUrl = await generateQRCode(
        originalFormData.email, 
        originalFormData.nicNumber, 
        result.data
      );
      setQrCodeUrl(qrUrl);
      setRegisteredPatient(patientWithOriginalData);
      setShowQRModal(true);
      showToast('success', 'Patient registered successfully with QR code!');
    } catch (qrError) {
      setRegisteredPatient(patientWithOriginalData);
      showToast('success', 'Patient registered successfully! (QR code generation failed)');
    }
  }

  handleError(error, showToast) {
    console.error('Error registering patient:', error);
    
    if (error.message) {
      showToast('error', error.message);
    } else {
      showToast('error', 'Network error. Please try again.');
    }
  }
}




// Main Submit Handler
export function createSubmitHandler(dependencies) {
  const errorHandler = new ErrorHandler();
  const formResetter = new FormResetter();
  const resultHandler = new RegistrationResultHandler(dependencies);

  return async function handleSubmit(e) {
    e.preventDefault();

    const { validateForm, setLoading, getFormData } = dependencies;

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const formData = getFormData();
      
      const registrationService = {
        async register() {
          const formDataToSend = new FormDataPreparer().prepare(formData);
          
          const response = await fetch(`${API_CONFIG.BASE_URL}/api/patients/register`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formDataToSend
          });

          const data = await response.json();
          
          return {
            success: response.ok && data.success,
            data: data.patient || data.data,
            status: response.status,
            errorData: data
          };
        }
      };

      const result = await registrationService.register();

      if (result.success) {
        await resultHandler.handleSuccess(result, { ...formData });
        formResetter.reset(dependencies);
      } else {
        const errorMessage = errorHandler.getErrorMessage(
          result.status, 
          result.errorData, 
          formData
        );
        dependencies.showToast('error', errorMessage);
      }

    } catch (error) {
      resultHandler.handleError(error, dependencies.showToast);
    } finally {
      setLoading(false);
    }
  };
}

export default createSubmitHandler;