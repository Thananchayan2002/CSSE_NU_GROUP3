// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 10000;

// API Endpoints
export const API_ENDPOINTS = {
  // User Authentication
  LOGIN: `${API_BASE_URL}/api/user/login`,
  REGISTER: `${API_BASE_URL}/api/user/register`,
  
  // User Management
  USERS: `${API_BASE_URL}/api/user`,
  USER_PROFILE: (id) => `${API_BASE_URL}/api/user/${id}`,
  
  // Hospital Management (for future use)
  DEPARTMENTS: `${API_BASE_URL}/api/departments`,
  APPOINTMENTS: `${API_BASE_URL}/api/appointments`,
  PATIENTS: `${API_BASE_URL}/api/patients`,
  DOCTORS: `${API_BASE_URL}/api/doctors`,
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: API_TIMEOUT,
  HEADERS: {
    'Content-Type': 'application/json',
  },
};

// Helper function for API calls
export const apiCall = async (url, options = {}) => {
  const config = {
    headers: API_CONFIG.HEADERS,
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

export default API_CONFIG;