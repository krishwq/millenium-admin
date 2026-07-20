import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Menu, Clock, Phone, AlertCircle } from 'lucide-react';

interface HeaderProps {
  title: string;
  toggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, toggleSidebar }) => {
  const { user } = useApp();
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: true 
      }) + ' — ' + now.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Mobile Burger Toggle */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-charcoal hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        {/* Dynamic Section Title */}
        <div className="flex flex-col">
          <h1 className="font-display font-bold text-xl text-charcoal-900 tracking-tight leading-none">
            {title}
          </h1>
          <p className="text-xs text-charcoal-400 mt-1 hidden sm:block">
            {user?.role === 'Administrative' 
              ? 'Millennium Diagnostic Administration Portal' 
              : 'Authorized Doctor Consultation Desk'}
          </p>
        </div>
      </div>

      {/* Clock & Contact details */}
      <div className="flex items-center gap-4 text-xs">
        {/* Operations Hub Status */}
        <div className="hidden md:flex items-center gap-2 bg-primary-50 text-primary px-3 py-1.5 rounded-lg font-medium">
          <Phone size={14} className="animate-pulse" />
          <span>Support Hotline: +91 33 4004 8899</span>
        </div>

        {/* Digital Clock */}
        <div className="flex items-center gap-2 text-charcoal-600 font-mono bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg">
          <Clock size={14} className="text-primary" />
          <span className="font-medium whitespace-nowrap">{timeString}</span>
        </div>
      </div>
    </header>
  );
};
