// Patient service for healthcare mobile app
import Config from '../config/environment';

const API_BASE_URL = Config.API_BASE_URL;
const PLACEHOLDER_IMAGE = Config.PLACEHOLDER_IMAGE;



export const patientService = {
  // Test backend connection
  testConnection: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/test`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Connection test failed');
      }

      return data;
    } catch (error) {
      console.warn('Connection test error:', error);
      throw error;
    }
  },

  // Get patient by QR code data
  getPatientByQRCode: async (qrData) => {
    try {
      console.log('Scanning QR Code:', qrData);
      
      const response = await fetch(`${API_BASE_URL}/patients/scan-qr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ qrData }),
      });

      const data = await response.json();
      console.log('QR Scan Response:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patient by QR code');
      }

      return data;
    } catch (error) {
      console.warn('Error fetching patient by QR code:', error);
      throw error;
    }
  },

  // Get patient details with medical records and appointments by email (efficient)
  getPatientByEmail: async (email) => {
    try {
      console.log('Fetching patient by email:', email);
      const response = await fetch(`${API_BASE_URL}/patients/email/${encodeURIComponent(email)}`);
      
      const data = await response.json();
      console.log('Email API Response:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patient by email');
      }

      return data;
    } catch (error) {
      console.warn('Error fetching patient by email:', error);
      
      // Only handle network errors, let other errors propagate
      if (error.message?.includes('Network request failed') || error.message?.includes('fetch')) {
        console.log('Network error detected - backend might be down');
        throw new Error('Unable to connect to hospital database. Please check your internet connection and ensure the backend server is running.');
      }
      
      throw error;
    }
  },

  // Get patient details with medical records and appointments (legacy method)
  getPatientDetails: async (patientId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/${patientId}/details`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patient details');
      }

      return data;
    } catch (error) {
      console.warn('Error fetching patient details:', error);
      throw error;
    }
  },

  // Get patient by patient ID
  getPatientByPatientId: async (patientId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/${patientId}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patient');
      }

      return data;
    } catch (error) {
      console.warn('Error fetching patient by patient ID:', error);
      throw error;
    }
  }
,

  getPatientByEmailStandalone: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/standalone/${email}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch patient');
      }

      return data;
    } catch (error) {
      console.warn('Error fetching patient by patient Email:', error);
      throw error;
    }
  },

  // Clear scan data (no-op placeholder for now)
  clearScanData: async () => {
    // Some older screens expect this to exist; keep as placeholder for client-side storage clears
    try {
      return { success: true };
    } catch (error) {
      console.warn('clearScanData failed (noop):', error);
      return { success: false };
    }
  }
};