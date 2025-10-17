import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLogout, getCurrentUser } from "../../utils/auth";

const StaffTopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = useLogout();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [now, setNow] = useState(new Date());
  
  // Get user data from localStorage
  const user = getCurrentUser();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      // Close dropdown on Escape key
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
      // Logout with Ctrl+Shift+L
      if (event.ctrlKey && event.shiftKey && event.key === 'L') {
        event.preventDefault();
        handleLogout();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    const tick = setInterval(() => setNow(new Date()), 1000);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      clearInterval(tick);
    };
  }, [handleLogout]);

  // Get page title based on current route
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop();
    switch (path) {
      case 'dashboard':
        return 'Staff Dashboard';
      case 'add-patient':
        return 'Add Patient';
      case 'all-patients':
        return 'All Patients';
      case 'medical-records':
        return 'Medical Records';
      case 'schedule':
        return 'My Schedule';
      case 'messages':
        return 'Messages';
      case 'tasks':
        return 'Tasks';
      case 'patient-care':
        return 'Patient Care';
      case 'medications':
        return 'Medications';
      case 'vital-signs':
        return 'Vital Signs';
      case 'patient-registration':
        return 'Patient Registration';
      case 'appointments':
        return 'Appointments';
      case 'front-desk':
        return 'Front Desk';
      case 'lab-tests':
        return 'Lab Tests';
      case 'lab-reports':
        return 'Lab Reports';
      case 'pharmacy':
        return 'Pharmacy';
      case 'prescriptions':
        return 'Prescriptions';
      case 'inventory':
        return 'Inventory';
      default:
        return 'Staff Dashboard';
    }
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'nurse':
      case 'nurse assistant':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      case 'receptionist':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
        );
      case 'lab technician':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        );
      case 'pharmacist':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-slate-200/50 px-8 py-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-purple-50/50"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-300/50 to-transparent"></div>
      
      <div className="flex justify-between items-center relative z-10">
        {/* Left Section - Enhanced Page Title */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full shadow-lg shadow-blue-500/25"></div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                {getPageTitle()}
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-2 h-2 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-slate-500 font-medium">Staff Portal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Section - Current Time */}
        <div className="hidden md:flex items-center space-x-4">
          <div className="text-center">
            <p className="text-sm font-medium text-slate-700">
              {now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-slate-500">
              {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
            </p>
          </div>
        </div>

        

        {/* Right Section - Enhanced User Info */}
        <div className="flex items-center space-x-6">
          {/* Divider */}
          <div className="w-px h-10 bg-gradient-to-b from-slate-200 via-slate-300 to-slate-200"></div>

          {/* Compact User Profile */}
          <div className="relative" ref={dropdownRef}>
            <div 
              className="flex items-center space-x-4 p-3 rounded-2xl bg-gradient-to-r from-slate-50/80 to-blue-50/50 hover:from-slate-100/80 hover:to-blue-100/50 transition-all duration-300 cursor-pointer group border border-slate-200/50 hover:border-slate-300/50 shadow-sm hover:shadow-md"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              {/* User Avatar */}
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <span className="text-white text-sm font-bold">
                    {user?.displayName?.charAt(0)?.toUpperCase() || "S"}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 border-2 border-white rounded-full shadow-sm"></div>
              </div>
              
              {/* User Info */}
              <div className="text-left">
                <p className="font-semibold text-slate-800 text-sm leading-tight">
                  {user?.displayName || "Staff Member"}
                </p>
                <p className="text-xs text-slate-500 leading-tight capitalize">
                  {user?.role || "Staff Portal"}
                </p>
              </div>

              {/* Compact Dropdown Chevron */}
              <svg 
                className={`w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-all duration-300 transform ${isDropdownOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Enhanced Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-3 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/50 py-3 z-50 overflow-hidden">
                {/* User Info Section */}
                <div className="px-6 py-4 border-b border-slate-100/50 bg-gradient-to-r from-slate-50/50 to-blue-50/30">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold">
                        {user?.displayName?.charAt(0)?.toUpperCase() || "S"}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{user?.displayName || "Staff Member"}</p>
                      <p className="text-sm text-slate-500">{user?.email || "staff@hospital.com"}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {user?.department || "Healthcare"} • {user?.employeeId || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate('/staff/profile');
                    }}
                    className="w-full text-left px-6 py-3 text-sm text-slate-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 flex items-center space-x-3 transition-all duration-200 group"
                  >
                    <div className="p-2 bg-slate-100 group-hover:bg-blue-100 rounded-lg transition-all duration-200">
                      <svg className="w-4 h-4 text-slate-600 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <span className="font-medium">My Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate('/staff/schedule');
                    }}
                    className="w-full text-left px-6 py-3 text-sm text-slate-700 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 flex items-center space-x-3 transition-all duration-200 group"
                  >
                    <div className="p-2 bg-slate-100 group-hover:bg-emerald-100 rounded-lg transition-all duration-200">
                      <svg className="w-4 h-4 text-slate-600 group-hover:text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span className="font-medium">My Schedule</span>
                  </button>

                  <div className="border-t border-slate-100/50 my-2"></div>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-6 py-3 text-sm text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 flex items-center space-x-3 transition-all duration-200 group"
                  >
                    <div className="p-2 bg-red-100 group-hover:bg-red-200 rounded-lg transition-all duration-200">
                      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <span className="font-medium">Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-300/30 to-transparent"></div>
    </header>
  );
};

export default StaffTopBar;