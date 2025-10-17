import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import serviceUtilsLocal from './AddPatient/serviceUtils';
import { API_CONFIG } from '../../config/api';
import createSubmitHandler from './AddPatient/submitHandler';
import QRModal from './AddPatient/QRModal';
import Toast from './AddPatient/Toast';
import { useToast } from './AddPatient/toastUtils';
import AddPatientForm from './AddPatient/AddPatientForm';

// Add custom CSS animations
const styles = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }
  .modal-backdrop {
    backdrop-filter: blur(4px);
  }
  .gradient-bg {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
  .hover-lift {
    transition: all 0.3s ease;
  }
  .hover-lift:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}

// ============================================================================
// CUSTOM HOOKS EXTRACTED
// ============================================================================

/**
 * Hook for managing hospital settings
 */
const useHospitalSettings = () => {
  const [hospitalSettings, setHospitalSettings] = useState({
    hospitalName: 'City General Hospital',
    healthcareSystem: 'Healthcare System',
    emergencyContact: '+94 XXX XXX XXXX',
    website: 'www.healthcaresystem.lk'
  });

  const fetchHospitalSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching hospital settings with token:', token ? 'Token present' : 'No token');
      
  const response = await fetch(`${API_CONFIG.BASE_URL}/api/settings/category/hospital`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Hospital settings response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Hospital settings response:', result);
        
        if (result.success && result.data) {
          if (typeof result.data === 'object' && result.data.hospitalName) {
            console.log('Using new format hospital settings');
            setHospitalSettings({
              hospitalName: result.data.hospitalName || 'City General Hospital',
              healthcareSystem: result.data.address || 'Healthcare System',
              emergencyContact: result.data.phoneNumber || '+94 XXX XXX XXXX',
              website: result.data.website || 'www.healthcaresystem.lk'
            });
          } else {
            console.log('Using individual settings format');
            const settingsObj = {};
            Object.keys(result.data).forEach(key => {
              settingsObj[key] = result.data[key].value;
            });
            setHospitalSettings({
              hospitalName: settingsObj.hospitalName || 'City General Hospital',
              healthcareSystem: settingsObj.address || settingsObj.healthcareSystem || 'Healthcare System',
              emergencyContact: settingsObj.phoneNumber || settingsObj.emergencyContact || '+94 XXX XXX XXXX',
              website: settingsObj.website || 'www.healthcaresystem.lk'
            });
          }
        } else {
          console.log('No hospital settings found, using defaults');
        }
      } else {
        const errorText = await response.text();
        console.warn('Failed to fetch hospital settings:', response.status, errorText);
      }
    } catch (error) {
      console.error('Failed to fetch hospital settings:', error);
    }
  };

  return {
    hospitalSettings,
    fetchHospitalSettings
  };
};

/**
 * Hook for managing patient form state and validation
 */
const usePatientForm = () => {
  const [formData, setFormData] = useState({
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
  });

  const [imagePreviews, setImagePreviews] = useState({
    nicFront: null,
    nicBack: null,
    profile: null
  });

  const [emailValidation, setEmailValidation] = useState({ isValid: true, message: '' });

  // Email validation function
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      return { isValid: false, message: 'Email is required' };
    }
    if (!emailRegex.test(email)) {
      return { isValid: false, message: 'Please enter a valid email address' };
    }
    return { isValid: true, message: '' };
  };

  const handleEmailChange = (email) => {
    setFormData(prev => ({ ...prev, email }));
    const validation = validateEmail(email);
    setEmailValidation(validation);
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (file, imageType, showToast) => {
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image size should be less than 5MB');
      return false;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file');
      return false;
    }

    // Update form data
    const fieldName = imageType === 'nicFront' ? 'nicFrontImage' : 
                     imageType === 'nicBack' ? 'nicBackImage' : 'profileImage';
    
    setFormData(prev => ({ ...prev, [fieldName]: file }));

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreviews(prev => ({
        ...prev,
        [imageType]: e.target.result
      }));
    };
    reader.readAsDataURL(file);

    return true;
  };

  const validateForm = (showToast) => {
    // Validate email before submitting
    const emailValidationResult = validateEmail(formData.email);
    if (!emailValidationResult.isValid) {
      setEmailValidation(emailValidationResult);
      showToast('error', emailValidationResult.message);
      return false;
    }

    // Check required fields
    const requiredFields = [
      'fullName', 'dateOfBirth', 'gender', 'address', 'contactNumber', 
      'email', 'nicNumber', 'bloodGroup', 'password', 'confirmPassword'
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        showToast('error', `${field.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`);
        return false;
      }
    }

    // Check required images
    if (!formData.nicFrontImage) {
      showToast('error', 'NIC front image is required');
      return false;
    }
    if (!formData.nicBackImage) {
      showToast('error', 'NIC back image is required');
      return false;
    }
    if (!formData.profileImage) {
      showToast('error', 'Profile image is required');
      return false;
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      showToast('error', 'Passwords do not match');
      return false;
    }

    // Validate password strength
    if (formData.password.length < 6) {
      showToast('error', 'Password must be at least 6 characters long');
      return false;
    }

    // Validate NIC number format (basic validation)
    if (formData.nicNumber.length < 9) {
      showToast('error', 'Please enter a valid NIC number');
      return false;
    }

    // Validate contact number
    if (formData.contactNumber.length < 10) {
      showToast('error', 'Please enter a valid contact number');
      return false;
    }

    return true;
  };

  return {
    formData,
    imagePreviews,
    emailValidation,
    handleEmailChange,
    handleChange,
    handleImageUpload,
    validateForm,
    setFormData,
    setImagePreviews
  };
};

