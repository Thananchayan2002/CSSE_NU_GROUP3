export const calculateAge = (dob) => {
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

export const getVisitTypeBadge = (visitType) => {
  const styles = {
    'Emergency': 'bg-red-100 text-red-800 border border-red-200',
    'OPD': 'bg-blue-100 text-blue-800 border border-blue-200',
    'IPD': 'bg-purple-100 text-purple-800 border border-purple-200',
    'Follow-up': 'bg-green-100 text-green-800 border border-green-200'
  };
  return styles[visitType] || 'bg-gray-100 text-gray-800 border border-gray-200';
};

export const initialFormData = () => ({
  date: new Date().toISOString().split('T')[0],
  department: '',
  doctor: '',
  diagnosis: '',
  prescription: '',
  visitType: 'OPD',
  chiefComplaint: '',
  presentIllness: '',
  pastMedicalHistory: '',
  surgicalHistory: '',
  allergies: '',
  familyHistory: '',
  clinicalFindings: '',
  provisionalDiagnosis: '',
  finalDiagnosis: '',
  procedures: '',
  labTests: '',
  testResults: '',
  followUpAdvice: '',
  nextAppointment: '',
  additionalNotes: ''
});

export const visitTypes = ['OPD', 'IPD', 'Emergency', 'Follow-up'];