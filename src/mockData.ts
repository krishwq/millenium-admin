import { Doctor, Test, TestPackage, TestAppointment, DoctorAppointment, AuditLogEntry, SettingsConfig } from './types';

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'DOC-1024',
    name: 'Dr. Amit Sharma',
    mobile: '9876543210',
    qualification: 'MD, DM (Cardiology)',
    specialization: 'Cardiology',
    units: ['Unit 1', 'Unit 2'],
    schedule: [
      { day: 'Monday', time: '10:00 AM - 01:00 PM' },
      { day: 'Wednesday', time: '10:00 AM - 01:00 PM' },
      { day: 'Friday', time: '04:00 PM - 07:00 PM' }
    ],
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop',
    consultationFee: 800,
    status: 'Active',
    isFirstLogin: false,
  },
  {
    id: 'DOC-2048',
    name: 'Dr. Sunita Rao',
    mobile: '9812345678',
    qualification: 'MD (Pathology)',
    specialization: 'Pathology & Biochemistry',
    units: ['Unit 1'],
    schedule: [
      { day: 'Tuesday', time: '11:00 AM - 02:00 PM' },
      { day: 'Thursday', time: '11:00 AM - 02:00 PM' }
    ],
    photoUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=200&auto=format&fit=crop',
    consultationFee: 500,
    status: 'Active',
    isFirstLogin: true, // Needs password reset on first login
    tempPassword: 'DOC-password-1',
  },
  {
    id: 'DOC-3056',
    name: 'Dr. Vivek Mehra',
    mobile: '9432109876',
    qualification: 'MD (Radiology)',
    specialization: 'Radiology & Imaging',
    units: ['Unit 2'],
    schedule: [
      { day: 'Monday', time: '02:00 PM - 05:00 PM' },
      { day: 'Tuesday', time: '02:00 PM - 05:00 PM' },
      { day: 'Thursday', time: '02:00 PM - 05:00 PM' }
    ],
    photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
    consultationFee: 600,
    status: 'Active',
    isFirstLogin: false,
  },
  {
    id: 'DOC-4122',
    name: 'Dr. Aisha Khan',
    mobile: '9345678912',
    qualification: 'MD, Ph.D (Endocrinology)',
    specialization: 'Endocrinology',
    units: ['Unit 1', 'Unit 2'],
    schedule: [
      { day: 'Wednesday', time: '03:00 PM - 06:00 PM' },
      { day: 'Saturday', time: '10:00 AM - 01:00 PM' }
    ],
    photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=200&auto=format&fit=crop',
    consultationFee: 1000,
    status: 'On-Leave',
    isFirstLogin: false,
  }
];

