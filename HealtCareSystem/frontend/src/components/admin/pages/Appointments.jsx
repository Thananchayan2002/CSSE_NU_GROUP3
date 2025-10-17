import React, { useState, useEffect } from "react";
import { getAllAppointments, updateAppointmentStatus } from "../../../services/appointmentService";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await getAllAppointments();
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateAppointmentStatus(id, newStatus);
      fetchAppointments();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 border-amber-200',
      confirmed: 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 border-emerald-200',
      completed: 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-200',
      cancelled: 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200',
      rescheduled: 'bg-gradient-to-r from-purple-100 to-violet-100 text-purple-800 border-purple-200'
    };
    return colors[status] || 'bg-gradient-to-r from-slate-100 to-gray-100 text-slate-800 border-slate-200';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200',
      medium: 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200',
      high: 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-200',
      urgent: 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200'
    };
    return colors[priority] || 'bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200';
  };

  const isToday = (date) => {
    const today = new Date();
    const appointmentDate = new Date(date);
    return today.toDateString() === appointmentDate.toDateString();
  };

  const filteredAppointments = appointments.filter(apt => {
    if (filterDate && new Date(apt.date).toDateString() !== new Date(filterDate).toDateString()) return false;
    if (filterDepartment && apt.department !== filterDepartment) return false;
    if (filterStatus && apt.status !== filterStatus) return false;
    return true;
  });

  const todayAppointments = filteredAppointments.filter(apt => isToday(apt.date));
  const upcomingAppointments = filteredAppointments.filter(apt => !isToday(apt.date) && new Date(apt.date) > new Date());

  const stats = {
    total: todayAppointments.length,
    completed: appointments.filter(apt => apt.status === 'completed').length,
    pending: appointments.filter(apt => apt.status === 'pending').length,
    cancelled: appointments.filter(apt => apt.status === 'cancelled').length
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="inline-flex items-center space-x-2 text-slate-600">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading appointments...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Appointment Management</h1>
              <p className="text-indigo-100 text-lg">Manage and track all patient appointments</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-indigo-200 mb-1">Total Appointments</div>
              <div className="text-3xl font-bold">{appointments.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Today's Total"
          value={stats.total}
          gradient="from-blue-500 to-cyan-500"
          icon="📅"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          gradient="from-emerald-500 to-teal-500"
          icon="✅"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          gradient="from-amber-500 to-orange-500"
          icon="⏳"
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          gradient="from-red-500 to-pink-500"
          icon="❌"
        />
      </div>

      {/* Filters Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/50 p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Filter & Search</h2>
            <p className="text-slate-600">Refine your appointment view</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Filter by Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Filter by Department</label>
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            >
              <option value="">All Departments</option>
              {[...new Set(appointments.map(apt => apt.department))].map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Appointments */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/50 p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v16a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Today's Appointments</h3>
              <p className="text-slate-600">{todayAppointments.length} appointments scheduled</p>
            </div>
          </div>

          <div className="space-y-4">
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-slate-100 to-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-slate-500 font-medium">No appointments for today</p>
              </div>
            ) : (
              todayAppointments.map(apt => (
                <AppointmentCard
                  key={apt._id}
                  appointment={apt}
                  onStatusChange={handleStatusChange}
                  getStatusColor={getStatusColor}
                  getPriorityColor={getPriorityColor}
                />
              ))
            )}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/50 p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Upcoming Appointments</h3>
              <p className="text-slate-600">{upcomingAppointments.length} appointments scheduled</p>
            </div>
          </div>

          <div className="space-y-4">
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-slate-100 to-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-slate-500 font-medium">No upcoming appointments</p>
              </div>
            ) : (
              upcomingAppointments.slice(0, 5).map(apt => (
                <AppointmentCard
                  key={apt._id}
                  appointment={apt}
                  onStatusChange={handleStatusChange}
                  getStatusColor={getStatusColor}
                  getPriorityColor={getPriorityColor}
                  isUpcoming={true}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, gradient, icon }) => (
  <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/50 p-6 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
    
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-slate-500">{title}</div>
          <div className="text-3xl font-bold text-slate-800">{value}</div>
        </div>
      </div>
      
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div className={`h-2 bg-gradient-to-r ${gradient} rounded-full transition-all duration-1000`} style={{width: `${Math.min((value / 100) * 100, 100)}%`}}></div>
      </div>
    </div>
  </div>
);

// Appointment Card Component
const AppointmentCard = ({ appointment, onStatusChange, getStatusColor, getPriorityColor, isUpcoming = false }) => (
  <div className={`border rounded-2xl p-4 transition-all duration-200 hover:shadow-md ${getPriorityColor(appointment.priority)}`}>
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-semibold">
              {appointment.patientName?.charAt(0) || "P"}
            </span>
          </div>
          <div>
            <h4 className="font-semibold text-slate-800">{appointment.patientName}</h4>
            <p className="text-sm text-slate-600">{appointment.department} - {appointment.appointmentType}</p>
          </div>
        </div>
        
        <div className="space-y-1">
          <p className="text-sm text-blue-600 font-medium">{appointment.doctor} - {appointment.time}</p>
          {isUpcoming && (
            <p className="text-sm text-slate-500">{new Date(appointment.date).toLocaleDateString()}</p>
          )}
          {appointment.reason && (
            <p className="text-xs text-slate-500 mt-1">{appointment.reason}</p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-end space-y-2">
        <span className={`px-3 py-1 text-xs rounded-full border ${getStatusColor(appointment.status)}`}>
          {appointment.status}
        </span>
        {!isUpcoming && (
          <select
            value={appointment.status}
            onChange={(e) => onStatusChange(appointment._id, e.target.value)}
            className="px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        )}
      </div>
    </div>
  </div>
);

export default Appointments;