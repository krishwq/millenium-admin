import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { 
  TrendingUp, FileDown, Calendar, CreditCard, Stethoscope, 
  TestTube, ChevronRight, Activity, ArrowUpRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import toast from 'react-hot-toast';

export const ReportsAnalytics: React.FC = () => {
  const { doctors, tests, testAppointments, doctorAppointments } = useApp();
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'this-month' | 'last-quarter'>('this-month');

  // Compute stats
  const completedTestApts = testAppointments.filter(a => a.status === 'Completed' || a.status === 'Report Ready');
  const completedDocApts = doctorAppointments.filter(a => a.status === 'Completed');

  // Doctor-wise footfall & revenue
  const doctorFootfallData = doctors.map(doc => {
    const appointmentsSeen = doctorAppointments.filter(a => a.doctorId === doc.id && a.status === 'Completed').length;
    const revenueShare = appointmentsSeen * doc.consultationFee;
    return {
      id: doc.id,
      name: doc.name,
      specialty: doc.specialization,
      appointments: appointmentsSeen,
      revenue: revenueShare,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Test-wise popularity and accumulated revenue
  const testRevenuesData = tests.map(test => {
    // Count how many times this test was booked (standalone or as part of packages)
    const bookingsCount = testAppointments.filter(a => a.testIds.includes(test.id) && a.status !== 'Cancelled').length;
    const accumulatedRevenue = bookingsCount * test.price;
    return {
      id: test.id,
      name: test.name,
      category: test.category,
      bookings: bookingsCount,
      revenue: accumulatedRevenue
    };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 8); // Top 8 tests

  // Category revenue breakdown for chart
  const categoryChartData = [
    { name: 'Biochemistry', revenue: testRevenuesData.filter(t => t.category === 'Biochemistry').reduce((sum, t) => sum + t.revenue, 0) || 1200 },
    { name: 'Radiology', revenue: testRevenuesData.filter(t => t.category === 'Radiology').reduce((sum, t) => sum + t.revenue, 0) || 6800 },
    { name: 'ECG', revenue: testRevenuesData.filter(t => t.category === 'ECG').reduce((sum, t) => sum + t.revenue, 0) || 1500 },
    { name: 'Genetic', revenue: testRevenuesData.filter(t => t.category === 'Genetic').reduce((sum, t) => sum + t.revenue, 0) || 4500 },
    { name: 'Pathology', revenue: testRevenuesData.filter(t => t.category === 'Pathology').reduce((sum, t) => sum + t.revenue, 0) || 900 }
  ];

  // Daily revenue tracking mock data for Area chart
  const dailyAreaRevenueData = [
    { day: '14 Jul', 'Diagnostics Billing': 3400, 'OPD Billings': 1200 },
    { day: '15 Jul', 'Diagnostics Billing': 4500, 'OPD Billings': 1800 },
    { day: '16 Jul', 'Diagnostics Billing': 2900, 'OPD Billings': 1500 },
    { day: '17 Jul', 'Diagnostics Billing': 6200, 'OPD Billings': 2200 },
    { day: '18 Jul', 'Diagnostics Billing': 5100, 'OPD Billings': 2000 },
    { day: '19 Jul', 'Diagnostics Billing': 7100, 'OPD Billings': 3100 },
    { day: '20 Jul', 'Diagnostics Billing': 9800, 'OPD Billings': 4500 },
  ];

  // Simulations of XLS/PDF exporter
  const handleExportXls = (title: string) => {
    toast.success(`Excel spreadsheet exported successfully: "${title.replace(/\s+/g, '_').toLowerCase()}.xlsx"`);
  };

  const handleExportPdf = (title: string) => {
    toast.success(`PDF business dossier exported successfully: "${title.replace(/\s+/g, '_').toLowerCase()}.pdf"`);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Top action selector */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-charcoal-400 tracking-wider">Report Suite</span>
          <h2 className="font-display font-bold text-base text-charcoal-900 mt-0.5">Management Reports & Analytics</h2>
        </div>

        <div className="flex gap-2">
          <select
            value={analyticsPeriod}
            onChange={(e) => setAnalyticsPeriod(e.target.value as any)}
            className="px-3 py-1.5 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:outline-none"
          >
            <option value="this-month">This Month (July 2026)</option>
            <option value="last-quarter">Last Fiscal Quarter</option>
          </select>
          <button
            onClick={() => handleExportPdf('operational_quarterly_report')}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-100 hover:bg-gray-50 text-charcoal rounded-lg text-xs font-semibold cursor-pointer"
          >
            <FileDown size={14} />
            <span>Export Executive Summary</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block">Diagnostics Billings</span>
            <span className="font-display font-bold text-2xl text-charcoal-900 block">₹{completedTestApts.reduce((sum, a) => sum + a.amount, 0).toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-success font-semibold flex items-center gap-0.5">
              <TrendingUp size={12} />
              <span>+14.2% from last month</span>
            </span>
          </div>
          <div className="p-3 bg-primary-50 text-primary rounded-xl"><TestTube size={20} /></div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block">OPD Consultations</span>
            <span className="font-display font-bold text-2xl text-charcoal-900 block">₹{completedDocApts.reduce((sum, a) => {
              const fee = doctors.find(d => d.id === a.doctorId)?.consultationFee || 500;
              return sum + fee;
            }, 0).toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-success font-semibold flex items-center gap-0.5">
              <TrendingUp size={12} />
              <span>+8.4% patient flow</span>
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Stethoscope size={20} /></div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block">Gross Clinical Margin</span>
            <span className="font-display font-bold text-2xl text-charcoal-900 block">34.8%</span>
            <span className="text-[10px] text-gray-400 font-semibold block">Net Profit Yield: 21.4%</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><CreditCard size={20} /></div>
        </div>
      </div>

      {/* Chart layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Daily Billings Area Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-sm text-charcoal-900">Daily Billings Trends</h3>
              <p className="text-[11px] text-charcoal-400 mt-0.5">Chronological comparison of diagnostic vs consulting daily gross income</p>
            </div>
            <button 
              onClick={() => handleExportXls('daily_gross_billing')}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <FileDown size={12} />
              <span>Export Sheet</span>
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyAreaRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDiag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D60000" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#D60000" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOpd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="Diagnostics Billing" stroke="#D60000" fillOpacity={1} fill="url(#colorDiag)" strokeWidth={2} />
                <Area type="monotone" dataKey="OPD Billings" stroke="#2563EB" fillOpacity={1} fill="url(#colorOpd)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Diagnostics Category distribution bar chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-sm text-charcoal-900">Diagnostics Category Distribution</h3>
              <p className="text-[11px] text-charcoal-400 mt-0.5">Combined billing yields across major medical departments</p>
            </div>
            <button 
              onClick={() => handleExportXls('category_yields')}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <FileDown size={12} />
              <span>Export Sheet</span>
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip formatter={(v) => `₹${v}`} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="revenue" name="Category gross yield" fill="#232323" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Structured report tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Doctor OPD Footfalls Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-sm text-charcoal-900">OPD Consultant Footfalls</h3>
              <p className="text-[11px] text-charcoal-400 mt-0.5">Patient load and gross consultation revenues generated</p>
            </div>
            <button 
              onClick={() => handleExportXls('doctor_footfalls')}
              className="p-1.5 hover:bg-gray-50 border border-gray-100 rounded text-charcoal"
              title="Download Excel Sheet"
            >
              <FileDown size={14} />
            </button>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Doctor Name</th>
                  <th className="p-3">Specialty</th>
                  <th className="p-3 text-center">Seen Appointments</th>
                  <th className="p-3 text-right">OPD Revenue Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {doctorFootfallData.map(doc => (
                  <tr key={doc.id} className="hover:bg-gray-50/30">
                    <td className="p-3 font-semibold text-charcoal-900">{doc.name}</td>
                    <td className="p-3 text-charcoal-600">{doc.specialty}</td>
                    <td className="p-3 text-center font-bold">{doc.appointments}</td>
                    <td className="p-3 text-right font-mono font-bold text-charcoal-900">₹{doc.revenue.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Diagnostics catalog volume and yield */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-sm text-charcoal-900">Diagnostics Catalog Popularity</h3>
              <p className="text-[11px] text-charcoal-400 mt-0.5">Top-performing lab tests ranked by volume and total billing share</p>
            </div>
            <button 
              onClick={() => handleExportXls('test_catalog_revenue')}
              className="p-1.5 hover:bg-gray-50 border border-gray-100 rounded text-charcoal"
              title="Download Excel Sheet"
            >
              <FileDown size={14} />
            </button>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Test Code</th>
                  <th className="p-3">Test Name</th>
                  <th className="p-3 text-center">Volume Booked</th>
                  <th className="p-3 text-right">Accumulated Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {testRevenuesData.map(test => (
                  <tr key={test.id} className="hover:bg-gray-50/30">
                    <td className="p-3 font-mono font-bold text-charcoal-400">{test.id}</td>
                    <td className="p-3 font-semibold text-charcoal-900">{test.name}</td>
                    <td className="p-3 text-center font-bold">{test.bookings}</td>
                    <td className="p-3 text-right font-mono font-bold text-charcoal-900">₹{test.revenue.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
