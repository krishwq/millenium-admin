import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { 
  ClipboardList, Stethoscope, TestTube, CreditCard, 
  ChevronRight, Activity, TrendingUp, Users, ArrowUpRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { TableSkeleton } from '../components/FeedbackStates';

export const AdminDashboard: React.FC = () => {
  const { doctors, tests, testAppointments, doctorAppointments, auditLogs } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial telemetry load
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  // Today is 2026-07-20 based on the current local time 2026-07-19T23:40:11-07:00
  const TARGET_TODAY = '2026-07-20';

  // Compute KPI statistics
  const todaysTestApts = testAppointments.filter(a => a.dateTime.startsWith(TARGET_TODAY) && a.status !== 'Cancelled');
  const todaysDocApts = doctorAppointments.filter(a => a.dateTime.startsWith(TARGET_TODAY) && a.status !== 'Cancelled');
  const totalTodaysAppointments = todaysTestApts.length + todaysDocApts.length;

  const totalDoctors = doctors.filter(d => d.status !== 'Inactive').length;
  const totalActiveTests = tests.filter(t => !t.isArchived).length;

  // Monthly Revenue computation (using test price and doctor fees)
  const testRevenue = testAppointments
    .filter(a => a.status === 'Completed' || a.status === 'Report Ready' || a.status === 'Confirmed')
    .reduce((sum, a) => sum + a.amount, 0);

  const docRevenue = doctorAppointments
    .filter(a => a.status === 'Completed' || a.status === 'Confirmed')
    .reduce((sum, a) => {
      const doc = doctors.find(d => d.id === a.doctorId);
      return sum + (doc ? doc.consultationFee : 500);
    }, 0);

  const totalMonthlyRevenue = testRevenue + docRevenue;

  // Chart 1: Bar chart - appointments per unit (Unit 1 vs Unit 2) for last 7 days
  // Dates: July 14 to July 20, 2026
  const getAppointmentsByUnitAndDay = () => {
    const days = [
      { date: '2026-07-14', label: '14 Jul' },
      { date: '2026-07-15', label: '15 Jul' },
      { date: '2026-07-16', label: '16 Jul' },
      { date: '2026-07-17', label: '17 Jul' },
      { date: '2026-07-18', label: '18 Jul' },
      { date: '2026-07-19', label: '19 Jul' },
      { date: '2026-07-20', label: '20 Jul' }
    ];

    return days.map(day => {
      const u1Tests = testAppointments.filter(a => a.dateTime.startsWith(day.date) && a.unit === 'Unit 1').length;
      const u1Docs = doctorAppointments.filter(a => a.dateTime.startsWith(day.date) && a.unit === 'Unit 1').length;
      
      const u2Tests = testAppointments.filter(a => a.dateTime.startsWith(day.date) && a.unit === 'Unit 2').length;
      const u2Docs = doctorAppointments.filter(a => a.dateTime.startsWith(day.date) && a.unit === 'Unit 2').length;

      return {
        name: day.label,
        'Unit 1': u1Tests + u1Docs,
        'Unit 2': u2Tests + u2Docs,
      };
    });
  };

  const unitStatsData = getAppointmentsByUnitAndDay();

  // Chart 2: Pie chart - Home Collection vs Unit Visit ratio
  const homeCount = testAppointments.filter(a => a.mode === 'Home Collection').length;
  const visitCount = testAppointments.filter(a => a.mode === 'Unit Visit').length;

  const modeRatioData = [
    { name: 'Home Collections', value: homeCount || 1 },
    { name: 'Unit Clinic Visits', value: visitCount || 1 }
  ];

  const COLORS = ['#D60000', '#2563EB']; // Primary Red vs Corporate Blue

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-white rounded-xl border border-gray-100" />
          ))}
        </div>
        <TableSkeleton rows={6} cols={4} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* 4 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Today's Appointments */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-charcoal-400 uppercase tracking-wider block">
              Today's Queues ({TARGET_TODAY})
            </span>
            <span className="font-display font-bold text-3xl text-charcoal-900 block">
              {totalTodaysAppointments}
            </span>
            <span className="text-xs text-success font-semibold flex items-center gap-1">
              <TrendingUp size={14} />
              <span>Live diagnostics running</span>
            </span>
          </div>
          <div className="p-3 bg-primary-50 text-primary rounded-xl">
            <ClipboardList size={22} />
          </div>
        </div>

        {/* Total Consulting Doctors */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-charcoal-400 uppercase tracking-wider block">
              Total Active Doctors
            </span>
            <span className="font-display font-bold text-3xl text-charcoal-900 block">
              {totalDoctors}
            </span>
            <span className="text-xs text-charcoal-400 font-semibold flex items-center gap-1">
              <Users size={14} />
              <span>Across both locations</span>
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Stethoscope size={22} />
          </div>
        </div>

        {/* Active Test Catalog */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-charcoal-400 uppercase tracking-wider block">
              Active Test Catalog
            </span>
            <span className="font-display font-bold text-3xl text-charcoal-900 block">
              {totalActiveTests}
            </span>
            <span className="text-xs text-success font-semibold flex items-center gap-1">
              <TrendingUp size={14} />
              <span>+3 new tests added</span>
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TestTube size={22} />
          </div>
        </div>

        {/* Total Monthly Billings */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-charcoal-400 uppercase tracking-wider block">
              Billing This Month (INR)
            </span>
            <span className="font-display font-bold text-3xl text-charcoal-900 block">
              ₹{totalMonthlyRevenue.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-success font-semibold flex items-center gap-1">
              <ArrowUpRight size={14} />
              <span>Completed & Confirmed</span>
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <CreditCard size={22} />
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly appointments split - Unit 1 vs Unit 2 */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-base text-charcoal-900">
                Weekly Appointments Split
              </h3>
              <p className="text-xs text-charcoal-400 mt-0.5">
                Aggregate consults and diagnostics per physical unit (Last 7 Days)
              </p>
            </div>
            <span className="text-xs font-mono text-charcoal-400 border border-gray-100 px-2 py-1 rounded-md bg-gray-50">
              Unit-wise Stats
            </span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitStatsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1f2937' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Bar dataKey="Unit 1" fill="#D60000" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="Unit 2" fill="#232323" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Home Collection Mode Ratio */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-charcoal-900 mb-0.5">
              Service Delivery Mode
            </h3>
            <p className="text-xs text-charcoal-400">
              Home collection vs walk-in clinic visits proportion
            </p>
          </div>

          <div className="h-56 w-full flex items-center justify-center relative my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={modeRatioData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {modeRatioData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} Bookings`} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-charcoal-900">
                {homeCount + visitCount}
              </span>
              <span className="text-[10px] uppercase font-bold text-charcoal-400 tracking-wider">
                Total tests
              </span>
            </div>
          </div>

          {/* Custom legend */}
          <div className="space-y-2 border-t border-gray-50 pt-4">
            {modeRatioData.map((entry, i) => (
              <div key={entry.name} className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-charcoal-600">{entry.name}</span>
                </div>
                <span className="text-charcoal-900 font-semibold font-mono">
                  {entry.value} ({Math.round((entry.value / (homeCount + visitCount || 1)) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Compliance Audit Logs Feed */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-charcoal-900">
              Compliance Audit Logs
            </h3>
            <p className="text-xs text-charcoal-400 mt-0.5">
              Live chronological logging of critical database and security mutations
            </p>
          </div>
          <div className="flex items-center gap-2 bg-charcoal-900 text-white px-3 py-1.5 rounded-lg text-xs font-mono">
            <Activity size={14} className="text-primary animate-pulse" />
            <span>SECURE SHELL LIVE</span>
          </div>
        </div>

        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {auditLogs.slice(0, 10).map((log) => {
            const isSystem = log.user === 'SYSTEM';
            const isAdminLog = log.user === 'ADMIN';

            return (
              <div key={log.id} className="p-4 hover:bg-gray-50/50 transition-colors flex items-start gap-4">
                <span className="font-mono text-[10px] text-charcoal-400 mt-1 whitespace-nowrap bg-gray-100 px-2 py-0.5 rounded-md">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      isSystem 
                        ? 'bg-red-50 text-red-700 border border-red-100' 
                        : isAdminLog 
                          ? 'bg-primary-50 text-primary border border-primary-100' 
                          : 'bg-blue-50 text-blue-700 border border-blue-100'
                    }`}>
                      {log.user}
                    </span>
                    <span className="text-xs font-bold text-charcoal-800">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-600 mt-1">
                    {log.details}
                  </p>
                </div>

                <span className="text-[10px] text-charcoal-400 font-mono">
                  {log.id}
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