/**
 * Hook for managing QR Code operations
 */
const useQRCode = () => {
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [registeredPatient, setRegisteredPatient] = useState(null);

  const generateQRCode = async (email, nicNumber, patientData) => {
    try {
      const qrText = `Email: ${email}\nNIC: ${nicNumber}\nPatient ID: ${patientData.patientId}\nName: ${patientData.fullName}`;
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrText)}`;
      
      const response = await fetch(qrCodeUrl);
      if (!response.ok) {
        throw new Error('QR Code generation failed');
      }
      
      return qrCodeUrl;
    } catch (error) {
      console.error('QR Code generation error:', error);
      throw new Error('Failed to generate QR code');
    }
  };

  return {
    showQRModal,
    setShowQRModal,
    qrCodeUrl,
    setQrCodeUrl,
    registeredPatient,
    setRegisteredPatient,
    generateQRCode
  };
};

/**
 * Hook for managing PDF operations
 */
const usePDFOperations = (hospitalSettings, showToast) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const generateQRCardImage = async (qrCodeUrl, patientData) => {
    setIsGeneratingPDF(true);
    try {
      await serviceUtilsLocal.generateQRCardImageLocal(qrCodeUrl, patientData, hospitalSettings);
    } catch (err) {
      console.error('generateQRCardImage wrapper error', err);
      showToast('error', 'Failed to generate ID card');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const generateDetailsPDF = (patientData, originalFormData) => {
    setIsGeneratingPDF(true);
    try {
      serviceUtilsLocal.generateDetailsPDFLocal(patientData, originalFormData, hospitalSettings);
    } catch (err) {
      console.error('generateDetailsPDF wrapper error', err);
      showToast('error', 'Failed to generate details PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const downloadBothPDFs = async (qrCodeUrl, registeredPatient) => {
    if (!registeredPatient || !qrCodeUrl) return;
    
    await generateQRCardImage(qrCodeUrl, registeredPatient);
    setTimeout(() => {
      generateDetailsPDF(registeredPatient, registeredPatient.originalFormData);
    }, 1000);
  };

  return {
    isGeneratingPDF,
    generateQRCardImage,
    generateDetailsPDF,
    downloadBothPDFs
  };
};





// MAIN COMPONENT
const AddPatient = () => {
  // Toast state moved to local hook
  const [toast, showToast, setToast] = useToast();
  
  // Use extracted hooks
  const { hospitalSettings, fetchHospitalSettings } = useHospitalSettings();
  const {
    formData,
    imagePreviews,
    emailValidation,
    handleEmailChange,
    handleChange,
    handleImageUpload,
    validateForm,
    setFormData,
    setImagePreviews
  } = usePatientForm();
  
  const {
    showQRModal,
    setShowQRModal,
    qrCodeUrl,
    setQrCodeUrl,
    registeredPatient,
    setRegisteredPatient,
    generateQRCode
  } = useQRCode();
  
  const {
    isGeneratingPDF,
    downloadBothPDFs
  } = usePDFOperations(hospitalSettings, showToast);

  const [loading, setLoading] = useState(false);

  // Fetch settings on component mount
  useEffect(() => {
    fetchHospitalSettings();
  }, []);

  const handleSubmit = createSubmitHandler({
    getFormData: () => formData,
    validateForm: () => validateForm(showToast),
    setLoading,
    setFormData,
    setImagePreviews,
    generateQRCode,
    setQrCodeUrl,
    setRegisteredPatient,
    setShowQRModal,
    showToast
  });

  // Wrapper functions for form events
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    handleChange(name, value);
  };

  const handleFormImageUpload = (e, imageType) => {
    const file = e.target.files[0];
    handleImageUpload(file, imageType, showToast);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Form Container */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover-lift">
          <div className="gradient-bg py-6 px-8">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Patient Registration Form
            </h2>
          </div>

          <AddPatientForm
            formData={formData}
            imagePreviews={imagePreviews}
            loading={loading}
            emailValidation={emailValidation}
            handleChange={handleFormChange}
            handleImageUpload={handleFormImageUpload}
            handleEmailChange={handleEmailChange}
            handleSubmit={handleSubmit}
          />
        </div>

        {/* QR Code Modal */}
        <QRModal
          show={showQRModal}
          onClose={() => setShowQRModal(false)}
          qrCodeUrl={qrCodeUrl}
          registeredPatient={registeredPatient}
          isGeneratingPDF={isGeneratingPDF}
          downloadBothPDFs={() => downloadBothPDFs(qrCodeUrl, registeredPatient)}
        />
      </div>

      {/* Toast Notification Modal */}
      <Toast toast={toast} setToast={setToast} />
    </div>
  );
};

export default AddPatient;