import React from 'react';
import { DateService } from '../services/DateService';

const NavigationControls = ({ currentView, selectedDate, onViewChange, onDateNavigate, onToday }) => (
  <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center space-x-4">
        <div className="flex bg-gray-100 rounded-lg p-1">
          {['day', 'week'].map(view => (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className={`px-4 py-2 rounded-md font-medium transition-all duration-200 ${
                currentView === view
                  ? 'bg-green-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {view === 'day' ? 'Day View' : 'Week View'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button
          onClick={() => onDateNavigate(-1)}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div className="text-center">
          <div className="font-semibold text-gray-900">
            {currentView === 'day' 
              ? DateService.formatDisplayDate(selectedDate)
              : `Week of ${DateService.formatDisplayDate(DateService.getWeekDays(selectedDate)[0])}`
            }
          </div>
          <div className="text-sm text-gray-500">
            {currentView === 'day' ? 'Today' : 'This Week'}
          </div>
        </div>
        
        <button
          onClick={() => onDateNavigate(1)}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <button
        onClick={onToday}
        className="bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-all duration-200 font-medium"
      >
        Today
      </button>
    </div>
  </div>
);

export default NavigationControls;