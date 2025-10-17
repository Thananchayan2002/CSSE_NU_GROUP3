import React from 'react';

const ConfirmationDialog = ({ dialog, onClose, onConfirm }) => {
  if (!dialog.show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200/60">
        <div className="p-6 border-b border-slate-100 flex items-start space-x-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${dialog.tone === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
            {dialog.tone === 'success' ? (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{dialog.title}</h3>
            <p className="text-slate-600 mt-1 text-sm">{dialog.message}</p>
          </div>
        </div>
        <div className="p-4 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm"
          >
            {dialog.cancelText || 'Cancel'}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-white rounded-lg text-sm transition-colors ${dialog.tone === 'success' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
          >
            {dialog.confirmText || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
