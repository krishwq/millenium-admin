import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Doctor, DoctorSchedule, DoctorStatus } from '../types';
import { 
  Plus, Search, Stethoscope, UserPlus, Phone, MapPin, 
  Trash2, Edit, Check, AlertCircle, Copy, CheckSquare, X, ShieldAlert 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { TableSkeleton, EmptyState } from '../components/FeedbackStates';

const SPECIALIZATIONS = [
  'Cardiology', 
  'Pathology & Biochemistry', 
  'Radiology & Imaging', 
  'Endocrinology', 
  'General Medicine', 
  'Pediatrics', 
  'Neurology',
  'Orthopedics'
];

const PRESET_PHOTOS = [
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=200&auto=format&fit=crop'
];

export const DoctorManagement: React.FC = () => {
  const { doctors, addDoctor, updateDoctor, softDeleteDoctor, toggleDoctorStatus } = useApp();
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');
  const [selectedUnit, setSelectedUnit] = useState('All');

  // Modal control states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState<Doctor | null>(null);
  
  // Credentials Success Modal state
  const [showCredsModal, setShowCredsModal] = useState(false);
  const [newlyCreatedCreds, setNewlyCreatedCreds] = useState<{ id: string, name: string, pass: string } | null>(null);

  // Repeatable Consultation Days & Timing Slots state (Form State)
  const [scheduleSlots, setScheduleSlots] = useState<DoctorSchedule[]>([{ day: 'Monday', time: '09:00 AM - 12:00 PM' }]);

  // Add/Edit Form State
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    qualification: '',
    specialization: SPECIALIZATIONS[0],
    units: [] as string[],
    photoUrl: PRESET_PHOTOS[0],
    consultationFee: 500,
    status: 'Active' as DoctorStatus
  });

  const handleAddSlot = () => {
    setScheduleSlots([...scheduleSlots, { day: 'Monday', time: '09:00 AM - 12:00 PM' }]);
  };

  const handleRemoveSlot = (index: number) => {
    if (scheduleSlots.length === 1) {
      toast.error('At least one consultation schedule slot is required.');
      return;
    }
    setScheduleSlots(scheduleSlots.filter((_, i) => i !== index));
  };

  const handleSlotChange = (index: number, field: keyof DoctorSchedule, value: string) => {
    const updated = [...scheduleSlots];
    updated[index] = { ...updated[index], [field]: value };
    setScheduleSlots(updated);
  };

  const handleUnitToggle = (unit: string) => {
    const current = [...formData.units];
    if (current.includes(unit)) {
      setFormData({ ...formData, units: current.filter(u => u !== unit) });
    } else {
      setFormData({ ...formData, units: [...current, unit] });
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      mobile: '',
      qualification: '',
      specialization: SPECIALIZATIONS[0],
      units: ['Unit 1'],
      photoUrl: PRESET_PHOTOS[Math.floor(Math.random() * PRESET_PHOTOS.length)],
      consultationFee: 500,
      status: 'Active'
    });
    setScheduleSlots([{ day: 'Monday', time: '09:00 AM - 12:00 PM' }]);
    setIsAddOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.mobile || !formData.qualification) {
      toast.error('Please fill in all required clinical inputs.');
      return;
    }
    if (formData.units.length === 0) {
      toast.error('Please assign at least one physical unit location.');
      return;
    }

    const created = addDoctor({
      name: formData.name,
      mobile: formData.mobile,
      qualification: formData.qualification,
      specialization: formData.specialization,
      units: formData.units,
      schedule: scheduleSlots,
      photoUrl: formData.photoUrl,
      consultationFee: Number(formData.consultationFee),
      status: formData.status,
    });

    setIsAddOpen(false);
    setNewlyCreatedCreds({
      id: created.id,
      name: created.name,
      pass: created.tempPassword || 'password'
    });
    setShowCredsModal(true);
    toast.success(`Successfully registered Dr. ${created.name}`);
  };

  const handleOpenEdit = (doc: Doctor) => {
    setActiveDoctor(doc);
    setFormData({
      name: doc.name,
      mobile: doc.mobile,
      qualification: doc.qualification,
      specialization: doc.specialization,
      units: doc.units,
      photoUrl: doc.photoUrl,
      consultationFee: doc.consultationFee,
      status: doc.status
    });
    setScheduleSlots(doc.schedule);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoctor) return;

    if (!formData.name || !formData.mobile || !formData.qualification) {
      toast.error('Required fields are missing.');
      return;
    }
    if (formData.units.length === 0) {
      toast.error('At least one assigned unit location is required.');
      return;
    }

    updateDoctor({
      ...activeDoctor,
      name: formData.name,
      mobile: formData.mobile,
      qualification: formData.qualification,
      specialization: formData.specialization,
      units: formData.units,
      schedule: scheduleSlots,
      photoUrl: formData.photoUrl,
      consultationFee: Number(formData.consultationFee),
      status: formData.status
    });

    setIsEditOpen(false);
    toast.success('Doctor details updated successfully.');
  };

  const handleCopyCreds = () => {
    if (!newlyCreatedCreds) return;
    const txt = `User ID: ${newlyCreatedCreds.id}\nTemp Password: ${newlyCreatedCreds.pass}`;
    navigator.clipboard.writeText(txt);
    toast.success('Credentials copied to clipboard!');
  };

  // Filter and Search logic
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSpec = selectedSpecialization === 'All' || doc.specialization === selectedSpecialization;
    const matchesUnit = selectedUnit === 'All' || doc.units.includes(selectedUnit);

    return matchesSearch && matchesSpec && matchesUnit;
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Search and Action Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search by ID, name, specialization..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-50"
            />
          </div>

          {/* Specialty Dropdown */}
          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none focus:ring-2"
          >
            <option value="All">All Specializations</option>
            {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Unit Dropdown */}
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none focus:ring-2"
          >
            <option value="All">All Physical Units</option>
            <option value="Unit 1">Unit 1 (Kolkata)</option>
            <option value="Unit 2">Unit 2 (Salt Lake)</option>
          </select>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600 transition-all cursor-pointer whitespace-nowrap"
        >
          <UserPlus size={16} />
          <span>Register New Doctor</span>
        </button>
      </div>

      {/* Grid listing */}
      {filteredDoctors.length === 0 ? (
        <EmptyState 
          title="No doctors matched search filters"
          description="Refine your keyword queries or add a new doctor using the button above."
          onAction={() => {
            setSearchQuery('');
            setSelectedSpecialization('All');
            setSelectedUnit('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDoctors.map(doc => (
            <div key={doc.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
              
              {/* Header card info */}
              <div className="p-5 flex gap-4">
                <img 
                  src={doc.photoUrl} 
                  alt={doc.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover border border-gray-100 flex-shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-mono text-charcoal-400 font-semibold bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-md">
                    {doc.id}
                  </span>
                  <h3 className="font-display font-semibold text-sm text-charcoal-900 mt-1 truncate">
                    {doc.name}
                  </h3>
                  <p className="text-xs text-primary font-medium truncate">
                    {doc.specialization}
                  </p>
                  <p className="text-[11px] text-charcoal-400 truncate mt-0.5 font-medium">
                    {doc.qualification}
                  </p>
                </div>
              </div>

              {/* Status & Settings info */}
              <div className="px-5 py-3 bg-gray-50/50 border-t border-b border-gray-50 flex items-center justify-between text-[11px] text-charcoal-600">
                <div className="flex items-center gap-1.5">
                  <Phone size={12} className="text-charcoal-400" />
                  <span>+91 {doc.mobile}</span>
                </div>
                <div className="flex gap-1">
                  {doc.units.map(u => (
                    <span key={u} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 font-bold rounded text-[9px]">
                      {u}
                    </span>
                  ))}
                </div>
              </div>

              {/* Schedule listing summary */}
              <div className="p-5 flex-1 space-y-2">
                <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block">
                  Consultation Schedule
                </span>
                <div className="space-y-1">
                  {doc.schedule.map((slot, sIdx) => (
                    <div key={sIdx} className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-charcoal-800">{slot.day}</span>
                      <span className="text-charcoal-400 font-mono text-[11px]">{slot.time}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-gray-50 flex justify-between items-center text-xs font-semibold">
                  <span className="text-charcoal-400">Consultation Fee:</span>
                  <span className="text-charcoal-800 font-bold">₹{doc.consultationFee}</span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-4 border-t border-gray-50 bg-gray-50/20 flex items-center justify-between gap-2">
                
                {/* Active / On-Leave Status Selector Toggle */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-charcoal-400">STATUS:</span>
                  <select
                    value={doc.status}
                    onChange={(e) => toggleDoctorStatus(doc.id, e.target.value as DoctorStatus)}
                    className={`text-[10px] font-bold px-2 py-1 rounded-md border focus:outline-none focus:ring-1 ${
                      doc.status === 'Active' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : doc.status === 'On-Leave'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : 'bg-red-50 text-red-700 border-red-100'
                    }`}
                  >
                    <option value="Active">Active</option>
                    <option value="On-Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(doc)}
                    className="p-1.5 hover:bg-gray-100 text-charcoal-600 rounded-lg transition-colors cursor-pointer"
                    title="Edit Doctor Details"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    disabled={doc.status === 'Inactive'}
                    onClick={() => {
                      if (confirm(`Are you sure you want to deactivate Dr. ${doc.name}?`)) {
                        softDeleteDoctor(doc.id);
                        toast.success(`Deactivated Dr. ${doc.name}`);
                      }
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      doc.status === 'Inactive' 
                        ? 'text-gray-300' 
                        : 'text-danger hover:bg-red-50'
                    }`}
                    title="Soft Delete Doctor"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* Register/Add Doctor Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-primary">
                <UserPlus size={22} />
                <h3 className="font-display font-semibold text-lg text-charcoal-900">
                  Register Diagnostic Consultant
                </h3>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              
              {/* Doctor Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Doctor Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Rajesh Verma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9876543210"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Medical Qualification *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MD, DM (Cardiology)"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Specialization Specialty *
                  </label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  >
                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Fee and Location assigns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Consultation Fee (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="500"
                    value={formData.consultationFee}
                    onChange={(e) => setFormData({ ...formData, consultationFee: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
                    Physical Unit Assignment *
                  </label>
                  <div className="flex gap-4 items-center">
                    <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.units.includes('Unit 1')}
                        onChange={() => handleUnitToggle('Unit 1')}
                        className="rounded text-primary focus:ring-primary-50"
                      />
                      <span>Unit 1 (Kolkata)</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.units.includes('Unit 2')}
                        onChange={() => handleUnitToggle('Unit 2')}
                        className="rounded text-primary focus:ring-primary-50"
                      />
                      <span>Unit 2 (Salt Lake)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Repeatable Schedule Rows */}
              <div className="space-y-2 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-charcoal-800 uppercase tracking-wider">
                    Consultation Schedule Blocks
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="flex items-center gap-1 text-primary text-xs font-bold hover:underline"
                  >
                    <Plus size={14} />
                    <span>Add Slot</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {scheduleSlots.map((slot, index) => (
                    <div key={index} className="flex gap-3 items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100 animate-in slide-in-from-top-1">
                      <select
                        value={slot.day}
                        onChange={(e) => handleSlotChange(index, 'day', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-100 rounded-md text-xs focus:outline-none focus:ring-1"
                      >
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Thursday">Thursday</option>
                        <option value="Friday">Friday</option>
                        <option value="Saturday">Saturday</option>
                        <option value="Sunday">Sunday</option>
                      </select>
                      
                      <input
                        type="text"
                        placeholder="e.g. 10:00 AM - 01:00 PM"
                        value={slot.time}
                        onChange={(e) => handleSlotChange(index, 'time', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-100 rounded-md text-xs focus:outline-none focus:ring-1"
                      />

                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        className="p-1 text-danger hover:bg-red-50 rounded"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600 transition-colors"
                >
                  Confirm Registration
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Edit Doctor Modal */}
      {isEditOpen && activeDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-charcoal-900">
                <Edit size={20} className="text-primary" />
                <h3 className="font-display font-semibold text-lg">
                  Edit Clinical Consultant ({activeDoctor.id})
                </h3>
              </div>
              <button onClick={() => setIsEditOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Doctor Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Medical Qualification *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Specialization Specialty *
                  </label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50"
                  >
                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1">
                    Consultation Fee (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.consultationFee}
                    onChange={(e) => setFormData({ ...formData, consultationFee: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
                    Physical Unit Assignment *
                  </label>
                  <div className="flex gap-4 items-center">
                    <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.units.includes('Unit 1')}
                        onChange={() => handleUnitToggle('Unit 1')}
                        className="rounded text-primary"
                      />
                      <span>Unit 1 (Kolkata)</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.units.includes('Unit 2')}
                        onChange={() => handleUnitToggle('Unit 2')}
                        className="rounded text-primary"
                      />
                      <span>Unit 2 (Salt Lake)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Schedule slot blocks */}
              <div className="space-y-2 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-charcoal-800 uppercase tracking-wider">
                    Consultation Schedule Blocks
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="flex items-center gap-1 text-primary text-xs font-bold hover:underline"
                  >
                    <Plus size={14} />
                    <span>Add Slot</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {scheduleSlots.map((slot, index) => (
                    <div key={index} className="flex gap-3 items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100 animate-in slide-in-from-top-1">
                      <select
                        value={slot.day}
                        onChange={(e) => handleSlotChange(index, 'day', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-100 rounded-md text-xs"
                      >
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Thursday">Thursday</option>
                        <option value="Friday">Friday</option>
                        <option value="Saturday">Saturday</option>
                        <option value="Sunday">Sunday</option>
                      </select>
                      
                      <input
                        type="text"
                        value={slot.time}
                        onChange={(e) => handleSlotChange(index, 'time', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-100 rounded-md text-xs focus:ring-1"
                      />

                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        className="p-1 text-danger hover:bg-red-50 rounded animate-in"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600 transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Copy Credentials Success Modal */}
      {showCredsModal && newlyCreatedCreds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-3">
                <ShieldAlert size={26} />
              </div>
              <h3 className="font-display font-bold text-lg text-charcoal-900">
                Staff Credentials Generated
              </h3>
              <p className="text-xs text-charcoal-400 mt-1">
                Copy the temporary access keys for Dr. <span className="font-semibold text-charcoal-800">{newlyCreatedCreds.name}</span> below. This password must be reset on their first login.
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl space-y-2.5 mb-5 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">USER ID:</span>
                <span className="font-bold text-charcoal-900">{newlyCreatedCreds.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">TEMP PASSWORD:</span>
                <span className="font-bold text-primary font-sans bg-primary-50 px-2 py-0.5 rounded">{newlyCreatedCreds.pass}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCopyCreds}
                className="flex-1 py-2.5 bg-primary hover:bg-primary-600 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy size={14} />
                <span>Copy Credentials</span>
              </button>
              <button
                onClick={() => setShowCredsModal(false)}
                className="px-4 py-2.5 border border-gray-100 hover:bg-gray-50 text-charcoal-600 font-bold text-xs rounded-lg transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
