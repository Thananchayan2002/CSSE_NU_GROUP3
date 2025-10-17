import React from "react";
import { getCurrentUser } from "../../utils/auth";

const StaffDashboard = () => {
  const user = getCurrentUser();

  // Generate test ID card with dummy data
  const generateTestIDCard = async () => {
    try {
      // Dummy patient data
      const dummyPatientData = {
        fullName: "John Doe Smith",
        patientId: "PAT12345678",
        bloodGroup: "O+",
        nicNumber: "199512345678",
        contactNumber: "+94 77 123 4567",
        email: "john.doe@email.com",
        profileImage: null // No image for test
      };

      // Dummy QR code URL (using a test QR code)
      const testQRText = `Email: ${dummyPatientData.email}\nNIC: ${dummyPatientData.nicNumber}\nPatient ID: ${dummyPatientData.patientId}\nName: ${dummyPatientData.fullName}`;
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(testQRText)}`;

      await generateTestQRCardImage(qrCodeUrl, dummyPatientData);
      
    } catch (error) {
      console.error('Error generating test ID card:', error);
      alert('Failed to generate test ID card');
    }
  };

  // Test ID Card Generation Function
  // Test ID Card Generation Function
const generateTestQRCardImage = async (qrCodeUrl, patientData) => {
  // Create a canvas element (horizontal ID card format)
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // --- Adjusted canvas size (to match all coordinates used) ---
  canvas.width = 800;
  canvas.height = 380;
  
  // White background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Outer border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  
  // Header section with gradient
  const headerGradient = ctx.createLinearGradient(0, 10, 0, 90);
  headerGradient.addColorStop(0, '#1E40AF');
  headerGradient.addColorStop(1, '#3B82F6');
  ctx.fillStyle = headerGradient;
  ctx.fillRect(10, 10, canvas.width - 20, 80);
  
  // Hospital name (top-left)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('CITY GENERAL HOSPITAL', 30, 45);
  
  // Healthcare system subtitle
  ctx.font = 'bold 14px Arial';
  ctx.fillText('HEALTHCARE SYSTEM', 30, 70);
  
  // Card type (top-right) — adjusted position
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('PATIENT IDENTIFICATION CARD', canvas.width - 30, 55);
  
  // Load QR code image
  const qrImg = new Image();
  qrImg.crossOrigin = 'anonymous';

  return new Promise((resolve, reject) => {
    qrImg.onload = () => {
      // --- Patient photo section ---
      const photoX = 35;
      const photoY = 110;
      const photoWidth = 130;
      const photoHeight = 160;
      
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(photoX, photoY, photoWidth, photoHeight);
      
      // Placeholder avatar
      ctx.fillStyle = '#6B7280';
      ctx.font = '70px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('👤', photoX + photoWidth / 2, photoY + photoHeight / 2 + 20);
      
      // Border
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 3;
      ctx.strokeRect(photoX, photoY, photoWidth, photoHeight);
      
      // Photo label
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '12px Arial';
      ctx.fillText('PHOTO', photoX + photoWidth / 2, photoY + photoHeight + 15);

      // --- Patient info section ---
      const infoStartX = 200;
      const infoStartY = 130;
      const lineHeight = 35;
      ctx.textAlign = 'left';
      
      // ID
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('ID:', infoStartX, infoStartY);
      ctx.font = '18px Arial';
      ctx.fillText(patientData.patientId, infoStartX + 60, infoStartY);
      
      // Name
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Name:', infoStartX, infoStartY + lineHeight);
      ctx.font = '18px Arial';
      const nameText = patientData.fullName;
      const maxNameLength = 25;
      const displayName = nameText.length > maxNameLength ? nameText.substring(0, maxNameLength) + '...' : nameText;
      ctx.fillText(displayName, infoStartX + 70, infoStartY + lineHeight);
      
      // NIC
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('NIC:', infoStartX, infoStartY + lineHeight * 2);
      ctx.font = '16px Arial';
      ctx.fillText(patientData.nicNumber, infoStartX + 60, infoStartY + lineHeight * 2);
      
      // Blood Group
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Blood Group:', infoStartX, infoStartY + lineHeight * 3);
      ctx.fillStyle = '#DC2626';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(patientData.bloodGroup, infoStartX + 130, infoStartY + lineHeight * 3);
      
      // Contact
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Contact:', infoStartX, infoStartY + lineHeight * 4);
      ctx.fillStyle = '#374151';
      ctx.font = '16px Arial';
      ctx.fillText(patientData.contactNumber, infoStartX + 90, infoStartY + lineHeight * 4);

      // --- QR section ---
      const qrX = 560;
      const qrY = 110;
      const qrSize = 150;
      
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(qrX, qrY, qrSize, qrSize);
      
      ctx.drawImage(qrImg, qrX + 10, qrY + 10, qrSize - 20, qrSize - 20);
      
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 3;
      ctx.strokeRect(qrX, qrY, qrSize, qrSize);
      
      ctx.fillStyle = '#1E40AF';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN FOR VERIFICATION', qrX + qrSize / 2, qrY + qrSize + 18);
      
      // --- Footer (perfectly centered) ---
      const footerHeight = 40;
      const footerY = canvas.height - footerHeight - 10;
      ctx.fillStyle = '#1E40AF';
      ctx.fillRect(10, footerY, canvas.width - 20, footerHeight);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        'Emergency Contact: +94 XXX XXX XXXX | www.healthcaresystem.lk',
        canvas.width / 2,
        footerY + footerHeight / 2
      );
      
      // --- Save image ---
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `test-patient-id-card.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        resolve();
      }, 'image/png');
    };
    
    qrImg.onerror = () => reject(new Error('Failed to load QR code image'));
    qrImg.src = qrCodeUrl;
  });
};


  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  } 

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user.displayName}!
            </h1>
            <p className="text-purple-100 text-lg">
              {user.role} • {user.department}
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
        </div>
      </div>


      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Today's Tasks</p>
              <p className="text-2xl font-semibold text-gray-900">8</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Appointments</p>
              <p className="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Messages</p>
              <p className="text-2xl font-semibold text-gray-900">3</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Hours Today</p>
              <p className="text-2xl font-semibold text-gray-900">6.5</p>
            </div>
          </div>
        </div>
      </div>

      {/* Staff Information */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Staff Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Name:</span>
            <p className="text-gray-600 mt-1">{user.displayName}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Email:</span>
            <p className="text-gray-600 mt-1">{user.email}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Role:</span>
            <p className="text-gray-600 mt-1 capitalize">{user.role}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Employee ID:</span>
            <p className="text-gray-600 mt-1">{user.employeeId}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Department:</span>
            <p className="text-gray-600 mt-1">{user.department}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;