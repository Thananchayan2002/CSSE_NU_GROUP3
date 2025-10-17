import { useState } from 'react'
import "./globals.css";
import Auth from './components/Auth';
import Login from './components/Login';
import AdminLayout from './components/admin/AdminLayout';
import Dashboard from './components/admin/pages/Dashboard';
import AddDoctor from './components/admin/pages/AddDoctor';
import AddStaff from './components/admin/pages/AddStaff';
import Departments from './components/admin/pages/Departments';
import Appointments from './components/admin/pages/Appointments';
import Settings from './components/admin/pages/Settings';
import DoctorLayout from './components/doctor/DoctorLayout';
import DoctorDashboard from './components/doctor/DoctorDashboard';
import DoctorAllPatients from './components/doctor/DoctorAllPatients';
import DoctorSchedule from './components/doctor/DoctorSchedule';
import DoctorMyAppointment from './components/doctor/DoctorMyAppointments';
import StaffLayout from './components/staff/StaffLayout';
import AllDoctorss from './components/staff/AllDoctor';
import StaffDashboard from './components/staff/StaffDashboard';
import AddPatient from './components/staff/AddPatient';
import AllPatients from './components/staff/AllPatients';
import MedicalRecordsSystem from './components/staff/MedicalRecordsSystem';
import PatientDashboard from './components/patient/PatientDashboard';
import PatientLayout from './components/patient/PatientLayout';
import MyProfile from './components/patient/MyProfile';
import MyAppointment from './components/patient/MyAppointment';
import PatientMedicalRecords from './components/patient/PatientMedicalRecords';
import ProtectedRoute from './components/ProtectedRoute';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Admin Routes with Layout */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="add-doctor" element={<AddDoctor />} />
          <Route path="add-staff" element={<AddStaff />} />
          <Route path="departments" element={<Departments />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="settings" element={<Settings />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>
        
        {/* Doctor Routes with Layout */}
        <Route 
          path="/doctor" 
          element={
            <ProtectedRoute requiredRole="doctor">
              <DoctorLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="all-patients" element={<DoctorAllPatients />} />
          <Route path="appointments" element={<DoctorMyAppointment />} />
          <Route path="schedule" element={<DoctorSchedule />} />
          <Route path="medical-records" element={<MedicalRecordsSystem />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>
        
        {/* Legacy Doctor Routes for backward compatibility */}
        <Route 
          path="/doctor/dashboard" 
          element={
            <ProtectedRoute requiredRole="doctor">
              <DoctorLayout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/doctor/*" 
          element={
            <ProtectedRoute requiredRole="doctor">
              <DoctorLayout />
            </ProtectedRoute>
          } 
        />
        
        {/* Staff Routes with Layout */}
        <Route 
          path="/staff" 
          element={
            <ProtectedRoute allowedRoles={['nurse', 'nurse assistant', 'lab technician', 'pharmacist', 'radiologist', 'physiotherapist', 'receptionist', 'security guard', 'cleaner', 'administrator']}>
              <StaffLayout />
            </ProtectedRoute>
          }
        >
          <Route path="all-doctors" element={<AllDoctorss />} />
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="add-patient" element={<AddPatient />} />
          <Route path="all-patients" element={<AllPatients />} />
          <Route path="medical-records" element={<MedicalRecordsSystem />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>
        
        {/* Legacy Staff Routes for backward compatibility */}
        <Route 
          path="/staff/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['nurse', 'nurse assistant', 'lab technician', 'pharmacist', 'radiologist', 'physiotherapist', 'receptionist', 'security guard', 'cleaner', 'administrator']}>
              <StaffLayout />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/staff/*" 
          element={
            <ProtectedRoute allowedRoles={['nurse', 'nurse assistant', 'lab technician', 'pharmacist', 'radiologist', 'physiotherapist', 'receptionist', 'security guard', 'cleaner', 'administrator']}>
              <StaffLayout />
            </ProtectedRoute>
          } 
        />
        
        {/* Patient Routes */}
        <Route 
          path="/patient" 
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="appointments" element={<MyAppointment />} />
          <Route path="medical-records" element={<PatientMedicalRecords />} />
          <Route path="profile" element={<MyProfile />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>
        
        {/* Legacy Patient Routes for backward compatibility */}
        <Route 
          path="/patient/dashboard" 
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/patient/appointments" 
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/patient/profile" 
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/patient/*" 
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          } 
        />
        
        {/* Default Route - Redirect to login or check auth */}
        <Route path="/" element={<Auth />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
