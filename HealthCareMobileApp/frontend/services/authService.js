// frontend/services/authService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from '../config/environment';

const API_BASE_URL = Config.API_BASE_URL;

class AuthService {
  constructor() {
    this.currentUser = null;
    this.token = null;
    this._listeners = [];
  }

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const err = new Error(data.message || 'Login failed');
        // Attach HTTP status for better UI handling
        err.status = response.status;
        err.response = data;
        throw err;
      }

  // Store token and user data
      this.token = data.token;
      this.currentUser = data.user;
      
      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));

      // notify listeners
      try {
        this._listeners.forEach(cb => {
          try { cb(this.currentUser); } catch (e) { /* ignore listener errors */ }
        });
      } catch(e) {}

      return { user: data.user };
    } catch (error) {
      console.warn('Login error:', error);
      throw error;
    }
  }

  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/user/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user data
      this.token = data.token;
      this.currentUser = data.user;
      
      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));

      // notify listeners
      try {
        this._listeners.forEach(cb => {
          try { cb(this.currentUser); } catch (e) { }
        });
      } catch(e) {}

      return { user: data.user };
    } catch (error) {
      console.warn('Registration error:', error);
      throw error;
    }
  }

  async logout() {
    try {
      this.token = null;
      this.currentUser = null;
      
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      // notify listeners about logout
      try {
        this._listeners.forEach(cb => {
          try { cb(null); } catch (e) { }
        });
      } catch(e) {}
    } catch (error) {
      console.warn('Logout error:', error);
    }
  }

  async getCurrentUser() {
    try {
      if (this.currentUser) {
        return this.currentUser;
      }

      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        this.token = token;
        this.currentUser = JSON.parse(userData);
        return this.currentUser;
      }

      return null;
    } catch (error) {
      console.warn('Get current user error:', error);
      return null;
    }
  }

  async getAuthToken() {
    if (this.token) {
      return this.token;
    }
    
    try {
      const token = await AsyncStorage.getItem('authToken');
      this.token = token;
      return token;
    } catch (error) {
      console.warn('Get auth token error:', error);
      return null;
    }
  }

  onAuthStateChanged(callback) {
    // Register a listener and invoke it immediately with current user
    this._listeners.push(callback);

    // Invoke immediately
    (async () => {
      try {
        const user = await this.getCurrentUser();
        callback(user);
      } catch (e) {
        callback(null);
      }
    })();

    // Return unsubscribe function
    return () => {
      this._listeners = this._listeners.filter(cb => cb !== callback);
    };
  }
}

export const authService = new AuthService();
export default authService;