import React from 'react';
import { DateService } from '../../services/DateService';

const WorkingHoursModal = ({ 
  show, 
  onClose, 
  workingHours, 
  onWorkingHoursChange, 
  onSaveSchedule, 
  savingSchedule 
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Working Hours & Schedule
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-6">
          {DateService.getOrderedDaysFromToday().map((day) => {
            const hours = workingHours[day] || { start: '09:00', end: '17:00', enabled: false, lunchStart: '', lunchEnd: '', hasLunch: false };
            return (
              <div key={day} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={hours.enabled}
                      onChange={(e) => onWorkingHoursChange({
                        ...workingHours,
                        [day]: { ...hours, enabled: e.target.checked }
                      })}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <h4 className="font-semibold text-gray-900">{day}</h4>
                  </div>
                  {!hours.enabled && (
                    <span className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded">Off Day</span>
                  )}
                </div>
                
                {hours.enabled && (
                  <div className="space-y-4">
                    {/* Working Hours */}
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center mb-2">
                        <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium text-blue-900">Working Hours</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="time"
                          value={hours.start}
                          onChange={(e) => onWorkingHoursChange({
                            ...workingHours,
                            [day]: { ...hours, start: e.target.value }
                          })}
                          className="text-sm px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <span className="text-blue-600 font-medium">to</span>
                        <input
                          type="time"
                          value={hours.end}
                          onChange={(e) => onWorkingHoursChange({
                            ...workingHours,
                            [day]: { ...hours, end: e.target.value }
                          })}
                          className="text-sm px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Lunch Break */}
                    <div className="bg-orange-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 3H3m4 10h10m0 0a2 2 0 11-4 0 2 2 0 014 0zM9 19a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <span className="text-sm font-medium text-orange-900">Lunch Break</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hours.hasLunch}
                          onChange={(e) => onWorkingHoursChange({
                            ...workingHours,
                            [day]: { ...hours, hasLunch: e.target.checked }
                          })}
                          className="rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                        />
                      </div>
                      {hours.hasLunch && (
                        <div className="flex items-center space-x-2">
                          <input
                            type="time"
                            value={hours.lunchStart}
                            onChange={(e) => onWorkingHoursChange({
                              ...workingHours,
                              [day]: { ...hours, lunchStart: e.target.value }
                            })}
                            className="text-sm px-3 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            placeholder="Start"
                          />
                          <span className="text-orange-600 font-medium">to</span>
                          <input
                            type="time"
                            value={hours.lunchEnd}
                            onChange={(e) => onWorkingHoursChange({
                              ...workingHours,
                              [day]: { ...hours, lunchEnd: e.target.value }
                            })}
                            className="text-sm px-3 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            placeholder="End"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="flex justify-end space-x-3 mt-8">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSaveSchedule}
            disabled={savingSchedule}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {savingSchedule ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkingHoursModal;