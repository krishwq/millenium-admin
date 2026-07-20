import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { DoctorAppointmentStatus } from '../types';
import { 
  Activity, Calendar, List, Check, X, Phone, User, 
  MapPin, Clock, FileText, Send, Info, Eye 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState } from '../components/FeedbackStates';

export const DoctorDashboard: React.FC = () => {
  const { user, doctors, doctorAppointments, updateDoctorAppointmentStatus, logAction } = useApp();
  
  // Doctor self profile lookup
  const currentDocId = user?.id || 'DOC-1024';
  const selfDoc = doctors.find(d => d.id === currentDocId) || doctors[0];

  // Visual View toggle: List View vs Weekly Calendar View
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Filters
  const [selectedUnit, setSelectedUnit] = useState('All');
  const [selectedDate, setSelectedDate] = useState('2026-07-20'); // Default to Today in system

  // Drawer / modal view states
  const [patientHistoryName, setPatientHistoryName] = useState<string | null>(null);

  // Request change modal
  const [showRequestChangeModal, setShowRequestChangeModal] = useState(false);
  const [changeRequestText, setChangeRequestText] = useState('');

  const handleUpdateStatus = (aptId: string, status: DoctorAppointmentStatus) => {
    updateDoctorAppointmentStatus(aptId, status);
    toast.success(`Patient status updated: ${status}`);
  };

  const handleSendChangeRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeRequestText.trim()) return;

    logAction(selfDoc.id, 'Profile Alteration Request', `Dr. ${selfDoc.name} requested profile edits: "${changeRequestText}"`);
    toast.success('Alteration request forwarded to Admin operations.');
    setShowRequestChangeModal(false);
    setChangeRequestText('');
  };

  // Mock patient histories
  const getPatientHistory = (name: string) => {
    const defaultHistory = [
      { date: '2026-07-19', facility: 'Unit 1 Park Street', type: 'Complete Blood Count (CBC)', result: 'Normal (Platelets: 210,000)' },
      { date: '2026-07-15', facility: 'Unit 1 Park Street', type: 'Thyroid Profile TSH', result: 'Slightly Elevated (TSH: 4.8 uIU/mL)' }
    ];

    const specificHistories: Record<string, typeof defaultHistory> = {
      'Rajesh Verma': [
        { date: '2026-07-17', facility: 'Unit 1 Park Street', type: 'Lipid Profile (Cholesterol)', result: 'Cholesterol: 240 mg/dL (High Risk)' },
        { date: '2026-07-14', facility: 'Unit 1 Park Street', type: 'OPD Doctor Consult (Dr. Sunita)', result: 'Prescribed Atorvastatin 10mg daily' }
      ],
      'Shalini Sharma': [
        { date: '2026-07-19', facility: 'Unit 1 Park Street', type: 'Blood Sugar Fasting (FBs)', result: 'Glucose: 124 mg/dL (Borderline)' },
        { date: '2026-07-10', facility: 'Unit 1 Park Street', type: 'Kidney Function Test', result: 'Urea: 28 mg/dL, Creatinine: 0.9 mg/dL (Normal)' }
      ]
    };

    return specificHistories[name] || defaultHistory;
  };

  // Doctor self OPD appointments
  const selfAppointments = doctorAppointments.filter(apt => {
    if (apt.doctorId !== selfDoc.id) return false;
    
    const matchesUnit = selectedUnit === 'All' || apt.unit === selectedUnit;
    const matchesDate = !selectedDate || apt.dateTime.startsWith(selectedDate);

    return matchesUnit && matchesDate;
  });

  // Calculate calendar blocks
  const getWeeklyCalendarData = () => {
    const days = [
      { key: 'Monday', dateStr: '2026-07-20' },
      { key: 'Tuesday', dateStr: '2026-07-21' },
      { key: 'Wednesday', dateStr: '2026-07-22' },
      { key: 'Thursday', dateStr: '2026-07-23' },
      { key: 'Friday', dateStr: '2026-07-24' },
      { key: 'Saturday', dateStr: '2026-07-25' },
    ];

    return days.map(d => {
      const aptsOnDay = doctorAppointments.filter(a => 
        a.doctorId === selfDoc.id && 
        a.dateTime.startsWith(d.dateStr) &&
        a.status !== 'Cancelled'
      );
      return {
        ...d,
        appointments: aptsOnDay
      };
    });
  };

  const weeklyCalendarBlocks = getWeeklyCalendarData();

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Doctor Read-Only profile sidebar panel */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-5 h-fit">
          <div className="text-center pb-4 border-b border-gray-50">
            <img 
              src={selfDoc.photoUrl} 
              alt={selfDoc.name}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full mx-auto object-cover border-2 border-primary/20 shadow"
            />
            <h3 className="font-display font-bold text-base text-charcoal-900 mt-3">{selfDoc.name}</h3>
            <p className="text-xs text-primary font-semibold">{selfDoc.specialization}</p>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">{selfDoc.qualification}</p>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex gap-2">
              <MapPin size={16} className="text-charcoal-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-charcoal-800">Operational Unit</span>
                <p className="text-charcoal-600 mt-0.5">{selfDoc.units.join(', ')}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Clock size={16} className="text-charcoal-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-charcoal-800">Consultation Days</span>
                <div className="mt-1 space-y-1">
                  {selfDoc.schedule.map((s, idx) => (
                    <p key={idx} className="text-charcoal-600 font-medium">
                      {s.day}: <span className="font-mono text-gray-400">{s.time}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Info size={16} className="text-charcoal-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-charcoal-800">Standard Fee (Gross)</span>
                <p className="text-charcoal-600 mt-0.5">₹{selfDoc.consultationFee}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowRequestChangeModal(true)}
            className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-charcoal-800 text-xs font-bold rounded-lg border border-gray-100 transition-colors flex items-center justify-center gap-1.5"
          >
            <Send size={12} />
            <span>Request Profile Change</span>
          </button>
        </div>

        {/* Dynamic OPD Workspace Console */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Header Action View Controls */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value)}
                className="px-3 py-1.5 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:outline-none"
              >
                <option value="All">All Unit Rooms</option>
                <option value="Unit 1">Unit 1 (Kolkata)</option>
                <option value="Unit 2">Unit 2 (Salt Lake)</option>
              </select>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:outline-none"
              />
            </div>

            {/* View Mode segmenter */}
            <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-100">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${
                  viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-charcoal-400 hover:text-charcoal-800'
                }`}
              >
                <List size={14} />
                <span>OPD Queue List</span>
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${
                  viewMode === 'calendar' ? 'bg-white text-primary shadow-sm' : 'text-charcoal-400 hover:text-charcoal-800'
                }`}
              >
                <Calendar size={14} />
                <span>Weekly Schedule</span>
              </button>
            </div>
          </div>

          {viewMode === 'list' ? (
            /* Queue listing table */
            selfAppointments.length === 0 ? (
              <EmptyState 
                title="Your consulting queues are empty"
                description="There are no upcoming or matching OPD appointments registered under your ID for this date."
                onAction={() => {
                  setSelectedDate('2026-07-20');
                  setSelectedUnit('All');
                }}
              />
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in">
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                      <tr>
                        <th className="p-4 text-center">Token No</th>
                        <th className="p-4">Patient Name</th>
                        <th className="p-4">Mobile Contact</th>
                        <th className="p-4">Target Timing</th>
                        <th className="p-4">Facility Room</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">Diagnostics History</th>
                        <th className="p-4 text-center">OPD Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selfAppointments.map(apt => {
                        const timeStr = new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const isDone = apt.status === 'Completed';
                        const isNoShow = apt.status === 'No-Show';

                        return (
                          <tr key={apt.id} className="hover:bg-gray-50/20 transition-colors">
                            <td className="p-4 text-center">
                              <span className="inline-block px-3 py-1 bg-charcoal-900 text-white font-mono font-bold rounded-lg">
                                {apt.tokenNo}
                              </span>
                            </td>
                            <td className="p-4 font-semibold text-charcoal-900">{apt.patientName}</td>
                            <td className="p-4 text-charcoal-600">+91 {apt.mobile}</td>
                            <td className="p-4 font-medium font-mono text-gray-500">{timeStr}</td>
                            <td className="p-4 text-charcoal-600 font-semibold">{apt.unit}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                apt.status === 'Pending' 
                                  ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                  : apt.status === 'Confirmed'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                    : apt.status === 'Completed'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                      : 'bg-red-50 text-red-700 border-red-100'
                              }`}>
                                {apt.status}
                              </span>
                            </td>

                            {/* Patient Diagnostics history inspector trigger */}
                            <td className="p-4 text-center">
                              <button
                                onClick={() => setPatientHistoryName(apt.patientName)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-primary text-[10px] font-bold bg-primary-50 rounded-md hover:bg-primary-100 cursor-pointer"
                              >
                                <Eye size={12} />
                                <span>Inspect History</span>
                              </button>
                            </td>

                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  disabled={isDone}
                                  onClick={() => handleUpdateStatus(apt.id, 'Completed')}
                                  className={`p-1 text-white rounded cursor-pointer ${isDone ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-success hover:bg-emerald-600'}`}
                                  title="Mark Patient Seen / Completed"
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  disabled={isNoShow}
                                  onClick={() => handleUpdateStatus(apt.id, 'No-Show')}
                                  className={`p-1 text-white rounded cursor-pointer ${isNoShow ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-danger hover:bg-red-700'}`}
                                  title="Mark Patient No-Show"
                                >
                                  <X size={14} />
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
            )
          ) : (
            /* Weekly schedule block layouts */
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-in fade-in">
              {weeklyCalendarBlocks.map(day => (
                <div key={day.key} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3 flex flex-col justify-between h-72">
                  <div>
                    <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                      <span className="font-bold text-charcoal-900 text-sm font-display">{day.key}</span>
                      <span className="text-[10px] text-gray-400 font-mono font-semibold">{day.dateStr}</span>
                    </div>
                    
                    <div className="space-y-2 max-h-44 overflow-y-auto mt-2.5">
                      {day.appointments.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic">No consults registered on this date.</p>
                      ) : (
                        day.appointments.map(apt => (
                          <div key={apt.id} className="p-2 bg-gray-50 rounded-lg border border-gray-100/50 flex items-center justify-between">
                            <div className="min-w-0">
                              <span className="text-[9px] font-bold text-primary font-mono block">TOKEN: {apt.tokenNo}</span>
                              <p className="text-xs font-semibold text-charcoal-800 truncate leading-tight mt-0.5">{apt.patientName}</p>
                            </div>
                            <span className="text-[9px] text-gray-400 font-mono font-semibold">
                              {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-primary bg-primary-50 px-2 py-0.5 rounded w-fit uppercase">
                    {day.appointments.length} Total Patients
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

      {/* Patient history dossier inspector modal */}
      {patientHistoryName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={20} />
                <h3 className="font-display font-semibold text-base text-charcoal-900">
                  Dossier: {patientHistoryName} — Past Visits
                </h3>
              </div>
              <button onClick={() => setPatientHistoryName(null)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-charcoal-400">
                A chronological history of patient diagnostic reports and clinic visits on file for Millennium Diagnostic Centre.
              </p>

              <div className="space-y-3.5 max-h-80 overflow-y-auto">
                {getPatientHistory(patientHistoryName).map((hist, idx) => (
                  <div key={idx} className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl relative">
                    <span className="absolute top-3 right-3 text-[10px] font-mono text-gray-400 font-semibold">{hist.date}</span>
                    <span className="text-[9px] uppercase font-bold text-primary block">{hist.facility}</span>
                    <p className="text-xs font-bold text-charcoal-800 mt-1">{hist.type}</p>
                    <div className="mt-2 text-[11px] text-charcoal-600 bg-white p-2 rounded border border-gray-100 font-mono font-medium">
                      Result/Status: <span className="text-primary font-bold">{hist.result}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setPatientHistoryName(null)}
              className="w-full mt-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal-900 text-xs font-bold rounded-xl"
            >
              Close Dossier
            </button>
          </div>
        </div>
      )}

      {/* Profile Alteration request modal */}
      {showRequestChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-2.5 text-primary mb-4">
              <Send size={20} />
              <h3 className="font-display font-semibold text-base text-charcoal-900">
                Request Profile Alterations
              </h3>
            </div>

            <form onSubmit={handleSendChangeRequest} className="space-y-4">
              <p className="text-xs text-charcoal-400">
                Describe the details you wish to alter (schedule, timing, fees, qualifications). This request will log inside compliance files and notify operations super-admin.
              </p>

              <textarea
                required
                rows={4}
                value={changeRequestText}
                onChange={(e) => setChangeRequestText(e.target.value)}
                placeholder="e.g. Please update my Friday consultations hours to 05:00 PM - 08:00 PM instead of 04:00 PM - 07:00 PM starting next week."
                className="w-full p-3 bg-gray-50 border border-gray-100 focus:bg-white rounded-lg text-xs focus:ring-1 focus:ring-primary-100 focus:outline-none"
              />

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setShowRequestChangeModal(false)}
                  className="px-3 py-1.5 text-xs text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white text-xs font-bold rounded shadow-md hover:bg-primary-600"
                >
                  Submit Request Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
