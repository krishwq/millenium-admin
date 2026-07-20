import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { 
  Settings, Database, Mail, Phone, Clock, KeyRound, 
  Search, ShieldAlert, Lock, CheckCircle, Smartphone 
} from 'lucide-react';
import toast from 'react-hot-toast';

export const SettingsAudit: React.FC = () => {
  const { settings, updateSettings, auditLogs, user, changePassword } = useApp();
  
  // Navigation tabs inside Settings page
  const [innerTab, setInnerTab] = useState<'profile' | 'templates' | 'compliance'>('profile');

  // Audit Logs filters
  const [logSearch, setLogSearch] = useState('');
  const [logUserFilter, setLogUserFilter] = useState('All');

  // Password fields state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Unit details state (Form)
  const [u1Address, setU1Address] = useState(settings.unit1.address);
  const [u1Contact, setU1Contact] = useState(settings.unit1.contact);
  const [u1Hours, setU1Hours] = useState(settings.unit1.workingHours);

  const [u2Address, setU2Address] = useState(settings.unit2.address);
  const [u2Contact, setU2Contact] = useState(settings.unit2.contact);
  const [u2Hours, setU2Hours] = useState(settings.unit2.workingHours);

  // Template states
  const [whatsappTmpl, setWhatsappTmpl] = useState(settings.whatsappTemplate);
  const [smsTmpl, setSmsTmpl] = useState(settings.smsTemplate);

  const handleSaveUnits = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      unit1: { address: u1Address, contact: u1Contact, workingHours: u1Hours },
      unit2: { address: u2Address, contact: u2Contact, workingHours: u2Hours }
    });
    toast.success('Physical location configurations saved successfully.');
  };

  const handleSaveTemplates = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      whatsappTemplate: whatsappTmpl,
      smsTemplate: smsTmpl
    });
    toast.success('Notification templates synchronized successfully.');
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      toast.error('All password fields are required.');
      return;
    }
    if (newPass !== confirmPass) {
      toast.error('New passwords do not match.');
      return;
    }
    if (newPass.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    changePassword(user?.id || 'ADMIN', newPass);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    toast.success('Your session password was modified securely.');
  };

  // Filter compliance logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(logSearch.toLowerCase()) || 
                          log.details.toLowerCase().includes(logSearch.toLowerCase()) || 
                          log.id.toLowerCase().includes(logSearch.toLowerCase());
    
    const matchesUser = logUserFilter === 'All' || log.user === logUserFilter;

    return matchesSearch && matchesUser;
  });

  // Extract distinct users in log for filter options
  const uniqueLogUsers = Array.from(new Set(auditLogs.map(l => l.user)));

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Tab controls */}
      <div className="flex border-b border-gray-100 gap-6">
        <button
          onClick={() => setInnerTab('profile')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            innerTab === 'profile' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-charcoal-400 hover:text-charcoal-800'
          }`}
        >
          <Settings size={16} />
          <span>Physical Units & Password</span>
        </button>
        
        <button
          onClick={() => setInnerTab('templates')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            innerTab === 'templates' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-charcoal-400 hover:text-charcoal-800'
          }`}
        >
          <Smartphone size={16} />
          <span>Notification Templates</span>
        </button>

        <button
          onClick={() => setInnerTab('compliance')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            innerTab === 'compliance' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-charcoal-400 hover:text-charcoal-800'
          }`}
        >
          <Database size={16} />
          <span>Compliance Audit Shell</span>
        </button>
      </div>

      {innerTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Location Configuration forms */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-display font-bold text-sm text-charcoal-900 mb-4 flex items-center gap-2">
              <Phone size={18} className="text-primary" />
              <span>Diagnostic Centers Physical Outlets</span>
            </h3>

            <form onSubmit={handleSaveUnits} className="space-y-6 text-xs">
              
              {/* Unit 1 Kolkata */}
              <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Unit 1 — Kolkata Park Street</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Mailing Address</label>
                    <input
                      type="text"
                      value={u1Address}
                      onChange={(e) => setU1Address(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Direct Landline</label>
                    <input
                      type="text"
                      value={u1Contact}
                      onChange={(e) => setU1Contact(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Timing Hours</label>
                    <input
                      type="text"
                      value={u1Hours}
                      onChange={(e) => setU1Hours(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Unit 2 Salt Lake */}
              <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Unit 2 — Salt Lake Sector V</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Mailing Address</label>
                    <input
                      type="text"
                      value={u2Address}
                      onChange={(e) => setU2Address(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Direct Landline</label>
                    <input
                      type="text"
                      value={u2Contact}
                      onChange={(e) => setU2Contact(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Timing Hours</label>
                    <input
                      type="text"
                      value={u2Hours}
                      onChange={(e) => setU2Hours(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600 transition-colors"
              >
                Save Outlets Configuration
              </button>
            </form>
          </div>

          {/* Change own account keys */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm h-fit">
            <h3 className="font-display font-bold text-sm text-charcoal-900 mb-4 flex items-center gap-2">
              <KeyRound size={18} className="text-primary" />
              <span>Security Access Keys</span>
            </h3>

            <form onSubmit={handlePasswordChangeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Current Password *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">New Secure Key *</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 chars"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-charcoal-800 uppercase mb-1">Confirm New Key *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow hover:bg-primary-600"
              >
                Sync Security Key
              </button>
            </form>
          </div>

        </div>
      )}

      {innerTab === 'templates' && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm max-w-4xl">
          <h3 className="font-display font-bold text-sm text-charcoal-900 mb-4 flex items-center gap-2">
            <Smartphone size={18} className="text-primary" />
            <span>Automated Patient Notifications SMS / WhatsApp</span>
          </h3>

          <form onSubmit={handleSaveTemplates} className="space-y-6 text-xs">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">WhatsApp API Auto-Notify Template</label>
                <textarea
                  rows={4}
                  value={whatsappTmpl}
                  onChange={(e) => setWhatsappTmpl(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-100 rounded-lg font-mono text-[11px] focus:outline-none focus:ring-1"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">Standard SMS Gateway Template</label>
                <textarea
                  rows={3}
                  value={smsTmpl}
                  onChange={(e) => setSmsTmpl(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-100 rounded-lg font-mono text-[11px] focus:outline-none focus:ring-1"
                />
              </div>

              <div className="text-gray-400 p-3 bg-white rounded-lg border border-gray-100/50 flex gap-2">
                <ShieldAlert size={16} className="text-primary flex-shrink-0" />
                <div className="space-y-1">
                  <span className="font-bold text-charcoal-800">Dynamic Variable Tags allowed:</span>
                  <p className="leading-relaxed">
                    You can inject system tags like <code className="bg-gray-100 px-1 py-0.5 font-bold rounded text-primary">{`{patientName}`}</code>, <code className="bg-gray-100 px-1 py-0.5 font-bold rounded text-primary">{`{appointmentId}`}</code>, <code className="bg-gray-100 px-1 py-0.5 font-bold rounded text-primary">{`{testNames}`}</code>, <code className="bg-gray-100 px-1 py-0.5 font-bold rounded text-primary">{`{status}`}</code>, or <code className="bg-gray-100 px-1 py-0.5 font-bold rounded text-primary">{`{unitContact}`}</code> inside the notification blocks.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600 transition-all"
            >
              Sync Notification Profiles
            </button>
          </form>
        </div>
      )}

      {innerTab === 'compliance' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          
          <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-sm text-charcoal-900">Database Compliance Log Console</h3>
              <p className="text-xs text-charcoal-400 mt-0.5">Chronological system shell tracking clinical actions and data mutations</p>
            </div>

            <div className="flex gap-2 text-xs">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Filter logs by keywords..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  className="pl-8 pr-4 py-1.5 border border-gray-100 bg-gray-50 focus:bg-white focus:outline-none rounded-lg text-xs"
                />
              </div>

              <select
                value={logUserFilter}
                onChange={(e) => setLogUserFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-100 bg-gray-50 focus:outline-none rounded-lg text-xs text-charcoal-600"
              >
                <option value="All">All Operators</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SYSTEM">SYSTEM</option>
                {uniqueLogUsers.filter(u => u !== 'ADMIN' && u !== 'SYSTEM').map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Log ID</th>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Operator User</th>
                  <th className="p-3">Event Action</th>
                  <th className="p-3">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 divide-dashed font-mono">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">No security audit logs match keywords.</td>
                  </tr>
                ) : (
                  filteredLogs.map(log => {
                    const isSys = log.user === 'SYSTEM';
                    return (
                      <tr key={log.id} className="hover:bg-gray-50/20">
                        <td className="p-3 font-bold text-charcoal-400">{log.id}</td>
                        <td className="p-3 text-[11px] text-gray-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-sans ${isSys ? 'bg-red-50 text-red-700' : 'bg-primary-50 text-primary'}`}>
                            {log.user}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-charcoal-800">{log.action}</td>
                        <td className="p-3 text-charcoal-600 text-[11px] font-sans">{log.details}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
