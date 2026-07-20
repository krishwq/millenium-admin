import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { DoctorAppointment, DoctorAppointmentStatus } from '../types';
import { 
  Calendar, Search, Filter, Phone, Clock, Stethoscope, 
  CheckCircle, Plus, Eye, X, Check, Edit2, AlertCircle, RefreshCw 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { TableSkeleton, EmptyState } from '../components/FeedbackStates';

export const DoctorAppointments: React.FC = () => {
  const { 
    doctorAppointments, doctors, 
    addDoctorAppointment, updateDoctorAppointmentStatus, rescheduleDoctorAppointment 
  } = useApp();

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Reschedule state
  const [rescheduleAptId, setRescheduleAptId] = useState<string | null>(null);
  const [newDateTime, setNewDateTime] = useState('');

  // Create booking modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newBooking, setNewBooking] = useState({
    patientName: '',
    mobile: '',
    doctorId: doctors[0]?.id || '',
    unit: 'Unit 1',
    dateTime: '2026-07-20T10:00:00'
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooking.patientName || !newBooking.mobile || !newBooking.doctorId) {
      toast.error('All fields are mandatory.');
      return;
    }

    addDoctorAppointment({
      patientName: newBooking.patientName,
      mobile: newBooking.mobile,
      doctorId: newBooking.doctorId,
      unit: newBooking.unit,
      dateTime: newBooking.dateTime
    });

    setIsCreateOpen(false);
    setNewBooking({
      patientName: '',
      mobile: '',
      doctorId: doctors[0]?.id || '',
      unit: 'Unit 1',
      dateTime: '2026-07-20T10:00:00'
    });
    toast.success('OPD consultation booked successfully with token number assigned!');
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleAptId || !newDateTime) return;

    rescheduleDoctorAppointment(rescheduleAptId, newDateTime);
    setRescheduleAptId(null);
    setNewDateTime('');
    toast.success('Appointment rescheduled successfully. Queue token updated.');
  };

  // Filter application
  const filteredAppointments = doctorAppointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          apt.mobile.includes(searchQuery) ||
                          apt.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesUnit = selectedUnit === 'All' || apt.unit === selectedUnit;
    const matchesDoc = selectedDoctor === 'All' || apt.doctorId === selectedDoctor;
    const matchesStatus = selectedStatus === 'All' || apt.status === selectedStatus;

    return matchesSearch && matchesUnit && matchesDoc && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Top Filter Panel */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search patient, ID, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:outline-none"
            />
          </div>

          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Location Units</option>
            <option value="Unit 1">Unit 1 (Kolkata)</option>
            <option value="Unit 2">Unit 2 (Salt Lake)</option>
          </select>

          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Consulting Doctors</option>
            {doctors.filter(d => d.status !== 'Inactive').map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none"
          >
            <option value="All">All Queue Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="No-Show">No-Show</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow hover:bg-primary-600 transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          <span>Book OPD Consult</span>
        </button>
      </div>

      {/* Main Table */}
      {filteredAppointments.length === 0 ? (
        <EmptyState 
          title="No OPD doctor consults found"
          description="Try selecting a different filter or create a new consulting queue ticket."
          onAction={() => {
            setSearchQuery('');
            setSelectedUnit('All');
            setSelectedDoctor('All');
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
                  <th className="p-4">Doctor Assigned</th>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Schedule Date/Time</th>
                  <th className="p-4 text-center">Daily Token No.</th>
                  <th className="p-4">Fee (INR)</th>
                  <th className="p-4">Queue Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((apt) => {
                  const matchedDoc = doctors.find(d => d.id === apt.doctorId);
                  const docName = matchedDoc ? matchedDoc.name : 'Unknown';
                  const fee = matchedDoc ? matchedDoc.consultationFee : 500;
                  
                  const dateStr = new Date(apt.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                  const timeStr = new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  return (
                    <tr key={apt.id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-charcoal-600">{apt.id}</td>
                      <td className="p-4 font-semibold text-charcoal-900">{apt.patientName}</td>
                      <td className="p-4 text-charcoal-600">+91 {apt.mobile}</td>
                      <td className="p-4 font-semibold text-primary">{docName}</td>
                      <td className="p-4 text-charcoal-600">{apt.unit}</td>
                      <td className="p-4 font-medium">
                        <span className="block text-charcoal-800">{dateStr}</span>
                        <span className="text-gray-400 font-mono text-[10px]">{timeStr}</span>
                      </td>

                      {/* Daily Token Number */}
                      <td className="p-4 text-center">
                        <span className="inline-block px-3 py-1 bg-charcoal-900 text-white font-mono font-bold rounded-lg text-xs shadow-inner">
                          {apt.tokenNo}
                        </span>
                      </td>

                      <td className="p-4 font-mono font-bold text-charcoal-900">₹{fee}</td>

                      {/* Queue Status Select */}
                      <td className="p-4">
                        <select
                          value={apt.status}
                          onChange={(e) => updateDoctorAppointmentStatus(apt.id, e.target.value as DoctorAppointmentStatus)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-md border focus:outline-none ${
                            apt.status === 'Pending' 
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : apt.status === 'Confirmed'
                                ? 'bg-blue-50 text-blue-700 border-blue-100'
                                : apt.status === 'Completed'
                                  ? 'bg-success/10 text-success border-success/20'
                                  : apt.status === 'No-Show'
                                    ? 'bg-gray-100 text-gray-500 border-gray-200'
                                    : 'bg-red-50 text-red-700 border-red-100'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Seen / Completed</option>
                          <option value="No-Show">No-Show</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Queue actions */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setRescheduleAptId(apt.id);
                              setNewDateTime(apt.dateTime);
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded text-charcoal-600"
                            title="Reschedule Consultation"
                          >
                            <RefreshCw size={13} />
                          </button>
                          
                          <button
                            onClick={() => {
                              updateDoctorAppointmentStatus(apt.id, 'No-Show');
                              toast.success('Marked patient as No-Show');
                            }}
                            className="p-1.5 hover:bg-red-50 rounded text-danger"
                            title="Mark Patient No-Show"
                          >
                            <X size={13} />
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

      {/* Book Doctor Appointment Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 text-primary">
                <Stethoscope size={22} />
                <h3 className="font-display font-semibold text-base text-charcoal-900">
                  New Doctor OPD Consult Booking
                </h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shalini Roy"
                  value={newBooking.patientName}
                  onChange={(e) => setNewBooking({ ...newBooking, patientName: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:ring-primary-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                  Patient Contact Mobile *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9831098310"
                  value={newBooking.mobile}
                  onChange={(e) => setNewBooking({ ...newBooking, mobile: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                  Assign Consulting Doctor *
                </label>
                <select
                  value={newBooking.doctorId}
                  onChange={(e) => setNewBooking({ ...newBooking, doctorId: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                >
                  {doctors.filter(d => d.status !== 'Inactive').map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.specialization}) — Fee: ₹{d.consultationFee}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Operational Unit *
                  </label>
                  <select
                    value={newBooking.unit}
                    onChange={(e) => setNewBooking({ ...newBooking, unit: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  >
                    <option value="Unit 1">Unit 1 (Kolkata)</option>
                    <option value="Unit 2">Unit 2 (Salt Lake)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Date & Slot Timings *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newBooking.dateTime}
                    onChange={(e) => setNewBooking({ ...newBooking, dateTime: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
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
                  Assemble OPD Token
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleAptId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-2 text-primary mb-4">
              <RefreshCw size={18} />
              <h3 className="font-display font-semibold text-base text-charcoal-900">
                Reschedule OPD Appointment
              </h3>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1.5">
                  Select New Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={newDateTime}
                  onChange={(e) => setNewDateTime(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:ring-primary-50"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setRescheduleAptId(null)}
                  className="px-3 py-1.5 text-xs text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white text-xs font-bold rounded shadow-md hover:bg-primary-600"
                >
                  Apply Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
