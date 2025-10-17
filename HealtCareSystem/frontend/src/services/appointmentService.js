const API_URL = 'http://localhost:5000/api/appointments';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const getAllAppointments = async () => {
  const response = await fetch(API_URL, {
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error('Failed to fetch appointments');
  return response.json();
};

export const updateAppointmentStatus = async (id, status) => {
  const response = await fetch(`${API_URL}/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeader(),
    body: JSON.stringify({ status })
  });
  if (!response.ok) throw new Error('Failed to update appointment status');
  return response.json();
};

export const getAppointmentById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error('Failed to fetch appointment');
  return response.json();
};
