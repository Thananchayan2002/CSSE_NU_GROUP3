import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

const AdminDashboard = ({ user }) => {
  const [currentView, setCurrentView] = useState("dashboard");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case "register":
        return (
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-200/40 to-teal-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-cyan-200/40 to-blue-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl shadow-2xl mb-4">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent mb-3">
                  User Registration
                </h2>
                <p className="text-slate-600 text-xl font-light">Register new hospital staff and patients</p>
              </div>
              
              <form className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="block text-lg font-semibold text-slate-700 mb-3">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all duration-300 bg-white/60 backdrop-blur-sm placeholder-slate-400 text-slate-700 font-medium"
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-lg font-semibold text-slate-700 mb-3">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all duration-300 bg-white/60 backdrop-blur-sm placeholder-slate-400 text-slate-700 font-medium"
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-lg font-semibold text-slate-700 mb-3">
                      Role *
                    </label>
                    <select className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all duration-300 bg-white/60 backdrop-blur-sm text-slate-700 font-medium">
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                      <option value="nurse">Nurse</option>
                      <option value="receptionist">Receptionist</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-lg font-semibold text-slate-700 mb-3">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all duration-300 bg-white/60 backdrop-blur-sm placeholder-slate-400 text-slate-700 font-medium"
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-amber-50/80 to-yellow-50/80 border-2 border-amber-200/60 rounded-2xl p-6 backdrop-blur-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-amber-800 font-semibold text-lg">
                        <strong>Note:</strong> Full registration functionality will be implemented in the next phase.
                      </p>
                    </div>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={() => alert("Registration functionality coming soon!")}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-5 px-8 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/40 transition-all duration-300 font-bold text-xl shadow-2xl hover:shadow-3xl transform hover:scale-105 active:scale-95"
                >
                  <div className="flex items-center justify-center space-x-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    <span>Register User</span>
                  </div>
                </button>
              </form>
            </div>
          </div>
        );

      case "departments":
        return (
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-orange-200/40 to-red-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-yellow-200/40 to-orange-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center space-x-6 mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-orange-700 to-red-600 bg-clip-text text-transparent">
                    Hospital Departments
                  </h2>
                  <p className="text-slate-600 text-xl font-light">Manage hospital departments and services</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {["Cardiology", "Neurology", "Pediatrics", "Emergency", "Surgery", "Radiology"].map((dept, index) => (
                  <div key={dept} className="bg-gradient-to-br from-white/60 to-blue-50/40 rounded-3xl p-8 border-2 border-white/50 hover:border-blue-200/60 hover:shadow-2xl transition-all duration-500 group backdrop-blur-sm transform hover:-translate-y-2">
                    <div className="flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl group-hover:shadow-3xl transition-all duration-500 group-hover:scale-110">
                        <span className="text-2xl text-white">🏥</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-2xl text-slate-800 group-hover:text-slate-900 transition-colors duration-300 mb-2">{dept}</h3>
                        <p className="text-slate-600 text-base group-hover:text-slate-700 transition-colors duration-300 font-light">Department management coming soon</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "appointments":
        return (
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-indigo-200/40 to-purple-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-pink-200/40 to-indigo-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center space-x-6 mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v16a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">
                    Appointments
                  </h2>
                  <p className="text-slate-600 text-xl font-light">Manage patient appointments and schedules</p>
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="flex flex-wrap gap-6">
                  <input
                    type="date"
                    className="px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all duration-300 bg-white/60 backdrop-blur-sm text-slate-700 font-medium min-w-[200px]"
                  />
                  <select className="px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all duration-300 bg-white/60 backdrop-blur-sm text-slate-700 font-medium min-w-[220px]">
                    <option value="">All Departments</option>
                    <option value="cardiology">Cardiology</option>
                    <option value="neurology">Neurology</option>
                    <option value="pediatrics">Pediatrics</option>
                  </select>
                  <button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 active:scale-95">
                    Schedule Appointment
                  </button>
                </div>
                
                <div className="bg-gradient-to-r from-amber-50/80 to-yellow-50/80 border-2 border-amber-200/60 rounded-2xl p-6 backdrop-blur-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-amber-800 font-semibold text-lg">
                        Appointment management functionality will be implemented in the next phase.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "reports":
        return (
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-purple-200/40 to-pink-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-200/40 to-purple-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center space-x-6 mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent">
                    Reports & Analytics
                  </h2>
                  <p className="text-slate-600 text-xl font-light">View comprehensive healthcare analytics</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
                <ReportCard 
                  title="Patient Reports" 
                  description="View patient statistics and demographics"
                  icon="👥"
                  gradient="from-blue-500 to-indigo-600"
                  color="blue"
                />
                
                <ReportCard 
                  title="Financial Reports" 
                  description="Revenue and expense analytics"
                  icon="💰"
                  gradient="from-emerald-500 to-teal-500"
                  color="emerald"
                />
                
                <ReportCard 
                  title="Staff Reports" 
                  description="Staff performance and schedules"
                  icon="👨‍⚕️"
                  gradient="from-purple-500 to-pink-500"
                  color="purple"
                />
              </div>
              
              <div className="bg-gradient-to-r from-amber-50/80 to-yellow-50/80 border-2 border-amber-200/60 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-amber-800 font-semibold text-lg">
                      Detailed reporting functionality will be implemented in the next phase.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "settings":
        return (
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-slate-200/40 to-gray-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-200/40 to-slate-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center space-x-6 mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-slate-500 to-gray-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-slate-700 to-gray-600 bg-clip-text text-transparent">
                    System Settings
                  </h2>
                  <p className="text-slate-600 text-xl font-light">Configure hospital system preferences</p>
                </div>
              </div>
              
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-8">
                    <h3 className="font-bold text-2xl text-slate-700 bg-gradient-to-r from-slate-700 to-slate-600 bg-clip-text text-transparent">
                      Hospital Information
                    </h3>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="block text-lg font-semibold text-slate-700">Hospital Name</label>
                        <input 
                          type="text" 
                          className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-slate-500/30 focus:border-slate-500 transition-all duration-300 bg-white/60 backdrop-blur-sm text-slate-700 font-medium placeholder-slate-400" 
                          placeholder="City General Hospital" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="block text-lg font-semibold text-slate-700">Address</label>
                        <textarea 
                          className="w-full px-6 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-slate-500/30 focus:border-slate-500 transition-all duration-300 bg-white/60 backdrop-blur-sm text-slate-700 font-medium placeholder-slate-400 resize-none" 
                          rows="4" 
                          placeholder="Hospital address"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-8">
                    <h3 className="font-bold text-2xl text-slate-700 bg-gradient-to-r from-slate-700 to-slate-600 bg-clip-text text-transparent">
                      System Configuration
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between bg-gradient-to-r from-white/60 to-blue-50/40 rounded-2xl p-6 border-2 border-white/50 hover:border-blue-200/60 transition-all duration-300 backdrop-blur-sm">
                        <span className="text-lg font-semibold text-slate-700">Email Notifications</span>
                        <button className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                          Enabled
                        </button>
                      </div>
                      <div className="flex items-center justify-between bg-gradient-to-r from-white/60 to-emerald-50/40 rounded-2xl p-6 border-2 border-white/50 hover:border-emerald-200/60 transition-all duration-300 backdrop-blur-sm">
                        <span className="text-lg font-semibold text-slate-700">Backup Schedule</span>
                        <button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                          Daily
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-amber-50/80 to-yellow-50/80 border-2 border-amber-200/60 rounded-2xl p-6 backdrop-blur-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-amber-800 font-semibold text-lg">
                        Advanced settings functionality will be implemented in the next phase.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "dashboard":
      default:
        return (
          <div className="space-y-10">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl transform transition-all duration-500 hover:shadow-3xl">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-40 translate-x-40 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/5 rounded-full translate-y-32 -translate-x-32 blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
                  <div className="space-y-4">
                    <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                      Welcome back, {user?.displayName || "Administrator"}!
                    </h1>
                    <p className="text-blue-100 text-2xl font-light max-w-2xl">
                      Here's what's happening at your healthcare facility today.
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="text-lg text-blue-200 font-light mb-2">Current Time</div>
                    <div className="text-4xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                      {new Date().toLocaleTimeString()}
                    </div>
                    <div className="text-blue-200 font-light">
                      {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Information */}
            <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-10 relative overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-200/40 to-indigo-200/40 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-200/40 to-pink-200/40 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
              
              <div className="relative z-10">
                <div className="flex items-center space-x-6 mb-10">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
                      Admin Information
                    </h2>
                    <p className="text-slate-600 text-xl font-light">Your account details and system access</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <InfoItem label="Full Name" value={user?.displayName} icon="👤" />
                  <InfoItem label="Email Address" value={user?.email} icon="📧" />
                  <InfoItem label="Role" value={user?.role} capitalize icon="🎭" />
                  <InfoItem label="Employee ID" value={user?.employeeId || "N/A"} icon="🆔" />
                  <InfoItem label="Department" value={user?.department || "Administration"} icon="🏢" />
                  <InfoItem label="Work Schedule" value={user?.workSchedule || "Full-time"} icon="⏰" />
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30">
      {/* Sidebar */}
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        user={user} 
        onLogout={handleLogout}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='40' cy='40' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>
        
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-2xl shadow-2xl border-b border-white/50 px-10 py-6 relative z-10">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                {currentView === "register" ? "Register New User" : 
                 currentView === "departments" ? "Departments" :
                 currentView === "appointments" ? "Appointments" :
                 currentView === "reports" ? "Reports" :
                 currentView === "settings" ? "Settings" :
                 "Admin Dashboard"}
              </h1>
              <p className="text-slate-600 text-xl font-light">Healthcare Management System</p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-lg text-slate-600 font-light bg-white/60 backdrop-blur-sm rounded-2xl px-6 py-3 border-2 border-white/50">
                Welcome, <span className="font-semibold text-slate-700">{user?.displayName || "Administrator"}</span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 p-10 relative z-10">
          <div className="max-w-7xl mx-auto">
            {renderCurrentView()}
          </div>
        </main>
      </div>
    </div>
  );
};

// Enhanced Info Item Component
const InfoItem = ({ label, value, capitalize = false, icon }) => (
  <div className="bg-gradient-to-br from-white/60 to-blue-50/40 rounded-2xl p-6 border-2 border-white/50 hover:border-blue-200/60 hover:shadow-xl transition-all duration-500 backdrop-blur-sm transform hover:-translate-y-1">
    <div className="flex items-center space-x-4">
      <div className="text-3xl transform transition-transform duration-300 group-hover:scale-110">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-base font-semibold text-slate-600 mb-2 truncate">{label}</div>
        <div className={`text-xl font-bold text-slate-800 truncate ${capitalize ? "capitalize" : ""}`}>
          {value || "N/A"}
        </div>
      </div>
    </div>
  </div>
);

// Report Card Component
const ReportCard = ({ title, description, icon, gradient, color }) => (
  <div className={`bg-gradient-to-br from-white/60 to-${color}-50/40 rounded-3xl p-8 border-2 border-white/50 hover:border-${color}-200/60 hover:shadow-2xl transition-all duration-500 group backdrop-blur-sm transform hover:-translate-y-2`}>
    <div className="flex items-center space-x-6">
      <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-2xl group-hover:shadow-3xl transition-all duration-500 group-hover:scale-110`}>
        <span className="text-2xl text-white">{icon}</span>
      </div>
      <div className="flex-1">
        <h3 className={`font-bold text-2xl text-${color}-800 group-hover:text-${color}-900 transition-colors duration-300 mb-3`}>
          {title}
        </h3>
        <p className={`text-${color}-600 text-base group-hover:text-${color}-700 transition-colors duration-300 font-light`}>
          {description}
        </p>
      </div>
    </div>
  </div>
);

export default AdminDashboard;