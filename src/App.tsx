import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './AppContext';
import { Toaster } from 'react-hot-toast';

// Component Imports
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ProtectedRoute } from './components/ProtectedRoute';

// Page Imports
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { DoctorManagement } from './pages/DoctorManagement';
import { TestManagement } from './pages/TestManagement';
import { TestAppointments } from './pages/TestAppointments';
import { DoctorAppointments } from './pages/DoctorAppointments';
import { ReportsAnalytics } from './pages/ReportsAnalytics';
import { SettingsAudit } from './pages/SettingsAudit';
import { DoctorDashboard } from './pages/DoctorDashboard';

// Root redirect handler
const RootRedirect: React.FC = () => {
  const { user } = useApp();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Navigate 
      to={user.role === 'Administrative' ? '/admin/dashboard' : '/doctor/dashboard'} 
      replace 
    />
  );
};

// Layout Shell for Authorized Users
interface LayoutProps {
  title: string;
  role: 'Administrative' | 'Doctor';
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ title, role, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ProtectedRoute allowedRole={role}>
      <div className="flex h-screen bg-gray-50 overflow-hidden font-sans antialiased text-charcoal">
        
        {/* Left Sidebar Navigation */}
        <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* Top Sticky Header */}
          <Header title={title} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
          
          {/* Dynamic Component Page Frame */}
          <main className="flex-1 overflow-y-auto bg-gray-50/50">
            {children}
          </main>
          
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default function App() {
  return (
    <AppProvider>
      
      {/* Toast notifications container */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            fontSize: '12px',
            borderRadius: '10px',
            background: '#232323',
            color: '#fff',
          }
        }}
      />

      <BrowserRouter>
        <Routes>
          {/* Public Auth Gateway */}
          <Route path="/login" element={<Login />} />

          {/* Admin Protected Routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <Layout title="Operations Control Panel" role="Administrative">
                <AdminDashboard />
              </Layout>
            } 
          />
          <Route 
            path="/admin/doctors" 
            element={
              <Layout title="Physician Directory" role="Administrative">
                <DoctorManagement />
              </Layout>
            } 
          />
          <Route 
            path="/admin/tests" 
            element={
              <Layout title="Diagnostics Catalog Manager" role="Administrative">
                <TestManagement />
              </Layout>
            } 
          />
          <Route 
            path="/admin/test-appointments" 
            element={
              <Layout title="Diagnostic Test Bookings" role="Administrative">
                <TestAppointments />
              </Layout>
            } 
          />
          <Route 
            path="/admin/doctor-appointments" 
            element={
              <Layout title="OPD Doctor Consulting Queues" role="Administrative">
                <DoctorAppointments />
              </Layout>
            } 
          />
          <Route 
            path="/admin/reports" 
            element={
              <Layout title="Operational Analytics Suite" role="Administrative">
                <ReportsAnalytics />
              </Layout>
            } 
          />
          <Route 
            path="/admin/settings" 
            element={
              <Layout title="Portal Settings & Compliance Logs" role="Administrative">
                <SettingsAudit />
              </Layout>
            } 
          />

          {/* Doctor Protected Routes */}
          <Route 
            path="/doctor/dashboard" 
            element={
              <Layout title="Clinical OPD Consultation Desk" role="Doctor">
                <DoctorDashboard />
              </Layout>
            } 
          />

          {/* Fallbacks & Defaults */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      
    </AppProvider>
  );
}