export const INITIAL_TESTS: Test[] = [
  // Biochemistry
  { id: 'T-101', name: 'Blood Sugar Fasting (FBs)', category: 'Biochemistry', price: 150, homeCollection: true, sampleType: 'Fluoride Plasma', tat: '4 Hours', fastingRequired: true, isArchived: false },
  { id: 'T-102', name: 'HbA1c (Glycated Haemoglobin)', category: 'Biochemistry', price: 350, homeCollection: true, sampleType: 'EDTA Whole Blood', tat: '6 Hours', fastingRequired: false, isArchived: false },
  { id: 'T-103', name: 'Lipid Profile (Cholesterol, HDL, LDL, Triglycerides)', category: 'Biochemistry', price: 650, homeCollection: true, sampleType: 'Serum', tat: '8 Hours', fastingRequired: true, isArchived: false },
  { id: 'T-104', name: 'Liver Function Test (LFT)', category: 'Biochemistry', price: 750, homeCollection: true, sampleType: 'Serum', tat: '8 Hours', fastingRequired: false, isArchived: false },
  { id: 'T-105', name: 'Kidney Function Test (KFT/RFT)', category: 'Biochemistry', price: 750, homeCollection: true, sampleType: 'Serum & Urine', tat: '8 Hours', fastingRequired: false, isArchived: false },
  { id: 'T-106', name: 'Thyroid Profile (T3, T4, TSH Ultra)', category: 'Biochemistry', price: 450, homeCollection: true, sampleType: 'Serum', tat: '6 Hours', fastingRequired: false, isArchived: false },

  // Radiology
  { id: 'T-201', name: 'Ultrasound (USG) Whole Abdomen', category: 'Radiology', price: 1500, homeCollection: false, sampleType: 'N/A (Scan)', tat: '1 Hour', fastingRequired: true, isArchived: false },
  { id: 'T-202', name: 'X-Ray Chest PA View', category: 'Radiology', price: 400, homeCollection: false, sampleType: 'N/A (Scan)', tat: '1 Hour', fastingRequired: false, isArchived: false },
  { id: 'T-203', name: 'MRI Brain / Head Scan', category: 'Radiology', price: 6500, homeCollection: false, sampleType: 'N/A (Scan)', tat: '24 Hours', fastingRequired: false, isArchived: false },
  { id: 'T-204', name: 'CT Scan Paranasal Sinuses (PNS)', category: 'Radiology', price: 3000, homeCollection: false, sampleType: 'N/A (Scan)', tat: '12 Hours', fastingRequired: false, isArchived: false },

  // ECG & Cardiology Tests
  { id: 'T-301', name: '12-Lead Electrocardiogram (ECG)', category: 'ECG', price: 300, homeCollection: true, sampleType: 'N/A (Electrodes)', tat: '30 Minutes', fastingRequired: false, isArchived: false },
  { id: 'T-302', name: 'Echocardiography (2D Echo)', category: 'ECG', price: 2000, homeCollection: false, sampleType: 'N/A (Ultrasound)', tat: '2 Hours', fastingRequired: false, isArchived: false },

  // Genetic & Pathology
  { id: 'T-401', name: 'Complete Blood Count (CBC)', category: 'Pathology', price: 299, homeCollection: true, sampleType: 'EDTA Whole Blood', tat: '4 Hours', fastingRequired: false, isArchived: false },
  { id: 'T-402', name: 'Karyotyping (Genetic Study)', category: 'Genetic', price: 4500, homeCollection: true, sampleType: 'Heparinised Blood', tat: '7 Days', fastingRequired: false, isArchived: false },
];

export const INITIAL_PACKAGES: TestPackage[] = [
  {
    id: 'PKG-501',
    name: 'Executive Full Body Health Checkup',
    description: 'Comprehensive evaluation of liver, kidneys, heart, thyroid, and blood status. Includes CBC, LFT, KFT, Lipid Profile, and HbA1c.',
    testIds: ['T-102', 'T-103', 'T-104', 'T-105', 'T-106', 'T-401'],
    price: 3449,
    discountPrice: 2499,
    isArchived: false,
  },
  {
    id: 'PKG-502',
    name: 'Cardiac Risk Screening Panel',
    description: 'Specialized panel to detect cardiovascular risks early. Includes ECG, Lipid Profile, and Blood Sugar Fasting.',
    testIds: ['T-101', 'T-103', 'T-301'],
    price: 1100,
    discountPrice: 899,
    isArchived: false,
  },
  {
    id: 'PKG-503',
    name: 'Diabetic Health Package',
    description: 'Essential monitoring tests for diabetic patients. Fasting blood sugar, HbA1c, and Kidney Function.',
    testIds: ['T-101', 'T-102', 'T-105'],
    price: 1250,
    discountPrice: 950,
    isArchived: false,
  }
];

