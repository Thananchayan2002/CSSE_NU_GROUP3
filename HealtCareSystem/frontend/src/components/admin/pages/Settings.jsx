import React, { useState, useEffect } from "react";

const Settings = () => {
  const [hospitalSettings, setHospitalSettings] = useState({
    hospitalName: '',
    phoneNumber: '',
    email: '',
    address: '',
    website: ''
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isEditMode, setIsEditMode] = useState(false);
  const [hasData, setHasData] = useState(false);

  // Load settings on component mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      if (initialLoading) setInitialLoading(true);
      setHasData(false); // Reset hasData while loading
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/settings/category/hospital`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          let settings = {};
          // If data is a single object (new format), use it directly
          if (data.data.hospitalName !== undefined) {
            settings = data.data;
          } else {
            // Fallback to old format for backward compatibility
            const settingsData = data.data;
            settings = {
              hospitalName: settingsData.hospitalName?.value || '',
              phoneNumber: settingsData.phoneNumber?.value || '',
              email: settingsData.email?.value || '',
              address: settingsData.address?.value || '',
              website: settingsData.website?.value || ''
            };
          }
          setHospitalSettings(settings);
          
          // Check if we have data to determine display mode
          const isEmpty = !settings.hospitalName && !settings.phoneNumber && 
                         !settings.email && !settings.address && !settings.website;
          setHasData(!isEmpty);
          setIsEditMode(isEmpty); // Show edit mode if no data exists
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setMessage({ type: 'error', text: 'Failed to load settings' });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setHospitalSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEditClick = () => {
    setIsEditMode(true);
    setMessage({ type: '', text: '' }); // Clear any existing messages
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setMessage({ type: '', text: '' }); // Clear any existing messages
    loadSettings(); // Reload original data
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      setMessage({ type: '', text: '' });
      
      const token = localStorage.getItem('token');
      
      // Send hospital info as single record
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/settings/hospital`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ hospitalInfo: hospitalSettings })
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setMessage({ type: 'success', text: 'Hospital information saved successfully!' });
        setIsEditMode(false); // Exit edit mode after successful save
        setHasData(true); // Mark that we now have data
        // Reload settings to get updated data
        setTimeout(() => {
          loadSettings();
          setMessage({ type: '', text: '' });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to save hospital information');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to save hospital information' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-auto bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <div className="max-w-6xl mx-auto p-6 lg:p-8">
        {/* Main Card */}
        <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
          {/* Content */}
          <div className="p-8 lg:p-10 relative">
            {/* Background Gradient Orbs */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-200/30 to-indigo-200/30 rounded-full -translate-y-20 translate-x-20 blur-xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-200/30 to-teal-200/30 rounded-full translate-y-16 -translate-x-16 blur-xl"></div>
            
            <div className="relative z-10">
              {/* Message Display */}
              {message.text && (
                <div className={`mb-8 p-6 rounded-2xl border-l-4 backdrop-blur-sm ${
                  message.type === 'success' 
                    ? 'bg-gradient-to-r from-emerald-50/80 to-green-50/80 text-emerald-800 border-emerald-500 shadow-lg' 
                    : 'bg-gradient-to-r from-red-50/80 to-rose-50/80 text-red-800 border-red-500 shadow-lg'
                }`}>
                  <div className="flex items-center">
                    {message.type === 'success' ? (
                      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center mr-4 shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    ) : (
                      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mr-4 shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                    <span className="font-semibold text-lg">{message.text}</span>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {initialLoading && (
                <div className="bg-gradient-to-br from-white/60 to-blue-50/40 rounded-2xl p-8 border-2 border-white/50 backdrop-blur-sm">
                  <div className="flex items-center justify-center py-16">
                    <div className="text-center space-y-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
                        <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
                          Loading Hospital Information
                        </h3>
                        <p className="text-slate-600 text-lg font-light">Please wait while we fetch your settings...</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Hospital Information Section */}
              {!initialLoading && (
                <div className="bg-gradient-to-br from-white/60 to-blue-50/40 rounded-2xl p-8 border-2 border-white/50 backdrop-blur-sm">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 space-y-4 lg:space-y-0">
                    <div className="space-y-2">
                      <h3 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                        Hospital Information
                      </h3>
                      <p className="text-slate-600 text-lg font-light">Manage your healthcare facility details</p>
                    </div>
                    {hasData && !isEditMode && (
                      <button
                        onClick={handleEditClick}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-4 rounded-2xl transition-all duration-300 flex items-center space-x-3 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 font-semibold text-lg"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span>Edit Information</span>
                      </button>
                    )}
                  </div>

                  {/* Display Mode */}
                  {!isEditMode && hasData && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Left Column */}
                      <div className="space-y-6">
                        <InfoCard 
                          label="Hospital Name" 
                          value={hospitalSettings.hospitalName || 'Not set'}
                          icon="🏥"
                          gradient="from-blue-500 to-indigo-600"
                        />

                        <InfoCard 
                          label="Phone Number" 
                          value={hospitalSettings.phoneNumber || 'Not set'}
                          icon="📞"
                          gradient="from-emerald-500 to-teal-600"
                        />

                        <InfoCard 
                          label="Email Address" 
                          value={hospitalSettings.email || 'Not set'}
                          icon="📧"
                          gradient="from-purple-500 to-pink-600"
                        />
                      </div>

                      {/* Right Column */}
                      <div className="space-y-6">
                        <InfoCard 
                          label="Physical Address" 
                          value={hospitalSettings.address || 'Not set'}
                          icon="📍"
                          gradient="from-orange-500 to-red-600"
                          multiline
                        />

                        <InfoCard 
                          label="Website" 
                          value={hospitalSettings.website}
                          icon="🌐"
                          gradient="from-cyan-500 to-blue-600"
                          isLink
                        />
                      </div>
                    </div>
                  )}

                  {/* Edit Mode */}
                  {isEditMode && (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column */}
                        <div className="space-y-6">
                          <FormField
                            label="Hospital Name"
                            type="text"
                            placeholder="Enter hospital name"
                            value={hospitalSettings.hospitalName}
                            onChange={(e) => handleInputChange('hospitalName', e.target.value)}
                            disabled={loading}
                            required
                            icon="🏥"
                          />

                          <FormField
                            label="Phone Number"
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                            value={hospitalSettings.phoneNumber}
                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                            disabled={loading}
                            icon="📞"
                          />

                          <FormField
                            label="Email Address"
                            type="email"
                            placeholder="info@hospital.com"
                            value={hospitalSettings.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            disabled={loading}
                            icon="📧"
                          />
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                          <FormField
                            label="Physical Address"
                            type="textarea"
                            placeholder="Enter complete hospital address"
                            value={hospitalSettings.address}
                            onChange={(e) => handleInputChange('address', e.target.value)}
                            disabled={loading}
                            rows={4}
                            icon="📍"
                          />

                          <FormField
                            label="Website"
                            type="url"
                            placeholder="https://www.hospital.com"
                            value={hospitalSettings.website}
                            onChange={(e) => handleInputChange('website', e.target.value)}
                            disabled={loading}
                            icon="🌐"
                          />
                        </div>
                      </div>

                      {/* Action Buttons for Edit Mode */}
                      <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4 pt-6 border-t border-slate-200/50">
                        {hasData && (
                          <button 
                            className="bg-gradient-to-r from-slate-500 to-gray-600 text-white py-4 px-8 rounded-2xl hover:from-slate-600 hover:to-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 flex items-center space-x-3 font-semibold text-lg min-w-[140px] justify-center"
                            onClick={handleCancelEdit}
                            disabled={loading}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span>Cancel</span>
                          </button>
                        )}
                        <button 
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 px-8 rounded-2xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 flex items-center space-x-3 font-semibold text-lg min-w-[160px] justify-center"
                          onClick={handleSaveSettings}
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Save Changes</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* First Time Setup Message */}
                  {!hasData && !isEditMode && (
                    <div className="text-center py-16">
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4">
                        No Hospital Information Found
                      </h3>
                      <p className="text-slate-600 text-lg font-light mb-8 max-w-md mx-auto">
                        Set up your hospital's basic information to get started with the healthcare management system.
                      </p>
                      <button
                        onClick={handleEditClick}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 flex items-center space-x-3 mx-auto shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 font-semibold text-lg"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span>Add Hospital Information</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Info Card Component
const InfoCard = ({ label, value, icon, gradient, multiline = false, isLink = false }) => (
  <div className="bg-gradient-to-br from-white/80 to-blue-50/40 rounded-2xl p-6 border-2 border-white/50 hover:border-blue-200/60 hover:shadow-xl transition-all duration-500 backdrop-blur-sm transform hover:-translate-y-1">
    <div className="flex items-start space-x-4">
      <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
        <span className="text-xl text-white">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-slate-600 mb-2 uppercase tracking-wide">{label}</div>
        {isLink && value ? (
          <a 
            href={value} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-lg font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-200 break-all"
          >
            {value}
          </a>
        ) : (
          <div className={`text-lg font-bold text-slate-800 ${multiline ? 'whitespace-pre-line' : 'truncate'}`}>
            {value}
          </div>
        )}
      </div>
    </div>
  </div>
);

// Enhanced Form Field Component
const FormField = ({ label, type, placeholder, value, onChange, disabled, required = false, icon, rows }) => (
  <div className="space-y-3">
    <label className="block text-lg font-semibold text-slate-700 mb-3">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <div className="absolute top-4 left-4 pointer-events-none">
        <span className="text-xl">{icon}</span>
      </div>
      {type === 'textarea' ? (
        <textarea 
          className={`w-full pl-12 pr-4 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm placeholder-slate-400 text-slate-700 font-medium resize-none ${
            disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-300'
          }`}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      ) : (
        <input 
          type={type}
          className={`w-full pl-12 pr-4 py-4 border-2 border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm placeholder-slate-400 text-slate-700 font-medium ${
            disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-300'
          }`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      )}
    </div>
  </div>
);

export default Settings;