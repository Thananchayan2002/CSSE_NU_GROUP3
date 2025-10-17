import React from 'react';
import PersonalInformation from './AddPatientForm/PersonalInformation';
import IdentityVerification from './AddPatientForm/IdentityVerification';
import MedicalSafetyInformation from './AddPatientForm/MedicalSafetyInformation';
import ProfileSystemUse from './AddPatientForm/ProfileSystemUse';
import LoginCredentials from './AddPatientForm/LoginCredentials';
import SubmitButton from './AddPatientForm/SubmitButton';

const AddPatientForm = ({
  formData,
  imagePreviews,
  loading,
  emailValidation,
  handleChange,
  handleImageUpload,
  handleEmailChange,
  handleSubmit
}) => {
  return (
    <form onSubmit={handleSubmit} className="p-8 space-y-12">
      {/* Personal Information */}
      <PersonalInformation
        formData={formData}
        emailValidation={emailValidation}
        handleChange={handleChange}
        handleEmailChange={handleEmailChange}
      />

      {/* Identity & Verification */}
      <IdentityVerification
        formData={formData}
        imagePreviews={imagePreviews}
        handleChange={handleChange}
        handleImageUpload={handleImageUpload}
      />

      {/* Medical / Safety Information */}
      <MedicalSafetyInformation
        formData={formData}
        handleChange={handleChange}
      />

      {/* Profile & System Use */}
      <ProfileSystemUse
        formData={formData}
        imagePreviews={imagePreviews}
        handleImageUpload={handleImageUpload}
      />

      {/* Login Credentials */}
      <LoginCredentials
        formData={formData}
        handleChange={handleChange}
      />

      {/* Submit Button */}
      <SubmitButton loading={loading} />
    </form>
  );
};

export default AddPatientForm;