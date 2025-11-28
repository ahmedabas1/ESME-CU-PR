
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Task, PerformanceData, SmartSheet, AIAlert, SheetRow } from '../types';

// Mock Data for 11 Users Hierarchy with Security PINs
const MOCK_USERS: User[] = [
  { id: 'u1', name: 'رئيس الشابتر (President)', role: 'President', pin: '245' },
  { id: 'u2', name: 'نائب الرئيس (VP)', role: 'VP', parentId: 'u1', pin: '546' },
  { id: 'u3', name: 'المدير (Director)', role: 'Director', parentId: 'u2', pin: '946' },
  // Heads
  { id: 'h1', name: 'رئيس فريق الصناعة', role: 'Head', teamId: 1, parentId: 'u3', pin: '556' },
  { id: 'h2', name: 'رئيس فريق الاختبارات', role: 'Head', teamId: 2, parentId: 'u3', pin: '469' },
  { id: 'h3', name: 'رئيس فريق الكاترينج', role: 'Head', teamId: 3, parentId: 'u3', pin: '464' },
  // Members (2 per head)
  { id: 'm1', name: 'عضو صناعة 1', role: 'Member', teamId: 1, parentId: 'h1', pin: '844' },
  { id: 'm2', name: 'عضو صناعة 2', role: 'Member', teamId: 1, parentId: 'h1', pin: '617' },
  { id: 'm3', name: 'عضو اختبارات 1', role: 'Member', teamId: 2, parentId: 'h2', pin: '484' },
  { id: 'm4', name: 'عضو اختبارات 2', role: 'Member', teamId: 2, parentId: 'h2', pin: '466' },
  { id: 'm5', name: 'عضو كاترينج 1', role: 'Member', teamId: 3, parentId: 'h3', pin: '443' },
  { id: 'm6', name: 'عضو كاترينج 2', role: 'Member', teamId: 3, parentId: 'h3', pin: '449' },
];

// Initial Performance Data
const INITIAL_PERFORMANCE: PerformanceData[] = MOCK_USERS.map(u => ({
  userId: u.id,
  callsMade: u.role === 'Member' ? Math.floor(Math.random() * 10) : 0,
  meetingsSet: u.role === 'Member' ? Math.floor(Math.random() * 3) : 0,
  dealsClosed: 0,
  revenue: 0
}));

// Mock Data for Sheets
const INITIAL_SHEETS: SmartSheet[] = [
  {
    id: 's1',
    title: 'قاعدة بيانات الشركات (CRM)',
    columns: [
      { key: 'companyName', label: 'اسم الشركة', type: 'text', width: '20%' },
      { key: 'contactPerson', label: 'الشخص المسؤول', type: 'text', width: '15%' },
      { key: 'phone', label: 'الموبايل', type: 'phone', width: '15%' },
      { key: 'status', label: 'الحالة', type: 'select', options: ['جديد', 'تم التواصل', 'مهتم', 'اجتماع محدد', 'مرفوض', 'تم التعاقد'], width: '15%' },
      { key: 'package', label: 'الباقة المقترحة', type: 'select', options: ['Platinum', 'Gold', 'Silver', 'In-Kind', '-'], width: '15%' },
      { key: 'notes', label: 'ملاحظات', type: 'text', width: '20%' },
    ],
    rows: [
      { id: 'r1', ownerId: 'm1', companyName: 'مصنع النيل للحديد', contactPerson: 'أحمد حسن', phone: '010xxxx', status: 'جديد', package: 'Silver', notes: 'شركة واعدة' },
      { id: 'r2', ownerId: 'm1', companyName: 'ورشة السلام', contactPerson: 'محمد علي', phone: '012xxxx', status: 'تم التواصل', package: 'Silver', notes: 'طلب تفاصيل واتساب' },
      { id: 'r3', ownerId: 'm3', companyName: 'معمل النور', contactPerson: 'د. سارة', phone: '011xxxx', status: 'مهتم', package: 'Gold', notes: 'مهتمين جدا' },
      { id: 'r4', ownerId: 'm5', companyName: 'كشري التحرير', contactPerson: 'أ. محمود', phone: '015xxxx', status: 'اجتماع محدد', package: 'In-Kind', notes: 'مقابلة غدا 2 ظهرا' },
    ]
  },
  {
    id: 's2',
    title: 'سجل التواصل اليومي (Outreach)',
    columns: [
      { key: 'date', label: 'التاريخ', type: 'date', width: '15%' },
      { key: 'method', label: 'طريقة التواصل', type: 'select', options: ['WhatsApp', 'Call', 'Visit', 'Email'], width: '15%' },
      { key: 'result', label: 'النتيجة', type: 'select', options: ['رد إيجابي', 'رد سلبي', 'لم يرد', 'طلب مهلة'], width: '20%' },
      { key: 'nextAction', label: 'الإجراء القادم', type: 'text', width: '30%' },
    ],
    rows: []
  }
];

interface AuthContextType {
  currentUser: User | null;
  login: (userId: string) => void;
  logout: () => void;
  subordinates: User[]; 
  allUsers: User[];
  performance: PerformanceData[];
  updatePerformance: (userId: string, data: Partial<PerformanceData>) => void;
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTaskStatus: (taskId: string, status: Task['status']) => void;
  getAggregatePerformance: () => PerformanceData;
  
