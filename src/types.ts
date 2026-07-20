export type DoctorStatus = 'Active' | 'Inactive' | 'On-Leave';
export type TestAppointmentStatus = 'Pending' | 'Confirmed' | 'Sample Collected' | 'Report Ready' | 'Completed' | 'Cancelled';
export type DoctorAppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'No-Show' | 'Cancelled';

export interface DoctorSchedule {
  day: string; // e.g. "Monday", "Tuesday", etc.
  time: string; // e.g. "09:00 AM - 12:00 PM"
}

export interface Doctor {
  id: string; // e.g. DOC-1024
  name: string;
  mobile: string;
  qualification: string;
  specialization: string;
  units: string[]; // ['Unit 1', 'Unit 2']
  schedule: DoctorSchedule[];
  photoUrl: string;
  consultationFee: number;
  status: DoctorStatus;
  isFirstLogin: boolean;
  tempPassword?: string;
}

export interface Test {
  id: string;
  name: string;
  category: string;
  price: number;
  homeCollection: boolean;
  sampleType: string;
  tat: string;
  fastingRequired: boolean;
  isArchived: boolean;
}

export interface TestPackage {
  id: string;
  name: string;
  description: string;
  testIds: string[];
  price: number;
  discountPrice: number;
  isArchived: boolean;
}

export interface TestAppointment {
  id: string; // T-APT-1001
  patientName: string;
  mobile: string;
  testIds: string[];
  packageId?: string; // Optional if booked as a package
  unit: string; // 'Unit 1' | 'Unit 2'
  mode: 'Home Collection' | 'Unit Visit';
  dateTime: string;
  status: TestAppointmentStatus;
  amount: number;
  phlebotomist?: string;
  reportPdfUrl?: string;
}

export interface DoctorAppointment {
  id: string; // D-APT-1001
  patientName: string;
  mobile: string;
  doctorId: string;
  unit: string; // 'Unit 1' | 'Unit 2'
  dateTime: string;
  tokenNo: number;
  status: DoctorAppointmentStatus;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string; // ADMIN or DOC-XXXX
  action: string;
  details: string;
}

export interface UnitConfig {
  address: string;
  contact: string;
  workingHours: string;
}

export interface SettingsConfig {
  unit1: UnitConfig;
  unit2: UnitConfig;
  whatsappTemplate: string;
  smsTemplate: string;
}
