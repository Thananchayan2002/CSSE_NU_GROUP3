import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  IdCard, 
  Droplets, 
  AlertTriangle, 
  Heart, 
  Camera,
  Edit3,
  Save,
  X
} from 'lucide-react';
import { getCurrentUser } from '../../utils/auth';
import { API_CONFIG } from '../../config/api';

const MyProfile = () => {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPatientProfile();
  }, []);

  // Test backend connectivity
  const testBackendConnection = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/patients/test`);
      const data = await response.json();
      alert(data.success ? 'Backend is working!' : 'Backend test failed');
    } catch (err) {
      alert(`Backend connection failed: ${err.message}`);
    }
  };

  const fetchPatientProfile = async () => {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      
      const user = getCurrentUser();
      const token = localStorage.getItem('token');
      
      console.log('User from localStorage:', user);
      console.log('Token from localStorage:', token ? 'Token exists' : 'No token');
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }

      console.log('Making API call to', `${API_CONFIG.BASE_URL}/api/patients/my-profile`);

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/patients/my-profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        if (response.status === 401) {
          setError('Session expired. Please log in again.');
          // Optionally redirect to login
          // navigate('/login');
          return;
        } else if (response.status === 404) {
          setError('Patient profile not found. Please contact support.');
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('API Response:', data);

      if (data.success) {
        setPatient(data.data);
        setEditForm({
          fullName: data.data.fullName || '',
          contactNumber: data.data.contactNumber || '',
          email: data.data.email || '',
          address: data.data.address || '',
          allergies: data.data.allergies || '',
          existingConditions: data.data.existingConditions || ''
        });
        setError(null); // Clear any errors
      } else {
        setError(data.message || 'Failed to fetch profile');
      }
    } catch (err) {
      console.error('Error fetching patient profile:', err);
      setError(`Failed to load profile: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset form to original values
      setEditForm({
        fullName: patient.fullName || '',
        contactNumber: patient.contactNumber || '',
        email: patient.email || '',
        address: patient.address || '',
        allergies: patient.allergies || '',
        existingConditions: patient.existingConditions || ''
      });
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const user = getCurrentUser();
      const token = localStorage.getItem('token');
      
      // Use token from localStorage if available, otherwise try user.token
      const authToken = token || (user && user.token);
      
      if (!authToken) {
        alert('Authentication token not found. Please log in again.');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/patients/my-profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      });

      const data = await response.json();

      if (data.success) {
        setPatient(data.data);
        setIsEditing(false);
        alert('Profile updated successfully!');
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const ProfileField = ({ icon: Icon, label, value, isEditable = false, name = '', type = 'text' }) => (
    <div className="flex items-start space-x-3 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-100">
      <div className="flex-shrink-0">
        <Icon className="h-5 w-5 text-cyan-600 mt-1" />
      </div>
      <div className="flex-grow">
        <label className="text-sm font-medium text-gray-700 block mb-1">
          {label}
        </label>
        {isEditing && isEditable ? (
          type === 'textarea' ? (
            <textarea
              name={name}
              value={editForm[name] || ''}
              onChange={handleInputChange}
              className="w-full p-2 border border-cyan-200 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
              rows="3"
            />
          ) : (
            <input
              type={type}
              name={name}
              value={editForm[name] || ''}
              onChange={handleInputChange}
              className="w-full p-2 border border-cyan-200 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          )
        ) : (
          <p className="text-gray-900 font-medium">
            {value || 'N/A'}
          </p>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-red-200 max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Profile</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-y-2">
            <button
              onClick={fetchPatientProfile}
              className="w-full px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={testBackendConnection}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Test Backend
            </button>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Login Again
            </button>
          </div>
          
          {/* Debug Information */}
          <div className="mt-4 p-3 bg-gray-100 rounded text-left text-xs">
            <p><strong>Debug Info:</strong></p>
            <p>User: {getCurrentUser() ? 'Found' : 'Not found'}</p>
            <p>Token: {localStorage.getItem('token') ? 'Found' : 'Not found'}</p>
            <p>API URL: {API_CONFIG.BASE_URL}/api/patients/my-profile</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-cyan-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                {patient?.profileImage ? (
                  <img
                    src={patient.profileImage?.replace('://localhost:5000//', '://localhost:5000/')}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-white" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {patient?.fullName || 'Patient Profile'}
                </h1>
                <p className="text-gray-600">Patient ID: {patient?.patientId}</p>
                <p className="text-sm text-cyan-600 font-medium">
                  Member since {formatDate(patient?.registrationDate)}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleEditToggle}
                    className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={handleEditToggle}
                  className="flex items-center px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-cyan-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 text-cyan-600 mr-2" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProfileField
              icon={User}
              label="Full Name"
              value={patient?.fullName}
              isEditable={true}
              name="fullName"
            />
            <ProfileField
              icon={Calendar}
              label="Date of Birth"
              value={formatDate(patient?.dateOfBirth)}
            />
            <ProfileField
              icon={User}
              label="Gender"
              value={patient?.gender}
            />
            <ProfileField
              icon={IdCard}
              label="NIC Number"
              value={patient?.nicNumber}
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-cyan-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Phone className="h-5 w-5 text-cyan-600 mr-2" />
            Contact Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProfileField
              icon={Mail}
              label="Email Address"
              value={patient?.email}
              isEditable={true}
              name="email"
              type="email"
            />
            <ProfileField
              icon={Phone}
              label="Contact Number"
              value={patient?.contactNumber}
              isEditable={true}
              name="contactNumber"
            />
          </div>
          <div className="mt-4">
            <ProfileField
              icon={MapPin}
              label="Address"
              value={patient?.address}
              isEditable={true}
              name="address"
              type="textarea"
            />
          </div>
        </div>

        {/* Medical Information */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-cyan-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Heart className="h-5 w-5 text-cyan-600 mr-2" />
            Medical Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProfileField
              icon={Droplets}
              label="Blood Group"
              value={patient?.bloodGroup}
            />
            <div className="md:col-span-2">
              <ProfileField
                icon={AlertTriangle}
                label="Allergies"
                value={patient?.allergies}
                isEditable={true}
                name="allergies"
                type="textarea"
              />
            </div>
            <div className="md:col-span-2">
              <ProfileField
                icon={Heart}
                label="Existing Medical Conditions"
                value={patient?.existingConditions}
                isEditable={true}
                name="existingConditions"
                type="textarea"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;