  // Smart Operations
  sheets: SmartSheet[];
  updateSheetRow: (sheetId: string, row: SheetRow) => void;
  alerts: AIAlert[];
  dismissAlert: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [performance, setPerformance] = useState<PerformanceData[]>(INITIAL_PERFORMANCE);
  const [sheets, setSheets] = useState<SmartSheet[]>(INITIAL_SHEETS);
  const [alerts, setAlerts] = useState<AIAlert[]>([]);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't1', title: 'تجميع بيانات شركات حديد', description: 'تجميع 20 شركة في المنطقة الصناعية', assignedTo: 'm1', createdBy: 'h1', dueDate: '2026-11-20', status: 'pending', priority: 'high' },
    { id: 't2', title: 'مكالمات أولية (Testing Labs)', description: 'الاتصال بـ 10 معامل', assignedTo: 'm3', createdBy: 'h2', dueDate: '2026-11-20', status: 'in-progress', priority: 'medium' }
  ]);

  // Recursive function to get all subordinates
  const getSubordinates = (managerId: string, users: User[]): User[] => {
    const directReports = users.filter(u => u.parentId === managerId);
    let allSubordinates = [...directReports];
    directReports.forEach(report => {
      allSubordinates = [...allSubordinates, ...getSubordinates(report.id, users)];
    });
    return allSubordinates;
  };

  const login = (userId: string) => {
    const user = MOCK_USERS.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const logout = () => setCurrentUser(null);

  const updatePerformance = (userId: string, data: Partial<PerformanceData>) => {
    setPerformance(prev => prev.map(p => p.userId === userId ? { ...p, ...data } : p));
  };

  const addTask = (task: Task) => setTasks([...tasks, task]);

  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const subordinates = currentUser ? getSubordinates(currentUser.id, MOCK_USERS) : [];

  const getAggregatePerformance = (): PerformanceData => {
    if (!currentUser) return { userId: '', callsMade: 0, meetingsSet: 0, dealsClosed: 0, revenue: 0 };
    
    // Include user's own performance + all subordinates
    const relevantUserIds = [currentUser.id, ...subordinates.map(s => s.id)];
    
    return performance
      .filter(p => relevantUserIds.includes(p.userId))
      .reduce((acc, curr) => ({
        userId: 'total',
        callsMade: acc.callsMade + curr.callsMade,
        meetingsSet: acc.meetingsSet + curr.meetingsSet,
        dealsClosed: acc.dealsClosed + curr.dealsClosed,
        revenue: acc.revenue + curr.revenue
      }), { userId: 'total', callsMade: 0, meetingsSet: 0, dealsClosed: 0, revenue: 0 });
  };

  // AI Watchdog & Sheet Logic
  const updateSheetRow = (sheetId: string, updatedRow: SheetRow) => {
    setSheets(prevSheets => prevSheets.map(sheet => {
      if (sheet.id !== sheetId) return sheet;
      
      const rowExists = sheet.rows.find(r => r.id === updatedRow.id);
      let newRows;
      
      if (rowExists) {
        newRows = sheet.rows.map(r => r.id === updatedRow.id ? updatedRow : r);
      } else {
        newRows = [...sheet.rows, updatedRow];
      }

      // AI Watchdog Logic
      if (updatedRow.status === 'تم التعاقد') {
        const userName = MOCK_USERS.find(u => u.id === updatedRow.ownerId)?.name;
        addAlert({
          type: 'success',
          message: `🚨 إنجاز رائع! قام ${userName} بإغلاق صفقة مع ${updatedRow.companyName}!`,
          timestamp: Date.now()
        });
        
        // Update Performance Automatically
        if (updatedRow.package) {
            let revenue = 0;
            if (updatedRow.package === 'Platinum') revenue = 20000;
            if (updatedRow.package === 'Gold') revenue = 15000;
            if (updatedRow.package === 'Silver') revenue = 10000;
            updatePerformance(updatedRow.ownerId, { 
                dealsClosed: (performance.find(p => p.userId === updatedRow.ownerId)?.dealsClosed || 0) + 1,
                revenue: (performance.find(p => p.userId === updatedRow.ownerId)?.revenue || 0) + revenue
            });
        }
      } 
      else if (updatedRow.status === 'مرفوض') {
         // Encouragement Alert
         const userName = MOCK_USERS.find(u => u.id === updatedRow.ownerId)?.name;
         // Only alert if the current user is the manager of this person
         if (currentUser?.id !== updatedRow.ownerId) {
             addAlert({
                type: 'warning',
                message: `تنبيه: تم رفض عرض ${updatedRow.companyName} مع ${userName}. قد يحتاج إلى مساعدة في التفاوض.`,
                timestamp: Date.now()
             });
         }
      }

      return { ...sheet, rows: newRows };
    }));
  };

  const addAlert = (alertData: Omit<AIAlert, 'id' | 'read'>) => {
    const newAlert: AIAlert = {
        id: `alert-${Date.now()}`,
        read: false,
        ...alertData
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const dismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      login, 
      logout, 
      subordinates, 
      allUsers: MOCK_USERS,
      performance,
      updatePerformance,
      tasks,
      addTask,
      updateTaskStatus,
      getAggregatePerformance,
      sheets,
      updateSheetRow,
      alerts,
      dismissAlert
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
