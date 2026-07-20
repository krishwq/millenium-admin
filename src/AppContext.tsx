import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Doctor, Test, TestPackage, TestAppointment, DoctorAppointment, 
  AuditLogEntry, SettingsConfig, TestAppointmentStatus, DoctorAppointmentStatus, DoctorStatus 
} from './types';
import { 
  INITIAL_DOCTORS, INITIAL_TESTS, INITIAL_PACKAGES, 
  INITIAL_TEST_APPOINTMENTS, INITIAL_DOCTOR_APPOINTMENTS, 
  INITIAL_AUDIT_LOGS, DEFAULT_SETTINGS 
} from './mockData';

interface UserSession {
  role: 'Administrative' | 'Doctor';
  id: string;
  name: string;
  isFirstLogin?: boolean;
}

interface AppContextType {
  user: UserSession | null;
  doctors: Doctor[];
  tests: Test[];
  packages: TestPackage[];
  testAppointments: TestAppointment[];
  doctorAppointments: DoctorAppointment[];
  auditLogs: AuditLogEntry[];
  settings: SettingsConfig;
  
  // Auth Operations
  login: (role: 'Administrative' | 'Doctor', userId: string, password: string) => Promise<UserSession>;
  logout: () => void;
  changePassword: (userId: string, newPass: string) => void;
  resetPasswordRequest: (email: string) => Promise<boolean>;
  
  // Doctor Operations
  addDoctor: (docData: Omit<Doctor, 'id' | 'isFirstLogin' | 'tempPassword'>) => Doctor;
  updateDoctor: (doctor: Doctor) => void;
  softDeleteDoctor: (id: string) => void;
  toggleDoctorStatus: (id: string, status: DoctorStatus) => void;

  // Test Operations
  addTest: (testData: Omit<Test, 'id' | 'isArchived'>) => Test;
  updateTest: (test: Test) => void;
  softDeleteTest: (id: string) => void;
  addPackage: (pkgData: Omit<TestPackage, 'id' | 'isArchived'>) => TestPackage;
  bulkImportTests: (csvText: string) => { successCount: number; errors: string[] };
  
  // Appointment Operations
  addTestAppointment: (aptData: Omit<TestAppointment, 'id' | 'status'>) => TestAppointment;
  updateTestAppointmentStatus: (id: string, status: TestAppointmentStatus, phlebotomist?: string) => void;
  uploadReportPdf: (id: string, fileName: string) => void;
  addDoctorAppointment: (aptData: Omit<DoctorAppointment, 'id' | 'tokenNo' | 'status'>) => DoctorAppointment;
  updateDoctorAppointmentStatus: (id: string, status: DoctorAppointmentStatus) => void;
  rescheduleDoctorAppointment: (id: string, newDateTime: string) => void;

