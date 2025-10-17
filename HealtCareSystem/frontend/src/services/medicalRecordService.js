const API_URL = 'http://localhost:5000/api/medical-records';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const searchPatients = async (name) => {
  const response = await fetch(`${API_URL}/search/patients?name=${name}`, {
    headers: getAuthHeader()
  });
  return response.json();
};

export const getMedicalRecordsByPatient = async (patientId) => {
  const response = await fetch(`${API_URL}/patient/${patientId}`, {
    headers: getAuthHeader()
  });
  return response.json();
};

export const createMedicalRecord = async (data) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify(data)
  });
  return response.json();
};

export const updateMedicalRecord = async (id, data) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeader(),
    body: JSON.stringify(data)
  });
  return response.json();
};

export const deleteMedicalRecord = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
  return response.json();
};

export const getDepartments = async () => {
  const response = await fetch(`${API_URL}/departments`, {
    headers: getAuthHeader()
  });
  return response.json();
};

export const getDoctorsByDepartment = async (department) => {
  const response = await fetch(`${API_URL}/doctors?department=${department}`, {
    headers: getAuthHeader()
  });
  return response.json();
};
