import React from 'react';

const ProfileSystemUse = ({ formData, imagePreviews, handleImageUpload }) => {
  return (
    <div className="relative">
      <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
      <div className="ml-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-purple-600 font-semibold text-sm">4</span>
          </div>
          Profile & System Use
        </h3>
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label htmlFor="profileImage" className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Profile Image *
              <span className="text-xs text-gray-500 font-normal">(for staff verification)</span>
            </label>
            <div className="space-y-3">
              <input
                type="file"
                id="profileImage"
                name="profileImage"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'profile')}
                required
                className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 hover:border-purple-400 bg-white/50 backdrop-blur-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
              {imagePreviews.profile && (
                <div className="mt-3 p-4 bg-gray-50 rounded-xl border">
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                  <img src={imagePreviews.profile} alt="Profile Preview" className="h-40 w-40 object-cover border-2 border-gray-200 rounded-full shadow-sm" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSystemUse;