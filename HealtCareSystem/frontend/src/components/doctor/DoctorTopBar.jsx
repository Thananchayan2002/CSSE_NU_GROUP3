import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLogout, getCurrentUser } from "../../utils/auth";

const DoctorTopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = useLogout();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  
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
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleLogout]);

  // Get page title based on current route
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop();
    switch (path) {
      case 'dashboard':
        return 'Doctor Dashboard';
      case 'patients':
        return 'My Patients';
      case 'all-patients':
        return 'All Patients';
      case 'appointments':
        return 'Appointments';
      case 'medical-records':
        return 'Medical Records';
      case 'prescriptions':
        return 'Prescriptions';
      case 'consultations':
        return 'Consultations';
      case 'schedule':
        return 'My Schedule';
      default:
        return 'Doctor Dashboard';
    }
  };

  const getRoleIcon = () => {
    return (
      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    );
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
                <span className="text-sm text-slate-500 font-medium">Doctor Portal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center - Placeholder to align like admin (optional) */}
        <div className="hidden md:flex items-center space-x-6"></div>

        {/* Right Section - Enhanced User Info */}
        <div className="flex items-center space-x-6">
          {/* Divider */}
          <div className="w-px h-10 bg-gradient-to-b from-slate-200 via-slate-300 to-slate-200"></div>

          {/* Enhanced User Profile */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-4 p-3 rounded-2xl bg-gradient-to-r from-slate-50/80 to-blue-50/50 hover:from-slate-100/80 hover:to-blue-100/50 transition-all duration-300 cursor-pointer group border border-slate-200/50 hover:border-slate-300/50 shadow-sm hover:shadow-md"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <span className="text-white text-sm font-bold">
                    {user?.displayName?.charAt(0)?.toUpperCase() || 'D'}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 border-2 border-white rounded-full shadow-sm"></div>
              </div>
              <div className="text-left">
                <p className="font-semibold text-slate-800 text-sm leading-tight">
                  Dr. {user?.displayName || 'Doctor'}
                </p>
                <p className="text-xs text-slate-500 leading-tight">
                  {user?.specialization || 'General Medicine'}
                </p>
              </div>
              <svg 
                className={`w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-all duration-300 transform ${isDropdownOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Enhanced Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-3 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/50 py-3 z-50 overflow-hidden">
                {/* User Info Section */}
                <div className="px-6 py-4 border-b border-slate-100/50 bg-gradient-to-r from-slate-50/50 to-blue-50/30">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold">
                        {user?.displayName?.charAt(0)?.toUpperCase() || 'D'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Dr. {user?.displayName || 'Doctor'}</p>
                      <p className="text-sm text-slate-500">{user?.email}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {user?.specialization || 'General Medicine'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      navigate('/doctor/profile');
                      setIsDropdownOpen(false);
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
                      navigate('/doctor/settings');
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-6 py-3 text-sm text-slate-700 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 flex items-center space-x-3 transition-all duration-200 group"
                  >
                    <div className="p-2 bg-slate-100 group-hover:bg-emerald-100 rounded-lg transition-all duration-200">
                      <svg className="w-4 h-4 text-slate-600 group-hover:text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <span className="font-medium">Settings</span>
                  </button>

                  <div className="border-t border-slate-100/50 my-2"></div>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsDropdownOpen(false);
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

export default DoctorTopBar;