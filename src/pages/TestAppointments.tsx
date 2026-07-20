import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { TestAppointment, TestAppointmentStatus } from '../types';
import { 
  ClipboardList, Search, Filter, Phone, Calendar, MapPin, 
  CheckCircle, Plus, Eye, FileUp, X, Check, EyeOff, UserPlus 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { TableSkeleton, EmptyState } from '../components/FeedbackStates';

const PHLEBOTOMISTS = [
  'Suresh Kumar', 
  'Vikram Singh', 
  'Anjali Sen', 
  'Devendra Joshi'
];

export const TestAppointments: React.FC = () => {
  const { 
    testAppointments, tests, packages, 
    addTestAppointment, updateTestAppointmentStatus, uploadReportPdf 
  } = useApp();

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Drawer / modal view state
  const [activeApt, setActiveApt] = useState<TestAppointment | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Create booking modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    mobile: '',
    selectedTestIds: [] as string[],
    selectedPackageId: '',
    unit: 'Unit 1',
    mode: 'Unit Visit' as 'Home Collection' | 'Unit Visit',
    dateTime: '2026-07-20T09:00:00'
  });

  // Report upload state
  const [uploadAptId, setUploadAptId] = useState<string | null>(null);
  const [reportFileName, setReportFileName] = useState('');

  // Handle Toggle Test select in new booking
  const handleToggleTestInBooking = (id: string) => {
    const current = [...newPatient.selectedTestIds];
    if (current.includes(id)) {
      setNewPatient({ ...newPatient, selectedTestIds: current.filter(tId => tId !== id) });
    } else {
      setNewPatient({ ...newPatient, selectedTestIds: [...current, id] });
    }
  };

  const handlePackageSelectInBooking = (pkgId: string) => {
    if (pkgId === '') {
      setNewPatient({ ...newPatient, selectedPackageId: '', selectedTestIds: [] });
      return;
    }
    const matchedPkg = packages.find(p => p.id === pkgId);
    if (matchedPkg) {
      setNewPatient({ 
        ...newPatient, 
        selectedPackageId: pkgId, 
        selectedTestIds: matchedPkg.testIds 
      });
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.name || !newPatient.mobile) {
      toast.error('Patient Name and Mobile No. are required.');
      return;
    }
    if (newPatient.selectedTestIds.length === 0) {
      toast.error('Select at least one diagnostic test or package.');
      return;
    }

    // Calculate total amount
    let amount = 0;
    if (newPatient.selectedPackageId) {
      const pkg = packages.find(p => p.id === newPatient.selectedPackageId);
      amount = pkg ? pkg.discountPrice : 1000;
    } else {
      amount = tests
        .filter(t => newPatient.selectedTestIds.includes(t.id))
        .reduce((sum, t) => sum + t.price, 0);
    }

    addTestAppointment({
      patientName: newPatient.name,
      mobile: newPatient.mobile,
      testIds: newPatient.selectedTestIds,
      packageId: newPatient.selectedPackageId || undefined,
      unit: newPatient.unit,
      mode: newPatient.mode,
      dateTime: newPatient.dateTime,
      amount
    });

    setIsCreateOpen(false);
    setNewPatient({
      name: '',
      mobile: '',
      selectedTestIds: [],
      selectedPackageId: '',
      unit: 'Unit 1',
      mode: 'Unit Visit',
      dateTime: '2026-07-20T09:00:00'
    });
    toast.success('Successfully registered patient test booking!');
  };

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadAptId || !reportFileName) return;
    
    uploadReportPdf(uploadAptId, reportFileName);
    setUploadAptId(null);
    setReportFileName('');
    toast.success(`Dispatched laboratory PDF report successfully.`);
  };

  // Filter application
  const filteredAppointments = testAppointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          apt.mobile.includes(searchQuery) || 
                          apt.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesUnit = selectedUnit === 'All' || apt.unit === selectedUnit;
    const matchesMode = selectedMode === 'All' || apt.mode === selectedMode;
    const matchesStatus = selectedStatus === 'All' || apt.status === selectedStatus;

    return matchesSearch && matchesUnit && matchesMode && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Top filter dashboard */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search by patient, ID, mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-50"
            />
          </div>

          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Units</option>
            <option value="Unit 1">Unit 1 (Kolkata)</option>
            <option value="Unit 2">Unit 2 (Salt Lake)</option>
          </select>

          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Modes</option>
            <option value="Home Collection">Home Collection</option>
            <option value="Unit Visit">Unit Visit</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Sample Collected">Sample Collected</option>
            <option value="Report Ready">Report Ready</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow hover:bg-primary-600 transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          <span>Book Diagnostic Test</span>
        </button>
      </div>

      {/* Main Grid/Table */}
      {filteredAppointments.length === 0 ? (
        <EmptyState 
          title="No test appointments match criteria"
          description="Adjust your selection criteria or book a new diagnostic test using the button."
          onAction={() => {
            setSearchQuery('');
            setSelectedUnit('All');
            setSelectedMode('All');
            setSelectedStatus('All');
          }}
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-4">Appt. ID</th>
                  <th className="p-4">Patient Name</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Requested Tests</th>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Schedule Details</th>
                  <th className="p-4">Collection Mode</th>
                  <th className="p-4">Staff Assigned</th>
                  <th className="p-4">Bill (INR)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((apt) => {
                  const dateStr = new Date(apt.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                  const timeStr = new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  // Resolve package or list individual tests
                  const testNames = apt.packageId 
                    ? packages.find(p => p.id === apt.packageId)?.name 
                    : apt.testIds.map(tId => tests.find(t => t.id === tId)?.name).filter(Boolean).join(', ');

                  return (
                    <tr key={apt.id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-charcoal-600">{apt.id}</td>
                      <td className="p-4 font-semibold text-charcoal-900">{apt.patientName}</td>
                      <td className="p-4 text-charcoal-600">+91 {apt.mobile}</td>
                      <td className="p-4 max-w-xs truncate font-medium text-charcoal-800" title={testNames}>
                        {apt.packageId && <span className="bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-bold px-1 py-0.5 rounded mr-1.5 uppercase">PACKAGE</span>}
                        {testNames}
                      </td>
                      <td className="p-4 font-semibold text-charcoal-600">{apt.unit}</td>
                      <td className="p-4 font-medium">
                        <span className="block text-charcoal-800">{dateStr}</span>
                        <span className="text-gray-400 font-mono text-[10px]">{timeStr}</span>
                      </td>
                      <td className="p-4 font-bold">
                        <span className={`px-2 py-0.5 rounded text-[9px] ${
                          apt.mode === 'Home Collection' 
                            ? 'bg-purple-50 text-purple-700 border border-purple-100' 
                            : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          {apt.mode.toUpperCase()}
                        </span>
                      </td>

                      {/* Phlebotomist Selection */}
                      <td className="p-4">
                        {apt.mode === 'Home Collection' ? (
                          <select
                            value={apt.phlebotomist || ''}
                            onChange={(e) => updateTestAppointmentStatus(apt.id, apt.status, e.target.value)}
                            className="text-[11px] px-2 py-1 bg-gray-50 border border-gray-100 rounded focus:outline-none"
                          >
                            <option value="">Unassigned</option>
                            {PHLEBOTOMISTS.map(name => <option key={name} value={name}>{name}</option>)}
                          </select>
                        ) : (
                          <span className="text-gray-400 italic">Clinic Visit</span>
                        )}
                      </td>

                      <td className="p-4 font-mono font-bold text-charcoal-900">₹{apt.amount}</td>

                      {/* Status select controller */}
                      <td className="p-4">
                        <select
                          value={apt.status}
                          onChange={(e) => updateTestAppointmentStatus(apt.id, e.target.value as TestAppointmentStatus)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-md border focus:outline-none ${
                            apt.status === 'Pending' 
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : apt.status === 'Confirmed'
                                ? 'bg-blue-50 text-blue-700 border-blue-100'
                                : apt.status === 'Sample Collected'
                                  ? 'bg-purple-50 text-purple-700 border-purple-100'
                                  : apt.status === 'Report Ready'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100 animate-pulse'
                                    : apt.status === 'Completed'
                                      ? 'bg-success/10 text-success border-success/20'
                                      : 'bg-red-50 text-red-700 border-red-100'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Sample Collected">Sample Collected</option>
                          <option value="Report Ready">Report Ready</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Action triggers */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setActiveApt(apt);
                              setIsDetailsOpen(true);
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded text-charcoal-600"
                            title="View Booking Details"
                          >
                            <Eye size={14} />
                          </button>
                          
                          <button
                            onClick={() => setUploadAptId(apt.id)}
                            className="p-1.5 hover:bg-primary-50 rounded text-primary"
                            title="Upload Lab Report PDF"
                          >
                            <FileUp size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Book Test Appointment Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-primary">
                <UserPlus size={22} />
                <h3 className="font-display font-semibold text-lg text-charcoal-900">
                  Patient Diagnostic Booking Form
                </h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Chandra"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Contact Mobile *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9830098300"
                    value={newPatient.mobile}
                    onChange={(e) => setNewPatient({ ...newPatient, mobile: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Package or standalone select */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-50 pt-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Operational Unit *
                  </label>
                  <select
                    value={newPatient.unit}
                    onChange={(e) => setNewPatient({ ...newPatient, unit: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  >
                    <option value="Unit 1">Unit 1 (Kolkata)</option>
                    <option value="Unit 2">Unit 2 (Salt Lake)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Service Delivery *
                  </label>
                  <select
                    value={newPatient.mode}
                    onChange={(e) => setNewPatient({ ...newPatient, mode: e.target.value as 'Home Collection' | 'Unit Visit' })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  >
                    <option value="Unit Visit">Unit Walk-in Visit</option>
                    <option value="Home Collection">Home Collection Mode</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Target Date / Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newPatient.dateTime}
                    onChange={(e) => setNewPatient({ ...newPatient, dateTime: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Package Select */}
              <div className="border-t border-gray-100 pt-3 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1.5">
                    Optional Discounted Health Package (Overrides standalone selections)
                  </label>
                  <select
                    value={newPatient.selectedPackageId}
                    onChange={(e) => handlePackageSelectInBooking(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  >
                    <option value="">No package - Select Individual Tests below</option>
                    {packages.filter(p => !p.isArchived).map(pkg => (
                      <option key={pkg.id} value={pkg.id}>{pkg.name} — ₹{pkg.discountPrice}</option>
                    ))}
                  </select>
                </div>

                {/* Individual test selects */}
                {!newPatient.selectedPackageId && (
                  <div>
                    <label className="block text-xs font-bold text-charcoal-800 uppercase mb-2">
                      Select Diagnostics catalog (Minimum 1)
                    </label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {tests.filter(t => !t.isArchived).map(test => (
                        <label key={test.id} className="flex items-center gap-2 p-1.5 bg-white rounded border border-gray-100/50 hover:bg-gray-50 cursor-pointer text-left">
                          <input
                            type="checkbox"
                            checked={newPatient.selectedTestIds.includes(test.id)}
                            onChange={() => handleToggleTestInBooking(test.id)}
                            className="rounded text-primary focus:ring-primary-50"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-charcoal-800 truncate leading-tight">{test.name}</p>
                            <span className="text-[10px] text-gray-400 font-mono">₹{test.price}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600"
                >
                  Confirm Booking
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Details Drawer / Modal */}
      {isDetailsOpen && activeApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 text-primary">
                <ClipboardList size={20} />
                <h3 className="font-display font-semibold text-base text-charcoal-900">
                  Diagnostic Booking Dossier
                </h3>
              </div>
              <button onClick={() => setIsDetailsOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs text-charcoal-800">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Booking Reference:</span>
                  <span className="font-mono font-bold text-charcoal-900">{activeApt.id}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold uppercase text-[10px]">Operations Unit:</span>
                  <span className="font-bold text-charcoal-900">{activeApt.unit}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-400 font-semibold">Patient Name:</span>
                  <span className="font-bold text-charcoal-900">{activeApt.patientName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-400 font-semibold">Mobile Contact:</span>
                  <span className="font-bold text-charcoal-900">+91 {activeApt.mobile}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-400 font-semibold">Service Delivery Mode:</span>
                  <span className="font-bold text-primary">{activeApt.mode}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-400 font-semibold">Date & Slot Timings:</span>
                  <span className="font-bold text-charcoal-900">{new Date(activeApt.dateTime).toLocaleString()}</span>
                </div>
                {activeApt.mode === 'Home Collection' && (
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-400 font-semibold">Staff Phlebotomist:</span>
                    <span className="font-bold text-purple-700">{activeApt.phlebotomist || 'Not yet assigned'}</span>
                  </div>
                )}
                {activeApt.reportPdfUrl && (
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-400 font-semibold">Diagnostic Report PDF:</span>
                    <a href="#" onClick={(e) => { e.preventDefault(); toast.success(`Simulating download of report: ${activeApt.reportPdfUrl}`); }} className="font-mono text-primary font-bold hover:underline">
                      {activeApt.reportPdfUrl}
                    </a>
                  </div>
                )}
              </div>

              {/* Test break list */}
              <div className="pt-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Selected Diagnostics Catalog</span>
                <div className="divide-y divide-gray-100 max-h-36 overflow-y-auto border border-gray-100 rounded-lg p-2.5">
                  {activeApt.testIds.map(tId => {
                    const matched = tests.find(t => t.id === tId);
                    return matched ? (
                      <div key={tId} className="flex justify-between py-1.5 text-[11px]">
                        <span className="font-medium text-charcoal-800">{matched.name}</span>
                        <span className="font-bold text-charcoal-600 font-mono">₹{matched.price}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-base font-bold">
                <span className="text-charcoal-900">Aggregate Bill:</span>
                <span className="text-primary font-mono">₹{activeApt.amount}</span>
              </div>
            </div>

            <button
              onClick={() => setIsDetailsOpen(false)}
              className="w-full mt-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal-900 text-xs font-bold rounded-xl transition-all"
            >
              Close Dossier
            </button>
          </div>
        </div>
      )}

      {/* Upload PDF Modal */}
      {uploadAptId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-primary">
                <FileUp size={20} />
                <h3 className="font-display font-semibold text-base text-charcoal-900">
                  Upload Lab Report PDF
                </h3>
              </div>
              <button onClick={() => setUploadAptId(null)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadReport} className="space-y-4">
              <p className="text-xs text-charcoal-400">
                Upload the digital certified report PDF document. This will notify the patient via WhatsApp/SMS automatically.
              </p>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1.5">
                  Report PDF File Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. report_hb1ac_77189.pdf"
                  value={reportFileName}
                  onChange={(e) => setReportFileName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setUploadAptId(null)}
                  className="px-3 py-1.5 text-xs text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white text-xs font-bold rounded shadow-md hover:bg-primary-600"
                >
                  Publish Report PDF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
