import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "../../utils/auth";

const StaffSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const [isCollapsed, setIsCollapsed] = useState(false);

  const getStaffMenuItems = () => {
    const baseItems = [
      {
        id: "dashboard",
        label: "Dashboard",
        path: "/staff/dashboard",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6a2 2 0 01-2 2H10a2 2 0 01-2-2V5z" />
          </svg>
        ),
        gradient: "from-blue-500 to-cyan-500"
      },
      {
        id: "add-patient",
        label: "Add Patient",
        path: "/staff/add-patient",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        ),
        gradient: "from-emerald-500 to-teal-500"
      },
      {
        id: "all-patients",
        label: "All Patients",
        path: "/staff/all-patients",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        gradient: "from-purple-500 to-pink-500"
      },
      {
        id: "all-doctors",
        label: "All Doctors",
        path: "/staff/all-doctors",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        gradient: "from-orange-500 to-red-500"
      },
      {
        id: "medical-records",
        label: "Medical Records",
        path: "/staff/medical-records",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
        gradient: "from-indigo-500 to-blue-500"
      },
    ];   
    return baseItems;
  };

  const menuItems = getStaffMenuItems();

  const isCurrentPath = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="fixed top-0 left-0 h-screen flex flex-col backdrop-blur-xl bg-slate-900/95 border-r border-slate-700/50 z-50 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-cyan-600/20 animate-pulse"></div>
        <div className="absolute top-1/4 right-0 w-32 h-32 bg-gradient-to-l from-blue-500/20 to-transparent rounded-full blur-xl"></div>
        <div className="absolute bottom-1/4 left-0 w-24 h-24 bg-gradient-to-r from-purple-500/20 to-transparent rounded-full blur-xl"></div>
      </div>

      {/* Header */}
      <div className="p-6 border-b border-slate-700/50 relative z-10">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse"></div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-xl text-white tracking-tight">Staff Panel</h3>
            <p className="text-slate-400 text-sm font-medium truncate">{user?.displayName || "Staff Member"}</p>
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 py-6 px-4 space-y-2 relative z-10">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`group w-full flex items-center space-x-4 px-4 py-3.5 text-left rounded-xl transition-all duration-300 relative overflow-hidden ${
              isCurrentPath(item.path)
                ? "bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-white shadow-lg shadow-blue-500/10 border border-blue-400/30"
                : "text-slate-300 hover:bg-slate-700/50 hover:text-white hover:shadow-lg hover:shadow-slate-500/5"
            }`}
          >
            {/* Background gradient for active state */}
            {isCurrentPath(item.path) && (
              <div className={`absolute inset-0 bg-gradient-to-r ${item.gradient} opacity-10 rounded-xl`}></div>
            )}
            
            {/* Icon */}
            <div className={`relative z-10 p-2 rounded-lg transition-all duration-300 ${
              isCurrentPath(item.path) 
                ? `bg-gradient-to-br ${item.gradient} text-white shadow-lg` 
                : "bg-slate-700/50 text-slate-400 group-hover:bg-slate-600/50 group-hover:text-white"
            }`}>
              {item.icon}
            </div>
            
            {/* Label */}
            <span className="font-semibold text-sm relative z-10">{item.label}</span>
            
            {/* Active indicator */}
            {isCurrentPath(item.path) && (
              <div className="absolute right-4 w-2 h-2 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full animate-pulse"></div>
            )}
          </button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-slate-700/50 relative z-10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-[9px] text-left rounded-xl bg-gradient-to-r bg-red-500 hover:from-red-500/30 hover:to-pink-500/30 transition-all duration-300 text-white border border-red-400/30 hover:border-red-400/50 group"
        >
          <div className="p-2 bg-red-500/20 rounded-lg group-hover:bg-red-500/30 transition-all duration-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <span className="font-semibold">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default StaffSidebar;