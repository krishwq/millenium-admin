import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';
import toast from 'react-hot-toast';
import { KeyRound, Lock, ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: 'Administrative' | 'Doctor';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRole }) => {
  const { user, changePassword } = useApp();
  const location = useLocation();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    // Redirect to login if unauthenticated
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    toast.error('Unauthorized access. Redirected to authorized dashboard.');
    return <Navigate to={user.role === 'Administrative' ? '/admin/dashboard' : '/doctor/dashboard'} replace />;
  }

  // Mandatory Password Change Flow on Doctor's first login
  if (user.role === 'Doctor' && user.isFirstLogin) {
    const handleForceChange = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newPassword || newPassword.length < 6) {
        toast.error('Password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        toast.error('Passwords do not match.');
        return;
      }
      
      setLoading(true);
      setTimeout(() => {
        changePassword(user.id, newPassword);
        toast.success('Password changed successfully! Welcome to your dashboard.');
        setLoading(false);
      }, 500);
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-gray-100 shadow-xl relative z-10">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <ShieldAlert size={24} />
            </div>
            <h2 className="font-display font-bold text-xl text-charcoal-900 tracking-tight">
              Mandatory Password Reset
            </h2>
            <p className="text-xs text-charcoal-400 mt-1.5">
              This is your first login using a temporary password. For security compliance, you must set a new secure password before proceeding.
            </p>
          </div>

          <form onSubmit={handleForceChange} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
                New Secure Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md focus:outline-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <KeyRound size={16} />
                  <span>Update Account Password</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
