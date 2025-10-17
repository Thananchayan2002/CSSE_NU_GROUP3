import React from "react";
import { Outlet } from "react-router-dom";
import PatientSidebar from "./PatientSidebar";
import PatientTopBar from "./PatientTopBar";

const PatientLayout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <PatientSidebar />
      </div>
      
      {/* Main Content Area */}
      <div className="ms-8 flex-1 flex flex-col">
        {/* Top Bar */}
        <PatientTopBar />
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-cyan-50/30 to-blue-50/30">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientLayout;