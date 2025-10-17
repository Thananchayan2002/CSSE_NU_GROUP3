import React from 'react';

const Toast = ({ type, text }) => {
  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 text-green-800 border border-green-200';
      case 'error':
        return 'bg-red-50 text-red-800 border border-red-200';
      default:
        return 'bg-gray-50 text-gray-800 border border-gray-200';
    }
  };

  return (
    <div className={`max-w-sm w-full px-4 py-3 rounded shadow-lg text-sm font-medium ${getToastStyles()}`}>
      {text}
    </div>
  );
};

export default Toast;