export const formatLocalDate = (d) => {
  const dt = new Date(d);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
};

export const calculateEndTime = (startTime, durationMinutes) => {
  if (!startTime) return '';
  const [hours, minutes] = startTime.split(':').map(Number);
  const dt = new Date();
  dt.setHours(hours, minutes, 0, 0);
  dt.setMinutes(dt.getMinutes() + (durationMinutes || 30));
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

export const formatTime = (time) => {
  if (!time) return '';
  try {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return time;
  }
};

export const timeToMinutes = (timeStr) => {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

export const overlaps = (s1, e1, s2, e2) => Math.max(s1, s2) < Math.min(e1, e2);