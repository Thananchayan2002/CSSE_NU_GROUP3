import React from 'react';
import { formatLocalDate } from '../utils/timeUtils';

const BookingForm = ({
  showBookingForm,
  setShowBookingForm,
  form,
  departments,
  doctors,
  selectedDoctorObj,
  doctorScheduleEntries,
  doctorAppointmentsList,
  getWorkingHoursForDate,
  isSlotAvailable,
  isSlotWithinWorkingHours,
  formatTime,
  handleChange,
  handleSubmit,
  loading
}) => {
  if (!showBookingForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-40" onClick={() => setShowBookingForm(false)} />
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-white rounded-xl shadow-2xl p-6 m-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Book an Appointment</h2>
          <button onClick={() => setShowBookingForm(false)} className="text-gray-500 hover:text-gray-800">Close</button>
        </div>
        <div className="overflow-y-auto max-h-[72vh] pr-2">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Department</option>
                {departments.map(dep => (
                  <option key={dep._id} value={dep.name}>{dep.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Doctor <span className="text-red-500">*</span>
              </label>
              <select
                name="doctor"
                value={form.doctor}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={!form.department}
              >
                <option value="">Select Doctor</option>
                {doctors.length === 0 && form.department ? (
                  <option disabled>No doctors available in this department</option>
                ) : (
                  doctors.map(doc => (
                    <option key={doc._id} value={doc.name}>
                      Dr. {doc.name} - {doc.specialization}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date <span className="text-red-500">*</span>
              </label>
              <select
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!selectedDoctorObj || !doctorScheduleEntries.length}
              >
                  <option value="">{!selectedDoctorObj ? "Select a doctor first" : doctorScheduleEntries.length === 0 ? "Loading schedule..." : "Select date"}</option>
                {(() => {
                  const days = [];
                  const base = new Date(); base.setHours(0,0,0,0);
                  for (let i = 0; i < 7; i++) {
                    const d = new Date(base); d.setDate(base.getDate() + i);
                    const ds = formatLocalDate(d);
                    const wh = getWorkingHoursForDate(ds);
                    if (!wh || !wh.enabled) continue;
                    days.push({ iso: ds, label: `${ds} (${d.toLocaleDateString()})` });
                  }
                  return days.map(d => (
                    <option key={d.iso} value={d.iso}>{d.label}</option>
                  ));
                })()}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              {selectedDoctorObj ? (
                (() => {
                  const wh = getWorkingHoursForDate(form.date);
                  if (!form.date) return <div className="text-sm text-gray-500">Select a date to see doctor's availability.</div>;
                  if (!wh || !wh.enabled) {
                    return null; // Don't show error message as the date shouldn't be selectable
                  }
                  return (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-gray-700 font-medium">Working hours</div>
                          <div className="text-sm text-gray-900">{wh.start} - {wh.end}</div>
                        </div>
                        <div>
                          {wh.hasLunch && wh.lunchStart && wh.lunchEnd ? (
                            <div className="text-sm text-orange-700">Lunch: {wh.lunchStart} - {wh.lunchEnd}</div>
                          ) : (
                            <div className="text-sm text-gray-500">No lunch break</div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-sm font-medium text-gray-700">Booked slots on {form.date}:</div>
                        {doctorAppointmentsList.filter(a => a.date === form.date).length === 0 ? (
                          <div className="text-sm text-green-700">No confirmed appointments</div>
                        ) : (
                          <ul className="list-disc pl-5 text-sm text-gray-700 mt-1">
                            {doctorAppointmentsList.filter(a => a.date === form.date).map((a) => (
                              <li key={a.id}>{formatTime(a.time)} - {formatTime(a.end)}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-sm text-gray-500">Select a doctor to view availability.</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="patientName"
                value={form.patientName}
                onChange={handleChange}
                required
                placeholder="Full name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="patientPhone"
                value={form.patientPhone}
                onChange={handleChange}
                required
                placeholder="Contact number"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="patientAge"
                value={form.patientAge}
                onChange={handleChange}
                required
                min="1"
                max="120"
                placeholder="Age"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Emergency Contact
              </label>
              <input
                type="tel"
                name="emergencyContact"
                value={form.emergencyContact}
                onChange={handleChange}
                placeholder="Emergency contact number"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Visit <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                required
                placeholder="Brief reason for appointment"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Symptoms
              </label>
              <textarea
                name="symptoms"
                value={form.symptoms}
                onChange={handleChange}
                rows={3}
                placeholder="Describe your symptoms (optional)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Details
              </label>
              <textarea
                name="additionalDetails"
                value={form.additionalDetails}
                onChange={handleChange}
                rows={3}
                placeholder="Any other information (medications, allergies, etc.)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-green-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;