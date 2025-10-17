import React from "react";
import { Outlet } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import StaffTopBar from "./StaffTopBar";

const StaffLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar - Fixed width */}
      <div className="w-64 flex-shrink-0">
        <StaffSidebar />
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <StaffTopBar />
        
        {/* Main Content Area - This is where child routes will render */}
        <main className="flex-1 p-6 bg-gray-50 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default StaffLayout;