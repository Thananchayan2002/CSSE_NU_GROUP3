export const APPOINTMENT_TYPES = [
  { value: 'consultation', label: 'Consultation', color: 'bg-blue-500' },
  { value: 'checkup', label: 'Check-up', color: 'bg-green-500' },
  { value: 'follow-up', label: 'Follow-up', color: 'bg-yellow-500' },
  { value: 'emergency', label: 'Emergency', color: 'bg-red-500' },
  { value: 'surgery', label: 'Surgery', color: 'bg-purple-500' }
];

export const DEFAULT_WORKING_HOURS = {
  Monday: { start: '09:00', end: '17:00', enabled: true, lunchStart: '12:00', lunchEnd: '13:00', hasLunch: true },
  Tuesday: { start: '09:00', end: '17:00', enabled: true, lunchStart: '12:00', lunchEnd: '13:00', hasLunch: true },
  Wednesday: { start: '09:00', end: '17:00', enabled: true, lunchStart: '12:00', lunchEnd: '13:00', hasLunch: true },
  Thursday: { start: '09:00', end: '17:00', enabled: true, lunchStart: '12:00', lunchEnd: '13:00', hasLunch: true },
  Friday: { start: '09:00', end: '17:00', enabled: true, lunchStart: '12:00', lunchEnd: '13:00', hasLunch: true },
  Saturday: { start: '09:00', end: '13:00', enabled: true, lunchStart: '', lunchEnd: '', hasLunch: false },
  Sunday: { start: '09:00', end: '17:00', enabled: false, lunchStart: '', lunchEnd: '', hasLunch: false }
};