// Environment configuration utility for React Native/Expo
// This helps manage different API endpoints for different environments

export const Config = {
  // API Configuration
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.43.141:5001/api',
  API_TEST_URL: process.env.EXPO_PUBLIC_API_TEST_URL || 'http://192.168.43.141:5001/test',
  
  // Asset URLs
  PLACEHOLDER_IMAGE: process.env.EXPO_PUBLIC_PLACEHOLDER_IMAGE || 'https://via.placeholder.com/150',
  
  // Environment detection
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  
  // Device-specific URLs (for development)
  getDeviceSpecificURL: () => {
    // Return appropriate URL based on platform
    if (process.env.EXPO_PUBLIC_API_BASE_URL) {
      return process.env.EXPO_PUBLIC_API_BASE_URL;
    }
    
    // Fallback based on common patterns
    // Android Emulator: 10.0.2.2
    // iOS Simulator: localhost
    // Physical device: actual IP
    return 'http://192.168.43.141:5001/api';
  }
};

export default Config;