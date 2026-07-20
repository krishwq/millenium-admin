import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useApp } from '../AppContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, ShieldAlert, KeyRound, Mail, AlertTriangle, Eye, EyeOff } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, resetPasswordRequest } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<'Administrative' | 'Doctor'>('Administrative');
  const [showPassword, setShowPassword] = useState(false);
  
  // Rate-limiting state
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      userId: '',
      password: ''
    }
  });

  // Handle countdown if locked
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lockoutTimeLeft > 0) {
      setIsLocked(true);
      timer = setTimeout(() => {
        setLockoutTimeLeft(prev => prev - 1);
      }, 1000);
    } else {
      setIsLocked(false);
      if (failedAttempts >= 5) {
        setFailedAttempts(0); // Reset attempts after lock completes
      }
    }
    return () => clearTimeout(timer);
  }, [lockoutTimeLeft, failedAttempts]);

  // Handle role switch layout shift
  const handleRoleSwitch = (newRole: 'Administrative' | 'Doctor') => {
    setRole(newRole);
    reset(); // Clear input fields
  };

  const onSubmit = async (data: any) => {
    if (isLocked) {
      toast.error(`Form locked! Please wait ${lockoutTimeLeft}s before retrying.`);
      return;
    }

    try {
      const session = await login(role, data.userId, data.password);
      toast.success(`Welcome back, ${session.name}!`);
      
      // Redirect based on role
      if (session.role === 'Administrative') {
        navigate('/admin/dashboard');
      } else {
        navigate('/doctor/dashboard');
      }
    } catch (err: any) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      toast.error(err.message || 'Login failed.');

      if (nextAttempts >= 5) {
        setLockoutTimeLeft(30);
        setIsLocked(true);
        toast.error('Too many failed attempts! Form locked for 30 seconds.');
      }
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast.error('Please enter a valid email.');
      return;
    }
    setIsResetting(true);
    try {
      await resetPasswordRequest(resetEmail);
      toast.success(`Reset request forwarded to super-admin for ${resetEmail}`);
      setShowForgotModal(false);
      setResetEmail('');
    } catch (e) {
      toast.error('Request failed.');
    } finally {
      setIsResetting(false);
    }
  };

  // Determine styles dynamically based on role (Visual theme shift)
  const isAdmin = role === 'Administrative';
  const roleAccentColor = isAdmin ? 'text-primary border-primary' : 'text-blue-600 border-blue-600';
  const buttonBgColor = isAdmin 
    ? 'bg-primary hover:bg-primary-600 focus:ring-primary-100' 
    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-100';
  const cardGradient = isAdmin 
    ? 'from-primary-50/10 to-transparent' 
    : 'from-blue-50/10 to-transparent';

  return (
    <div className="min-h-screen flex items-center justify-center bg-surfaceAlt px-4 relative overflow-hidden">
      {/* Visual background accents */}
      <div className={`absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full filter blur-[120px] opacity-20 transition-all duration-1000 ${isAdmin ? 'bg-primary' : 'bg-blue-500'}`} />
      <div className={`absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full filter blur-[120px] opacity-20 transition-all duration-1000 ${isAdmin ? 'bg-primary-300' : 'bg-indigo-400'}`} />

      <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden relative z-10 transition-all duration-500">
        
        {/* Banner header */}
        <div className={`p-8 border-b border-gray-100 bg-gradient-to-b ${cardGradient} transition-all duration-500`}>
          <div className="text-center">
            <span className="font-display font-bold text-2xl tracking-tight text-charcoal-900 block">
              MILLENNIUM
            </span>
            <span className="text-xs font-bold text-primary tracking-widest uppercase">
              Diagnostic Centre
            </span>
            <p className="text-xs text-charcoal-400 mt-1 font-semibold">
              A Unit of Duckling Diagnostics Pvt. Ltd.
            </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          
          {/* Segmented Control Role Selector */}
          <div className="flex bg-gray-100 p-1 rounded-xl mb-8 relative">
            <button
              type="button"
              onClick={() => handleRoleSwitch('Administrative')}
              className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all duration-300 ${
                isAdmin 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-charcoal-400 hover:text-charcoal-800'
              }`}
            >
              Administrative Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('Doctor')}
              className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all duration-300 ${
                !isAdmin 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-charcoal-400 hover:text-charcoal-800'
              }`}
            >
              Authorized Doctor
            </button>
          </div>

          {/* Locked feedback */}
          {isLocked && (
            <div className="flex items-center gap-3 bg-red-50 text-red-700 border border-red-100 p-4 rounded-xl mb-6">
              <AlertTriangle className="flex-shrink-0" size={20} />
              <div className="text-sm">
                <span className="font-semibold">Security Lockout Active</span>
                <p className="text-xs mt-0.5">Too many failed attempts. Try again in {lockoutTimeLeft} seconds.</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-2">
                User ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                  <KeyRound size={18} />
                </span>
                <input
                  type="text"
                  disabled={isLocked}
                  placeholder={isAdmin ? 'e.g. ADMIN' : 'e.g. DOC-1024'}
                  {...register('userId', { required: 'User ID is required' })}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all"
                  style={{ '--tw-ring-color': isAdmin ? '#D6000020' : '#2563EB20' } as React.CSSProperties}
                />
              </div>
              {errors.userId && (
                <p className="text-xs text-danger font-semibold mt-1.5">{errors.userId.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className={`text-xs font-semibold hover:underline ${roleAccentColor}`}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  disabled={isLocked}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                  className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all"
                  style={{ '--tw-ring-color': isAdmin ? '#D6000020' : '#2563EB20' } as React.CSSProperties}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-charcoal-400 hover:text-charcoal-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-danger font-semibold mt-1.5">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLocked}
              className={`w-full py-3 text-sm font-semibold rounded-xl text-white shadow-lg transition-all focus:outline-none focus:ring-4 flex items-center justify-center gap-2 ${buttonBgColor}`}
            >
              {isSubmitting ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Lock size={16} />
                  <span>Authenticate Session</span>
                </>
              )}
            </button>
          </form>

          {/* Quick seeded credentials help notice */}
          <div className="mt-8 pt-6 border-t border-gray-100 bg-surfaceAlt/50 -mx-8 -mb-8 p-6 flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-400 flex items-center gap-1">
              <ShieldAlert size={12} className="text-amber-500" />
              Developer Seed Credentials
            </span>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-2.5 rounded-lg border border-gray-100">
                <p className="font-semibold text-primary">Admin</p>
                <p className="text-[11px] text-gray-500 font-mono">ID: <span className="font-semibold text-gray-800">ADMIN</span></p>
                <p className="text-[11px] text-gray-500 font-mono">Pwd: <span className="font-semibold text-gray-800">password</span></p>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-gray-100">
                <p className="font-semibold text-blue-600">Doctor</p>
                <p className="text-[11px] text-gray-500 font-mono">ID: <span className="font-semibold text-gray-800">DOC-1024</span></p>
                <p className="text-[11px] text-gray-500 font-mono">Pwd: <span className="font-semibold text-gray-800">password</span></p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4 text-primary">
              <Mail size={24} />
              <h3 className="font-display font-semibold text-lg text-charcoal-900">
                Reset Admin Account
              </h3>
            </div>
            <p className="text-sm text-charcoal-400 mb-5">
              Enter your registered organizational email. We will instantly route a security reset dispatch ticket to the diagnostic super-admin.
            </p>
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1.5">
                  Corporate Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="birkrishnendu@gmail.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-md hover:bg-primary-600 transition-colors flex items-center gap-2"
                >
                  {isResetting && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />}
                  <span>Forward Reset Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
