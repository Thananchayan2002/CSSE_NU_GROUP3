import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated, getCurrentUser } from "../utils/auth";
import Login from "./Login";

const Auth = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    if (isAuthenticated()) {
      const userData = getCurrentUser();
      
      if (userData) {
        setUser(userData);
        
        // Redirect to appropriate dashboard based on role
        navigateByRole(userData.role);
      } else {
        // If user data is corrupted, clear it
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
  }, [navigate]);

  const navigateByRole = (role) => {
    switch (role) {
      case 'admin':
        navigate('/admin/dashboard');
        break;
      case 'doctor':
        navigate('/doctor/dashboard');
        break;
      case 'nurse':
      case 'nurse assistant':
      case 'lab technician':
      case 'pharmacist':
      case 'radiologist':
      case 'physiotherapist':
      case 'receptionist':
      case 'security guard':
      case 'cleaner':
      case 'administrator':
        navigate('/staff/dashboard');
        break;
      case 'patient':
        navigate('/patient/dashboard');
        break;
      default:
        navigate('/admin/dashboard');
        break;
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    navigateByRole(userData.role);
  };

  // Show login form if no user is logged in
  return (
    <Login 
      onLoginSuccess={handleLoginSuccess}
    />
  );
};

export default Auth;