import React from 'react';

const Toast = ({ toast }) => {
  if (!toast) return null;

  return (
    <div className="fixed top-6 right-6 z-[9999] pointer-events-auto">
      <div className={`px-4 py-3 rounded-lg shadow-lg text-white ${
        toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'
      }`}>
        {toast.message}
      </div>
    </div>
  );
};

export default Toast;