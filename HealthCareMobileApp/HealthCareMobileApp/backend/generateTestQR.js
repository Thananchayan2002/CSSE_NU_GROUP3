// Simple script to generate test QR code data
const generateQRData = (patientId) => {
  const data = `PATIENT_${patientId}_${Date.now()}`;
  return Buffer.from(data).toString('base64');
};

// Generate test QR codes for sample patients
const testPatients = ['PAT30397610', 'PAT30397611'];

console.log('Test QR Code Data:');
console.log('==================');

testPatients.forEach(patientId => {
  const qrData = generateQRData(patientId);
  console.log(`Patient ID: ${patientId}`);
  console.log(`QR Data: ${qrData}`);
  console.log(`Decoded: ${Buffer.from(qrData, 'base64').toString()}`);
  console.log('---');
});

console.log('\nYou can use these QR data strings to test the mobile app QR scanner.');
console.log('Copy and paste the QR Data value when testing the scanner manually.');