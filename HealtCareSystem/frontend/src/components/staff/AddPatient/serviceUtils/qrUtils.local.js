import jsPDF from 'jspdf';

export const generateQRCardImageLocal = async (qrCodeUrl, patientData, hospitalSettings = {}) => {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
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
    ctx.fillText((hospitalSettings.hospitalName || 'City General Hospital').toUpperCase(), 30, 45);

    // Healthcare system subtitle
    ctx.font = 'bold 14px Arial';
    ctx.fillText((hospitalSettings.healthcareSystem || 'Healthcare System').toUpperCase(), 30, 70);

    // Card type (top-right)
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText('PATIENT IDENTIFICATION CARD', canvas.width - 30, 55);

    // Load QR code image
    const qrImg = new Image();
    qrImg.crossOrigin = 'anonymous';

    return new Promise((resolve, reject) => {
      qrImg.onload = () => {
        // Patient info section
        const infoStartX = 50;
        const infoStartY = 130;
        const lineHeight = 35;
        ctx.textAlign = 'left';

        // ID
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('ID:', infoStartX, infoStartY);
        ctx.font = '18px Arial';
        ctx.fillText(patientData.patientId || '', infoStartX + 60, infoStartY);

        // Name
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Name:', infoStartX, infoStartY + lineHeight);
        ctx.font = '18px Arial';
        const nameText = patientData.fullName || '';
        const maxNameLength = 30;
        const displayName = nameText.length > maxNameLength ? nameText.substring(0, maxNameLength) + '...' : nameText;
        ctx.fillText(displayName, infoStartX + 70, infoStartY + lineHeight);

        // NIC
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('NIC:', infoStartX, infoStartY + lineHeight * 2);
        ctx.font = '16px Arial';
        ctx.fillText(patientData.nicNumber || '', infoStartX + 60, infoStartY + lineHeight * 2);

        // Blood Group
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Blood Group:', infoStartX, infoStartY + lineHeight * 3);
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(patientData.bloodGroup || '', infoStartX + 130, infoStartY + lineHeight * 3);

        // Contact
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Contact:', infoStartX, infoStartY + lineHeight * 4);
        ctx.fillStyle = '#374151';
        ctx.font = '16px Arial';
        ctx.fillText(patientData.contactNumber || '', infoStartX + 90, infoStartY + lineHeight * 4);

        // QR section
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

        // Footer
        const footerHeight = 40;
        const footerY = canvas.height - footerHeight - 10;
        ctx.fillStyle = '#1E40AF';
        ctx.fillRect(10, footerY, canvas.width - 20, footerHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          `Emergency Contact: ${hospitalSettings.emergencyContact || ''} | ${hospitalSettings.website || ''}`,
          canvas.width / 2,
          footerY + footerHeight / 2
        );

        // Save image
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          // Auto-download to mimic previous behavior
          const a = document.createElement('a');
          a.href = url;
          a.download = `patient-id-card-${patientData.patientId || 'unknown'}.png`;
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
  } catch (error) {
    console.error('generateQRCardImageLocal error', error);
    throw error;
  }
};

export default { generateQRCardImageLocal };