export const INITIAL_TEST_APPOINTMENTS: TestAppointment[] = [
  {
    id: 'T-APT-1001',
    patientName: 'John Doe',
    mobile: '9888877777',
    testIds: ['T-102', 'T-103'],
    unit: 'Unit 1',
    mode: 'Home Collection',
    dateTime: '2026-07-20T08:30:00',
    status: 'Confirmed',
    amount: 1000,
    phlebotomist: 'Suresh Kumar',
  },
  {
    id: 'T-APT-1002',
    patientName: 'Ramesh Patel',
    mobile: '9123451234',
    testIds: ['T-201'],
    unit: 'Unit 2',
    mode: 'Unit Visit',
    dateTime: '2026-07-19T10:00:00',
    status: 'Completed',
    amount: 1500,
    reportPdfUrl: 'demo-report-ramesh-patel.pdf',
  },
  {
    id: 'T-APT-1003',
    patientName: 'Sarah Jenkins',
    mobile: '9555123456',
    packageId: 'PKG-501',
    testIds: ['T-102', 'T-103', 'T-104', 'T-105', 'T-106', 'T-401'],
    unit: 'Unit 1',
    mode: 'Home Collection',
    dateTime: '2026-07-20T07:00:00',
    status: 'Pending',
    amount: 2499,
  },
  {
    id: 'T-APT-1004',
    patientName: 'Meera Deshmukh',
    mobile: '9444555666',
    testIds: ['T-106', 'T-301'],
    unit: 'Unit 1',
    mode: 'Unit Visit',
    dateTime: '2026-07-19T11:30:00',
    status: 'Report Ready',
    amount: 750,
    reportPdfUrl: 'demo-report-meera.pdf',
  },
  {
    id: 'T-APT-1005',
    patientName: 'Aditya Sen',
    mobile: '9877766655',
    testIds: ['T-203'],
    unit: 'Unit 2',
    mode: 'Unit Visit',
    dateTime: '2026-07-21T15:00:00',
    status: 'Confirmed',
    amount: 6500,
  },
  {
    id: 'T-APT-1006',
    patientName: 'Kavita Iyer',
    mobile: '9333222111',
    testIds: ['T-401'],
    unit: 'Unit 2',
    mode: 'Home Collection',
    dateTime: '2026-07-18T09:00:00',
    status: 'Completed',
    amount: 299,
    phlebotomist: 'Vikram Singh',
    reportPdfUrl: 'demo-report-kavita.pdf'
  },
  {
    id: 'T-APT-1007',
    patientName: 'Devendra Joshi',
    mobile: '9777555333',
    testIds: ['T-101', 'T-102'],
    unit: 'Unit 1',
    mode: 'Unit Visit',
    dateTime: '2026-07-17T08:00:00',
    status: 'Cancelled',
    amount: 500,
  },
  {
    id: 'T-APT-1008',
    patientName: 'Sunita Mishra',
    mobile: '9900881122',
    packageId: 'PKG-502',
    testIds: ['T-101', 'T-103', 'T-301'],
    unit: 'Unit 1',
    mode: 'Home Collection',
    dateTime: '2026-07-19T06:30:00',
    status: 'Sample Collected',
    amount: 899,
    phlebotomist: 'Suresh Kumar',
  }
];

