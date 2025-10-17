import React from 'react';

const IdentityVerification = ({ formData, imagePreviews, handleChange, handleImageUpload }) => {
  return (
    <div className="relative">
      <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-green-500 to-blue-500 rounded-full"></div>
      <div className="ml-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-600 font-semibold text-sm">2</span>
          </div>
          Identity & Verification
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <label htmlFor="nicNumber" className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
              </svg>
              National Identity Card (NIC) Number *
            </label>
            <input
              type="text"
              id="nicNumber"
              name="nicNumber"
              value={formData.nicNumber}
              onChange={handleChange}
              required
              placeholder="e.g., 200012345678 or 991234567V"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            />
          </div>

          <div>
            <label htmlFor="nicFrontImage" className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              NIC Front Image *
            </label>
            <div className="space-y-3">
              <input
                type="file"
                id="nicFrontImage"
                name="nicFrontImage"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'nicFront')}
                required
                className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-400 bg-white/50 backdrop-blur-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {imagePreviews.nicFront && (
                <div className="mt-3 p-4 bg-gray-50 rounded-xl border">
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                  <img src={imagePreviews.nicFront} alt="NIC Front Preview" className="h-40 w-auto border-2 border-gray-200 rounded-lg shadow-sm" />
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="nicBackImage" className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              NIC Back Image *
            </label>
            <div className="space-y-3">
              <input
                type="file"
                id="nicBackImage"
                name="nicBackImage"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'nicBack')}
                required
                className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-400 bg-white/50 backdrop-blur-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {imagePreviews.nicBack && (
                <div className="mt-3 p-4 bg-gray-50 rounded-xl border">
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                  <img src={imagePreviews.nicBack} alt="NIC Back Preview" className="h-40 w-auto border-2 border-gray-200 rounded-lg shadow-sm" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdentityVerification;