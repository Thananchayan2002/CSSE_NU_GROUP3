import { useNavigate } from "react-router-dom";

// Logout utility function
export const logout = (navigate) => {
  try {
    // Clear user data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // Clear any other session data if needed
    sessionStorage.clear();
    
    // Show confirmation message
    alert("You have been logged out successfully!");
    
    // Navigate to login page
    navigate("/login");
  } catch (error) {
    console.error("Error during logout:", error);
    // Even if there's an error, navigate to login
    navigate("/login");
  }
};

// Hook to use logout functionality
export const useLogout = () => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout(navigate);
  };
  
  return handleLogout;
};

// Get current user from localStorage
export const getCurrentUser = () => {
  try {
    const userString = localStorage.getItem("user");
    return userString ? JSON.parse(userString) : null;
  } catch (error) {
    console.error("Error parsing user data:", error);
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  const user = getCurrentUser();
  return !!(token && user);
};