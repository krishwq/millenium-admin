import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../AppContext';
import { 
  LayoutDashboard, Stethoscope, TestTube, Calendar, 
  ClipboardList, FileText, Settings, LogOut, Menu, X, ShieldAlert 
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useApp();

  const handleLogout = () => {
    logout();
  };

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/doctors", label: "Doctor Management", icon: Stethoscope },
    { to: "/admin/tests", label: "Test Catalog", icon: TestTube },
    { to: "/admin/test-appointments", label: "Test Appointments", icon: ClipboardList },
    { to: "/admin/doctor-appointments", label: "Doctor Appointments", icon: Calendar },
    { to: "/admin/reports", label: "Reports & Analytics", icon: FileText },
    { to: "/admin/settings", label: "Settings & Audit", icon: Settings },
  ];

  const doctorLinks = [
    { to: "/doctor/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  ];

  const links = user?.role === 'Administrative' ? adminLinks : doctorLinks;

  const activeClass = "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 bg-primary text-white shadow-md shadow-primary-100";
  const inactiveClass = "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 text-charcoal-400 hover:bg-primary-50 hover:text-primary";

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 flex flex-col w-72 bg-white border-r border-gray-100 transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:h-screen
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header Branding */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-primary-50/20 to-transparent">
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg tracking-tight text-primary-900">
              MILLENNIUM
            </span>
            <span className="text-xs font-semibold text-primary uppercase tracking-widest leading-none">
              Diagnostic Centre
            </span>
            <span className="text-[9px] text-charcoal-400 mt-1">
              A Unit of Duckling Diagnostics Pvt. Ltd.
            </span>
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-1 rounded-md text-charcoal lg:hidden hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Badge Info */}
        <div className="p-4 mx-4 my-3 bg-charcoal-900 rounded-xl text-white shadow-inner flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center font-display font-semibold text-lg text-white">
            {user?.role === 'Administrative' ? 'A' : 'D'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-primary-300 font-semibold uppercase tracking-wider">
              {user?.role}
            </p>
            <p className="text-sm font-semibold truncate leading-tight text-white">
              {user?.name}
            </p>
            <p className="text-[10px] text-gray-400 truncate mt-0.5">
              ID: {user?.id}
            </p>
          </div>
        </div>

        {/* Scrollable Nav Area */}
        <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => {
                if (window.innerWidth < 1024) toggleSidebar();
              }}
              className={({ isActive }) => isActive ? activeClass : inactiveClass}
            >
              <link.icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer Area with Sign Out */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold text-danger hover:bg-primary-50 transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>
    </>
  );
};