export const INITIAL_DOCTOR_APPOINTMENTS: DoctorAppointment[] = [
  {
    id: 'D-APT-1001',
    patientName: 'Rajesh Verma',
    mobile: '9000011111',
    doctorId: 'DOC-1024',
    unit: 'Unit 1',
    dateTime: '2026-07-20T10:30:00',
    tokenNo: 1,
    status: 'Confirmed'
  },
  {
    id: 'D-APT-1002',
    patientName: 'Shalini Sharma',
    mobile: '9111122222',
    doctorId: 'DOC-1024',
    unit: 'Unit 1',
    dateTime: '2026-07-20T11:00:00',
    tokenNo: 2,
    status: 'Pending'
  },
  {
    id: 'D-APT-1003',
    patientName: 'Vinod Nair',
    mobile: '9222233333',
    doctorId: 'DOC-2048',
    unit: 'Unit 1',
    dateTime: '2026-07-19T11:30:00',
    tokenNo: 1,
    status: 'Completed'
  },
  {
    id: 'D-APT-1004',
    patientName: 'Pranav Kulkarni',
    mobile: '9333344444',
    doctorId: 'DOC-3056',
    unit: 'Unit 2',
    dateTime: '2026-07-19T14:30:00',
    tokenNo: 1,
    status: 'Completed'
  },
  {
    id: 'D-APT-1005',
    patientName: 'Anil Gupta',
    mobile: '9444455555',
    doctorId: 'DOC-3056',
    unit: 'Unit 2',
    dateTime: '2026-07-20T15:00:00',
    tokenNo: 1,
    status: 'Confirmed'
  },
  {
    id: 'D-APT-1006',
    patientName: 'Reema Sengupta',
    mobile: '9555566666',
    doctorId: 'DOC-1024',
    unit: 'Unit 2',
    dateTime: '2026-07-17T16:30:00',
    tokenNo: 1,
    status: 'Completed'
  },
  {
    id: 'D-APT-1007',
    patientName: 'Girish Hegde',
    mobile: '9666677777',
    doctorId: 'DOC-2048',
    unit: 'Unit 1',
    dateTime: '2026-07-19T12:00:00',
    tokenNo: 2,
    status: 'No-Show'
  },
  {
    id: 'D-APT-1008',
    patientName: 'Kriti Deshmukh',
    mobile: '9777788888',
    doctorId: 'DOC-1024',
    unit: 'Unit 1',
    dateTime: '2026-07-20T12:00:00',
    tokenNo: 3,
    status: 'Confirmed'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  { id: 'LOG-001', timestamp: '2026-07-19T09:00:00', user: 'ADMIN', action: 'System Setup', details: 'Initialized database and seeded default doctors and tests catalog.' },
  { id: 'LOG-002', timestamp: '2026-07-19T10:15:00', user: 'ADMIN', action: 'Add Doctor', details: 'Registered new endocrinologist Dr. Aisha Khan under ID DOC-4122.' },
  { id: 'LOG-003', timestamp: '2026-07-19T11:40:00', user: 'DOC-1024', action: 'Update Booking', details: 'Dr. Amit Sharma marked patient Reema Sengupta (D-APT-1006) as Completed.' },
  { id: 'LOG-004', timestamp: '2026-07-19T14:30:00', user: 'ADMIN', action: 'Update Appointment', details: 'Changed Test Appointment T-APT-1004 (Meera Deshmukh) status to Report Ready.' },
  { id: 'LOG-005', timestamp: '2026-07-19T16:10:00', user: 'DOC-3056', action: 'Seen Patient', details: 'Dr. Vivek Mehra marked patient Pranav Kulkarni (D-APT-1004) as Completed.' },
  { id: 'LOG-006', timestamp: '2026-07-19T18:00:00', user: 'ADMIN', action: 'Update Test Catalog', details: 'Updated price for Complete Blood Count (CBC) from 250 to 299.' },
];

export const DEFAULT_SETTINGS: SettingsConfig = {
  unit1: {
    address: 'Millennium Diagnostic Centre, Building 4A, Park Street, Kolkata - 700016',
    contact: '+91 33 2244 5566',
    workingHours: '07:00 AM - 08:00 PM (Mon-Sat), 07:00 AM - 02:00 PM (Sun)'
  },
  unit2: {
    address: 'Millennium Diagnostic Centre, Salt Lake Sector V, Near Wipro Crossing, Kolkata - 700091',
    contact: '+91 33 4004 8899',
    workingHours: '07:00 AM - 08:00 PM (Mon-Sat), Closed (Sun)'
  },
  whatsappTemplate: 'Hello {patientName}, your test appointment {appointmentId} for {testNames} is now {status}. Thank you for choosing Millennium Diagnostic Centre.',
  smsTemplate: 'MDC Alert: Dear {patientName}, your appointment status is {status}. Contact {unitContact} for details.'
};