  // Settings
  updateSettings: (newSettings: SettingsConfig) => void;
  logAction: (username: string, action: string, details: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Session state
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('mdc_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.expiry > Date.now()) {
          return parsed.user;
        } else {
          localStorage.removeItem('mdc_session');
        }
      } catch (e) {
        console.error(e);
      }
    }
    return null;
  });

  // Base state
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = localStorage.getItem('mdc_doctors');
    return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
  });

  const [tests, setTests] = useState<Test[]>(() => {
    const saved = localStorage.getItem('mdc_tests');
    return saved ? JSON.parse(saved) : INITIAL_TESTS;
  });

  const [packages, setPackages] = useState<TestPackage[]>(() => {
    const saved = localStorage.getItem('mdc_packages');
    return saved ? JSON.parse(saved) : INITIAL_PACKAGES;
  });

  const [testAppointments, setTestAppointments] = useState<TestAppointment[]>(() => {
    const saved = localStorage.getItem('mdc_test_apts');
    return saved ? JSON.parse(saved) : INITIAL_TEST_APPOINTMENTS;
  });

  const [doctorAppointments, setDoctorAppointments] = useState<DoctorAppointment[]>(() => {
    const saved = localStorage.getItem('mdc_doc_apts');
    return saved ? JSON.parse(saved) : INITIAL_DOCTOR_APPOINTMENTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('mdc_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [settings, setSettings] = useState<SettingsConfig>(() => {
    const saved = localStorage.getItem('mdc_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('mdc_doctors', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem('mdc_tests', JSON.stringify(tests));
  }, [tests]);

  useEffect(() => {
    localStorage.setItem('mdc_packages', JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem('mdc_test_apts', JSON.stringify(testAppointments));
  }, [testAppointments]);

  useEffect(() => {
    localStorage.setItem('mdc_doc_apts', JSON.stringify(doctorAppointments));
  }, [doctorAppointments]);

  useEffect(() => {
    localStorage.setItem('mdc_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('mdc_settings', JSON.stringify(settings));
  }, [settings]);

  // Logging Helper
  const logAction = (username: string, action: string, details: string) => {
    const newEntry: AuditLogEntry = {
      id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      user: username,
      action,
      details,
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };

  // ═══════════════════════════════════════
  // AUTH OPERATIONS
  // ═══════════════════════════════════════

  const login = async (role: 'Administrative' | 'Doctor', userId: string, password: string): Promise<UserSession> => {
    // Simulated remote delay
    await new Promise(resolve => setTimeout(resolve, 600));

    // Admin login
    if (role === 'Administrative') {
      if (userId.toUpperCase() === 'ADMIN' && password === 'password') {
        const session: UserSession = {
          role: 'Administrative',
          id: 'ADMIN',
          name: 'Super Admin Operations'
        };
        setUser(session);
        // Store with 8 hour expiry
        localStorage.setItem('mdc_session', JSON.stringify({
          user: session,
          expiry: Date.now() + 8 * 60 * 60 * 1000
        }));
        logAction('ADMIN', 'Login Success', 'Administrative Admin logged in successfully.');
        return session;
      }
    } else {
      // Doctor login
      const matchedDoc = doctors.find(doc => doc.id.toUpperCase() === userId.toUpperCase());
      if (matchedDoc) {
        // If first login and tempPassword matches OR actual password
        const isTempMatch = matchedDoc.isFirstLogin && matchedDoc.tempPassword === password;
        const isStandardMatch = !matchedDoc.isFirstLogin && password === 'password'; // Mock constant pwd for simplicity

        if (isTempMatch || isStandardMatch) {
          const session: UserSession = {
            role: 'Doctor',
            id: matchedDoc.id,
            name: matchedDoc.name,
            isFirstLogin: matchedDoc.isFirstLogin
          };
          setUser(session);
          localStorage.setItem('mdc_session', JSON.stringify({
            user: session,
            expiry: Date.now() + 8 * 60 * 60 * 1000
          }));
          logAction(matchedDoc.id, 'Login Success', `Doctor ${matchedDoc.name} logged in successfully.`);
          return session;
        }
      }
    }
    logAction('SYSTEM', 'Login Failed', `Failed login attempt for user ${userId} under role ${role}`);
    throw new Error('Invalid User ID or Password.');
  };

  const logout = () => {
    const currentUser = user ? user.id : 'UNKNOWN';
    logAction(currentUser, 'Logout', 'User signed out from session.');
    setUser(null);
    localStorage.removeItem('mdc_session');
  };

  const changePassword = (userId: string, newPass: string) => {
    if (userId.startsWith('DOC-')) {
      setDoctors(prev => prev.map(doc => {
        if (doc.id === userId) {
          return { ...doc, isFirstLogin: false, tempPassword: undefined };
        }
        return doc;
      }));
      // Update active user session
      if (user && user.id === userId) {
        const updatedUser = { ...user, isFirstLogin: false };
        setUser(updatedUser);
        localStorage.setItem('mdc_session', JSON.stringify({
          user: updatedUser,
          expiry: Date.now() + 8 * 60 * 60 * 1000
        }));
      }
      logAction(userId, 'Password Changed', `Doctor completed mandatory first-login password change.`);
    } else {
      logAction(userId, 'Password Changed', `Admin password update simulated successfully.`);
    }
  };

  const resetPasswordRequest = async (email: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    logAction('SYSTEM', 'Password Reset Request', `Reset link request received for ${email}. Routing to super-admin...`);
    return true;
  };

  // ═══════════════════════════════════════
  // DOCTOR OPERATIONS
  // ═══════════════════════════════════════

  const addDoctor = (docData: Omit<Doctor, 'id' | 'isFirstLogin' | 'tempPassword'>): Doctor => {
    // Generate DOC-{4-digit}
    const suffix = Math.floor(1000 + Math.random() * 9000).toString();
    const newId = `DOC-${suffix}`;
    const tempPass = `MDC-${Math.floor(100000 + Math.random() * 900000)}`;

    const newDoctor: Doctor = {
      ...docData,
      id: newId,
      isFirstLogin: true,
      tempPassword: tempPass,
    };

    setDoctors(prev => [...prev, newDoctor]);
    logAction('ADMIN', 'Doctor Registered', `Added doctor ${newDoctor.name} (${newId}) with temp password ${tempPass}`);
    return newDoctor;
  };

  const updateDoctor = (updated: Doctor) => {
    setDoctors(prev => prev.map(d => d.id === updated.id ? updated : d));
    logAction('ADMIN', 'Doctor Updated', `Updated details for Dr. ${updated.name} (${updated.id})`);
  };

  const softDeleteDoctor = (id: string) => {
    setDoctors(prev => prev.map(d => {
      if (d.id === id) {
        logAction('ADMIN', 'Doctor Status Modified', `Soft-deleted/Deactivated Doctor ${d.name} (${id})`);
        return { ...d, status: 'Inactive' };
      }
      return d;
    }));
  };

  const toggleDoctorStatus = (id: string, newStatus: DoctorStatus) => {
    setDoctors(prev => prev.map(d => {
      if (d.id === id) {
        logAction('ADMIN', 'Doctor Status Modified', `Changed Doctor ${d.name} status to ${newStatus}`);
        return { ...d, status: newStatus };
      }
      return d;
    }));
  };

  // ═══════════════════════════════════════
  // TEST CATALOG OPERATIONS
  // ═══════════════════════════════════════

  const addTest = (testData: Omit<Test, 'id' | 'isArchived'>): Test => {
    const nextNum = tests.length > 0 
      ? Math.max(...tests.map(t => parseInt(t.id.replace('T-', '')))) + 1 
      : 101;
    
    const newTest: Test = {
      ...testData,
      id: `T-${nextNum}`,
      isArchived: false,
    };

    setTests(prev => [...prev, newTest]);
    logAction('ADMIN', 'Test Added', `Added new test catalog item: ${newTest.name} (${newTest.id})`);
    return newTest;
  };

  const updateTest = (updated: Test) => {
    setTests(prev => prev.map(t => t.id === updated.id ? updated : t));
    logAction('ADMIN', 'Test Catalog Updated', `Updated test details for ${updated.name} (${updated.id})`);
  };

  const softDeleteTest = (id: string) => {
    setTests(prev => prev.map(t => {
      if (t.id === id) {
        logAction('ADMIN', 'Test Catalog Updated', `Archived test catalog item: ${t.name} (${id})`);
        return { ...t, isArchived: true };
      }
      return t;
    }));
  };

  const addPackage = (pkgData: Omit<TestPackage, 'id' | 'isArchived'>): TestPackage => {
    const suffix = Math.floor(500 + Math.random() * 499);
    const newPackage: TestPackage = {
      ...pkgData,
      id: `PKG-${suffix}`,
      isArchived: false,
    };
    setPackages(prev => [...prev, newPackage]);
    logAction('ADMIN', 'Package Created', `Created package bundle: ${newPackage.name} for Rs. ${newPackage.discountPrice}`);
    return newPackage;
  };

  const bulkImportTests = (csvText: string): { successCount: number; errors: string[] } => {
    const lines = csvText.split('\n');
    let successCount = 0;
    const errors: string[] = [];

    lines.forEach((line, index) => {
      if (index === 0 || !line.trim()) return; // skip header
      try {
        const parts = line.split(',');
        if (parts.length < 6) {
          errors.push(`Row ${index + 1}: Insufficient columns`);
          return;
        }

        const [name, category, priceStr, homeColStr, sampleType, tat, fastingStr] = parts.map(p => p.trim());
        const price = parseFloat(priceStr);
        if (isNaN(price)) {
          errors.push(`Row ${index + 1}: Invalid price "${priceStr}"`);
          return;
        }

        addTest({
          name,
          category: category || 'General Biochemistry',
          price,
          homeCollection: homeColStr.toLowerCase() === 'yes' || homeColStr.toLowerCase() === 'true',
          sampleType: sampleType || 'Serum',
          tat: tat || '24 Hours',
          fastingRequired: fastingStr.toLowerCase() === 'yes' || fastingStr.toLowerCase() === 'true',
        });
        successCount++;
      } catch (e: any) {
        errors.push(`Row ${index + 1}: ${e.message}`);
      }
    });

    if (successCount > 0) {
      logAction('ADMIN', 'Bulk Test Import', `Imported ${successCount} test catalog items via CSV bulk tools.`);
    }
    return { successCount, errors };
  };

  // ═══════════════════════════════════════
  // APPOINTMENTS OPERATIONS
  // ═══════════════════════════════════════

  const addTestAppointment = (aptData: Omit<TestAppointment, 'id' | 'status'>): TestAppointment => {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const newApt: TestAppointment = {
      ...aptData,
      id: `T-APT-${suffix}`,
      status: 'Pending',
    };
    setTestAppointments(prev => [newApt, ...prev]);
    logAction('ADMIN', 'Test Booking Registered', `Booked test appointment ${newApt.id} for ${newApt.patientName}`);
    return newApt;
  };

  // Simulated Communication Logs
  const triggerPatientNotification = (patientName: string, mobile: string, id: string, status: string) => {
    console.log(`[ALERT] SMS / WhatsApp Auto-Notification sent to Patient: ${patientName} (${mobile}) for ID: ${id} status: ${status}`);
  };

  const updateTestAppointmentStatus = (id: string, status: TestAppointmentStatus, phlebotomist?: string) => {
    setTestAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        const updated = { ...apt, status };
        if (phlebotomist) updated.phlebotomist = phlebotomist;
        
        logAction('ADMIN', 'Booking Updated', `Test appointment ${id} changed status to: ${status}${phlebotomist ? ` (Staff: ${phlebotomist})` : ''}`);
        triggerPatientNotification(apt.patientName, apt.mobile, id, status);
        return updated;
      }
      return apt;
    }));
  };

  const uploadReportPdf = (id: string, fileName: string) => {
    setTestAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        const updated = { ...apt, status: 'Report Ready' as TestAppointmentStatus, reportPdfUrl: fileName };
        logAction('ADMIN', 'Report Uploaded', `Uploaded diagnostic PDF report "${fileName}" for ${apt.patientName} (${id})`);
        triggerPatientNotification(apt.patientName, apt.mobile, id, 'Report Ready');
        return updated;
      }
      return apt;
    }));
  };

  const addDoctorAppointment = (aptData: Omit<DoctorAppointment, 'id' | 'tokenNo' | 'status'>): DoctorAppointment => {
    const dateStr = aptData.dateTime.split('T')[0];
    
    // Auto-increment Token counter per doctor per day
    const sameDayDocs = doctorAppointments.filter(da => 
      da.doctorId === aptData.doctorId && 
      da.dateTime.startsWith(dateStr) &&
      da.status !== 'Cancelled'
    );
    const tokenNo = sameDayDocs.length + 1;

    const suffix = Math.floor(1000 + Math.random() * 9000);
    const newApt: DoctorAppointment = {
      ...aptData,
      id: `D-APT-${suffix}`,
      tokenNo,
      status: 'Pending',
    };

    setDoctorAppointments(prev => [newApt, ...prev]);
    const docName = doctors.find(d => d.id === aptData.doctorId)?.name || 'Doctor';
    logAction('ADMIN', 'Doctor Consult Booked', `Booked consult for ${newApt.patientName} with ${docName} - Token No: ${tokenNo}`);
    return newApt;
  };

  const updateDoctorAppointmentStatus = (id: string, status: DoctorAppointmentStatus) => {
    setDoctorAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        logAction(user?.id || 'ADMIN', 'Consult Status Updated', `Changed Doctor appointment ${id} status to: ${status}`);
        return { ...apt, status };
      }
      return apt;
    }));
  };

  const rescheduleDoctorAppointment = (id: string, newDateTime: string) => {
    setDoctorAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        logAction('ADMIN', 'Consult Rescheduled', `Rescheduled Doctor Consult ${id} to ${newDateTime}`);
        return { ...apt, dateTime: newDateTime, status: 'Pending' as DoctorAppointmentStatus };
      }
      return apt;
    }));
  };

  // ═══════════════════════════════════════
  // SETTINGS
  // ═══════════════════════════════════════
  
  const updateSettings = (newSettings: SettingsConfig) => {
    setSettings(newSettings);
    logAction('ADMIN', 'Settings Adjusted', 'Modified central diagnostic configuration profiles and text message templates.');
  };

  return (
    <AppContext.Provider value={{
      user,
      doctors,
      tests,
      packages,
      testAppointments,
      doctorAppointments,
      auditLogs,
      settings,
      
      login,
      logout,
      changePassword,
      resetPasswordRequest,
      
      addDoctor,
      updateDoctor,
      softDeleteDoctor,
      toggleDoctorStatus,

      addTest,
      updateTest,
      softDeleteTest,
      addPackage,
      bulkImportTests,

      addTestAppointment,
      updateTestAppointmentStatus,
      uploadReportPdf,
      addDoctorAppointment,
      updateDoctorAppointmentStatus,
      rescheduleDoctorAppointment,

      updateSettings,
      logAction,
    }}>
      {children}
    </AppContext.Provider>
  );
};
