import jsPDF from 'jspdf';

export const generateDetailsPDFLocal = (patientData, originalFormData, hospitalSettings = {}) => {
  try {
    const pdf = new jsPDF();

    // Colors for styling
    const primaryColor = [30, 64, 175];
    const secondaryColor = [107, 114, 128];
    const accentColor = [59, 130, 246];

    // Hospital Header Section
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, 210, 35, 'F');

    // Hospital Logo/Icon area
    pdf.setFillColor(255, 255, 255);
    pdf.circle(25, 17.5, 8, 'F');
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(16);
    pdf.setFont(undefined, 'bold');
    pdf.text('H+', 22, 21);

    // Hospital Information
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont(undefined, 'bold');
    pdf.text(hospitalSettings.hospitalName || 'City General Hospital', 40, 15);

    pdf.setFontSize(12);
    pdf.setFont(undefined, 'normal');
    pdf.text(hospitalSettings.healthcareSystem || 'Healthcare System', 40, 22);

    pdf.setFontSize(10);
    pdf.text(`Phone: ${hospitalSettings.emergencyContact || ''}`, 40, 28);
    pdf.text(`Website: ${hospitalSettings.website || ''}`, 130, 28);

    // Document Title
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(20);
    pdf.setFont(undefined, 'bold');
    pdf.text('PATIENT REGISTRATION CERTIFICATE', 105, 50, { align: 'center' });

    // Decorative line
    pdf.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
    pdf.setLineWidth(1);
    pdf.line(20, 55, 190, 55);

    let yPosition = 70;
    const leftColumn = 25;
    const rightColumn = 110;
    const lineHeight = 8;

    // Registration Info Box
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(20, 62, 170, 25, 3, 3, 'F');
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(20, 62, 170, 25, 3, 3, 'S');

    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.setFontSize(10);
    pdf.text('Registration Date:', leftColumn, yPosition);
    pdf.text(new Date().toLocaleDateString(), leftColumn + 35, yPosition);

    pdf.text('Patient ID:', rightColumn, yPosition);
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFont(undefined, 'bold');
    pdf.text(patientData.patientId || 'N/A', rightColumn + 25, yPosition);

    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.setFont(undefined, 'normal');
    pdf.text('Registration Time:', leftColumn, yPosition + 8);
    pdf.text(new Date().toLocaleTimeString(), leftColumn + 35, yPosition + 8);

    pdf.text('Status:', rightColumn, yPosition + 8);
    pdf.setTextColor(34, 197, 94);
    pdf.setFont(undefined, 'bold');
    pdf.text('ACTIVE', rightColumn + 25, yPosition + 8);

    yPosition = 95;

    // Personal Information Section
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('PERSONAL INFORMATION', leftColumn, yPosition);

    // Section background
    pdf.setFillColor(249, 250, 251);
    pdf.roundedRect(20, yPosition + 5, 170, 55, 3, 3, 'F');
    pdf.setDrawColor(229, 231, 235);
    pdf.roundedRect(20, yPosition + 5, 170, 55, 3, 3, 'S');

    yPosition += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');

    const personalInfo = [
      ['Full Name:', patientData.fullName || 'N/A'],
      ['Date of Birth:', patientData.dateOfBirth ? new Date(patientData.dateOfBirth).toLocaleDateString() : 'N/A'],
      ['Gender:', patientData.gender || 'N/A'],
      ['Blood Group:', patientData.bloodGroup || 'N/A'],
      ['NIC Number:', patientData.nicNumber || 'N/A']
    ];

    personalInfo.forEach(([label, value], index) => {
      const x = index % 2 === 0 ? leftColumn : rightColumn;
      const y = yPosition + Math.floor(index / 2) * lineHeight;

      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      pdf.text(label, x, y);
      pdf.setFont(undefined, 'normal');
      pdf.setTextColor(0, 0, 0);
      pdf.text(value, x + 30, y);
    });

    yPosition += 30;

    // Contact Information Section
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('CONTACT INFORMATION', leftColumn, yPosition);

    // Section background
    pdf.setFillColor(249, 250, 251);
    pdf.roundedRect(20, yPosition + 5, 170, 35, 3, 3, 'F');
    pdf.setDrawColor(229, 231, 235);
    pdf.roundedRect(20, yPosition + 5, 170, 35, 3, 3, 'S');

    yPosition += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');

    const contactInfo = [
      ['Address:', patientData.address || 'N/A'],
      ['Phone:', patientData.contactNumber || 'N/A'],
      ['Email:', patientData.email || 'N/A']
    ];

    contactInfo.forEach(([label, value], index) => {
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      pdf.text(label, leftColumn, yPosition);
      pdf.setFont(undefined, 'normal');
      pdf.setTextColor(0, 0, 0);

      // Handle long text wrapping for address
      if (label === 'Address:' && value.length > 50) {
        const lines = pdf.splitTextToSize(value, 120);
        pdf.text(lines, leftColumn + 25, yPosition);
        yPosition += (lines.length - 1) * 5;
      } else {
        pdf.text(value, leftColumn + 25, yPosition);
      }
      yPosition += lineHeight;
    });

    yPosition += 10;

    // Medical Information Section
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('MEDICAL INFORMATION', leftColumn, yPosition);

    // Section background
    pdf.setFillColor(249, 250, 251);
    pdf.roundedRect(20, yPosition + 5, 170, 30, 3, 3, 'F');
    pdf.setDrawColor(229, 231, 235);
    pdf.roundedRect(20, yPosition + 5, 170, 30, 3, 3, 'S');

    yPosition += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');

    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.text('Allergies:', leftColumn, yPosition);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(0, 0, 0);
    pdf.text(patientData.allergies || 'None specified', leftColumn + 25, yPosition);

    yPosition += lineHeight;
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.text('Existing Conditions:', leftColumn, yPosition);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(0, 0, 0);
    pdf.text(patientData.existingConditions || 'None specified', leftColumn + 40, yPosition);

    yPosition += 20;

    // Login Credentials Section
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('LOGIN CREDENTIALS', leftColumn, yPosition);

    // Section background
    pdf.setFillColor(249, 250, 251);
    pdf.roundedRect(20, yPosition + 5, 170, 40, 3, 3, 'F');
    pdf.setDrawColor(229, 231, 235);
    pdf.roundedRect(20, yPosition + 5, 170, 40, 3, 3, 'S');

    yPosition += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');

    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.text('Email:', leftColumn, yPosition);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(0, 0, 0);
    pdf.text(patientData.email || 'N/A', leftColumn + 25, yPosition);

    yPosition += lineHeight;
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    pdf.text('Password:', leftColumn, yPosition);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(0, 0, 0);
    pdf.text(originalFormData?.password || 'N/A', leftColumn + 30, yPosition);

    // Footer Section
    yPosition = 270;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, yPosition, 210, 25, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 105, yPosition + 15, { align: 'center' });
    pdf.text(`Document ID: REG-${patientData.patientId || 'unknown'}-${Date.now()}`, 105, yPosition + 22, { align: 'center' });

    // Save the PDF
    pdf.save(`patient-registration-${patientData.patientId || 'unknown'}.pdf`);
  } catch (error) {
    console.error('generateDetailsPDFLocal error', error);
    throw error;
  }
};

export default { generateDetailsPDFLocal };
