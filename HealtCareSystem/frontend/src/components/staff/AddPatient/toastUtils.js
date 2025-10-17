import { useState, useEffect } from 'react';

// Simple toast hook for AddPatient component
export function useToast(duration = 4000) {
  const [toast, setToast] = useState({ show: false, type: '', message: '' });

  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => {
      setToast({ show: false, type: '', message: '' });
    }, duration);
    return () => clearTimeout(t);
  }, [toast, duration]);

  const showToast = (type, message) => {
    setToast({ show: true, type, message });
  };

  return [toast, showToast, setToast];
}

export default useToast;
