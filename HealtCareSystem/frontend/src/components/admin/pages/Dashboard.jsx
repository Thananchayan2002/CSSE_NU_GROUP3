import React, { useState, useEffect } from "react";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeStaff: 0,
    todayAppointments: 0,
    emergencyCases: 0,
  });
  const [loading, setLoading] = useState(true);
  const [timeNow, setTimeNow] = useState(new Date().toLocaleTimeString());

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    fetchStats();
  }, []);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeNow(new Date().toLocaleTimeString());
    }, 1000);

    // Cleanup timer on component unmount
    return () => clearInterval(timer);
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [patientsRes, staffRes, appointmentsRes] = await Promise.all([
        fetch("http://localhost:5000/api/patients", { headers }),
        fetch("http://localhost:5000/api/staff", { headers }),
        fetch("http://localhost:5000/api/appointments", { headers }),
      ]);

      const patientsData = await patientsRes.json();
      const staffData = await staffRes.json();
      const appointmentsData = await appointmentsRes.json();

      const today = new Date().toISOString().split("T")[0];

      const todayAppointments =
        appointmentsData?.data?.filter(
          (apt) => apt.appointmentDate?.startsWith(today)
        ).length || 0;

      const emergencyCases =
        appointmentsData?.data?.filter(
          (apt) => apt.appointmentType === "Emergency" && apt.status !== "Completed"
        ).length || 0;

      setStats({
        totalPatients: patientsData?.data?.length || 0,
        activeStaff:
          staffData?.data?.filter((s) => s.status === "Active").length || 0,
        todayAppointments,
        emergencyCases,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.displayName || "Administrator"}!</h1>
              <p className="text-blue-100 text-lg">Here's what's happening at your healthcare facility today.</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-200 mb-1">Current Time</div>
              <div className="text-2xl font-bold">{timeNow}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Patients */}
        <StatCard
          title="Total Patients"
          value={loading ? "..." : stats.totalPatients}
          color="blue"
          iconPath="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
          gradient="from-blue-500 to-cyan-500"
        />

        {/* Active Staff */}
        <StatCard
          title="Active Staff"
          value={loading ? "..." : stats.activeStaff}
          color="green"
          iconPath="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          gradient="from-emerald-500 to-teal-500"
        />

        {/* Today's Appointments */}
        <StatCard
          title="Today's Appointments"
          value={loading ? "..." : stats.todayAppointments}
          color="yellow"
          iconPath="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v16a2 2 0 002 2z"
          gradient="from-amber-500 to-orange-500"
        />

        {/* Emergency Cases */}
        <StatCard
          title="Emergency Cases"
          value={loading ? "..." : stats.emergencyCases}
          color="red"
          iconPath="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 14.5c-.77.833.192 2.5 1.732 2.5z"
          gradient="from-red-500 to-pink-500"
        />
      </div>

      {/* Admin Information */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-200/50 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100/50 to-indigo-100/50 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-100/50 to-pink-100/50 rounded-full translate-y-12 -translate-x-12"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Admin Information</h2>
              <p className="text-slate-600">Your account details and system access</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoItem label="Full Name" value={user?.displayName} icon="👤" />
            <InfoItem label="Email Address" value={user?.email} icon="📧" />
            <InfoItem label="Role" value={user?.role} capitalize icon="🎭" />
            <InfoItem label="Employee ID" value={user?.employeeId || "N/A"} icon="🆔" />
            <InfoItem label="Department" value={user?.department || "Administration"} icon="🏢" />
            <InfoItem label="Work Schedule" value={user?.workSchedule || "Full-time"} icon="⏰" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-200/50 p-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Quick Actions</h2>
            <p className="text-slate-600">Common administrative tasks</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            title="Add Doctor"
            description="Register new medical staff"
            icon="👨‍⚕️"
            href="/admin/add-doctor"
            color="from-blue-500 to-cyan-500"
          />
          <QuickActionCard
            title="Add Staff"
            description="Register new hospital staff"
            icon="👥"
            href="/admin/add-staff"
            color="from-emerald-500 to-teal-500"
          />
          <QuickActionCard
            title="View Appointments"
            description="Manage patient appointments"
            icon="📅"
            href="/admin/appointments"
            color="from-purple-500 to-pink-500"
          />
          <QuickActionCard
            title="System Settings"
            description="Configure system preferences"
            icon="⚙️"
            href="/admin/settings"
            color="from-slate-500 to-gray-500"
          />
        </div>
      </div>
    </div>
  );
};

// Enhanced Stat Card Component
const StatCard = ({ title, value, color, iconPath, gradient }) => (
  <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/50 p-6 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
    {/* Background gradient */}
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
    
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg`}>
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPath} />
          </svg>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-slate-500">{title}</div>
          <div className="text-3xl font-bold text-slate-800">{value}</div>
        </div>
      </div>
      
      {/* Progress indicator */}
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div className={`h-2 bg-gradient-to-r ${gradient} rounded-full transition-all duration-1000`} style={{width: `${Math.min((value / 100) * 100, 100)}%`}}></div>
      </div>
    </div>
  </div>
);

// Enhanced Info Item Component
const InfoItem = ({ label, value, capitalize = false, icon }) => (
  <div className="bg-gradient-to-r from-slate-50/50 to-blue-50/30 rounded-xl p-4 border border-slate-200/50 hover:shadow-md transition-all duration-200">
    <div className="flex items-center space-x-3">
      <div className="text-2xl">{icon}</div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-slate-600 mb-1">{label}</div>
        <div className={`text-slate-800 font-medium ${capitalize ? "capitalize" : ""}`}>
          {value || "N/A"}
        </div>
      </div>
    </div>
  </div>
);

// Quick Action Card Component
const QuickActionCard = ({ title, description, icon, href, color }) => (
  <a
    href={href}
    className="block bg-gradient-to-r from-slate-50/50 to-blue-50/30 rounded-xl p-6 border border-slate-200/50 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
  >
    <div className="flex items-center space-x-4">
      <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300`}>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-slate-800 group-hover:text-slate-900 transition-colors duration-200">{title}</h3>
        <p className="text-sm text-slate-600 group-hover:text-slate-700 transition-colors duration-200">{description}</p>
      </div>
    </div>
  </a>
);

export default Dashboard;
