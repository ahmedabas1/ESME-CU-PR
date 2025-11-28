import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Task, PerformanceData, SmartSheet, AIAlert, SheetRow, StrategyDay } from '../types';
import { MessageCircle, PhoneCall, Handshake } from 'lucide-react';

// Mock Data for 11 Users Hierarchy with Security PINs
const MOCK_USERS_DATA: User[] = [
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

// Initial Strategy Data
const INITIAL_STRATEGY: StrategyDay[] = [
    {
      day: 1,
      title: "اليوم الأول: جمع البيانات والتواصل الأولي",
      focus: "Data Collection & WhatsApp",
      icon: 'MessageCircle',
      tasks: [
        { id: 'st1', time: "09:00 - 10:00", title: "Kickoff Meeting & Training", desc: "شرح الاستراتيجية، توزيع المهام، وتدريب على الرسائل الودية." },
        { id: 'st2', time: "10:00 - 13:00", title: "Data Collection Sprint", desc: "بناء قوائم الشركات (20 شركة/فريق). التركيز على الشركات المحلية الصغيرة." },
        { id: 'st3', time: "14:00 - 14:30", title: "التحقق وترتيب الأولويات", desc: "تصنيف الشركات (A-List, B-List, C-List)." },
        { id: 'st4', time: "14:30 - 18:00", title: "موجة رسائل WhatsApp", desc: "إرسال 18 رسالة لكل فريق (إجمالي 54). إرفاق صورة البوستر." },
        { id: 'st5', time: "18:00 - 19:00", title: "اجتماع المراجعة اليومي", desc: "تحليل الردود الأولية وتجهيز قائمة مكالمات الغد." }
      ],
      kpis: ["60 شركة في قاعدة البيانات", "54 رسالة WhatsApp مرسلة", "10 إيميلات (اختياري)"]
    },
    {
      day: 2,
      title: "اليوم الثاني: المتابعة والاجتماعات",
      focus: "Follow-ups & Meetings",
      icon: 'PhoneCall',
      tasks: [
        { id: 'st6', time: "09:00 - 09:30", title: "Morning Sync", desc: "مراجعة ردود WhatsApp وتوزيع المكالمات." },
        { id: 'st7', time: "09:30 - 13:00", title: "Cold Calling Sprint", desc: "إجراء 25-30 مكالمة لكل فريق. التركيز على من رد على WhatsApp." },
        { id: 'st8', time: "14:00 - 17:30", title: "الاجتماعات والعروض", desc: "اجتماعات (Zoom/Phone/In-person). عرض القيمة للشركات الصغيرة." },
        { id: 'st9', time: "17:30 - 18:00", title: "متابعة مسائية", desc: "إرسال تفاصيل الاتفاقيات للشركات المهتمة." },
        { id: 'st10', time: "18:00 - 19:00", title: "تحديد الـ Hot Leads", desc: "حصر الشركات القريبة من الإغلاق لليوم الثالث." }
      ],
      kpis: ["75-90 مكالمة هاتفية", "21-27 اجتماع محدد", "8-12 Hot Leads"]
    },
    {
      day: 3,
      title: "اليوم الثالث: الإغلاق والتأكيد",
      focus: "Closing & Confirmation",
      icon: 'Handshake',
      tasks: [
        { id: 'st11', time: "09:00 - 09:30", title: "Final Strategy Session", desc: "تحديد استراتيجية الإغلاق لكل Hot Lead." },
        { id: 'st12', time: "09:30 - 13:00", title: "Closing Calls", desc: "مكالمات الحسم. تقديم عروض اللحظة الأخيرة (تقسيط، خصم)." },
        { id: 'st13', time: "14:00 - 16:00", title: "Final Push", desc: "الجولة الأخيرة من المتابعة." },
        { id: 'st14', time: "16:00 - 17:00", title: "الأوراق والتأكيدات", desc: "توقيع العقود وجمع الشعارات." },
        { id: 'st15', time: "18:00 - 19:00", title: "الاحتفال والتقييم", desc: "مراجعة الإيرادات والاحتفال بالإنجاز." }
      ],
      kpis: ["10-15 رعاية مؤكدة", "100K+ EGP إيرادات", "عقود موقعة"]
    }
];

// Initial Performance Data
const INITIAL_PERFORMANCE: PerformanceData[] = MOCK_USERS_DATA.map(u => ({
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
  },
  {
    id: 's3',
    title: 'سجل الأداء والإنجازات (Tracker)',
    columns: [
        { key: 'taskTitle', label: 'المهمة المنجزة', type: 'text', width: '30%' },
        { key: 'completionDate', label: 'وقت الإنجاز', type: 'text', width: '20%' },
        { key: 'assignee', label: 'المنفذ', type: 'text', width: '15%' },
        { key: 'notes', label: 'ملاحظات / تعليق', type: 'text', width: '35%' }
    ],
    rows: []
  }
];

interface AuthContextType {
  currentUser: User | null;
  login: (userId: string) => void;
  logout: () => void;
  subordinates: User[]; 
  allUsers: User[]; // This will now contain dynamic status
  performance: PerformanceData[];
  updatePerformance: (userId: string, data: Partial<PerformanceData>) => void;
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTaskStatus: (taskId: string, status: Task['status']) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void; // New Function
  getAggregatePerformance: () => PerformanceData;
  
  // Smart Operations
  sheets: SmartSheet[];
  updateSheetRow: (sheetId: string, row: SheetRow) => void;
  alerts: AIAlert[];
  addAlert: (alertData: Omit<AIAlert, 'id' | 'read'>) => void; // Exposed for manual alerts
  dismissAlert: (id: string) => void;

  // Strategy
  strategy: StrategyDay[];
  updateStrategy: (newStrategy: StrategyDay[]) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS_DATA.map(u => ({...u, isOnline: false})));
  const [performance, setPerformance] = useState<PerformanceData[]>(INITIAL_PERFORMANCE);
  const [sheets, setSheets] = useState<SmartSheet[]>(INITIAL_SHEETS);
  const [alerts, setAlerts] = useState<AIAlert[]>([]);
  const [strategy, setStrategy] = useState<StrategyDay[]>(INITIAL_STRATEGY);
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
    const user = allUsers.find(u => u.id === userId);
    if (user) {
        setCurrentUser({...user, isOnline: true});
        setAllUsers(prev => prev.map(u => u.id === userId ? {...u, isOnline: true, lastAction: 'نشط الآن'} : u));
    }
  };

  const logout = () => {
    if (currentUser) {
        setAllUsers(prev => prev.map(u => u.id === currentUser.id ? {...u, isOnline: false} : u));
    }
    setCurrentUser(null);
  };

  const updatePerformance = (userId: string, data: Partial<PerformanceData>) => {
    setPerformance(prev => prev.map(p => p.userId === userId ? { ...p, ...data } : p));
  };

  const addTask = (task: Task) => setTasks([...tasks, task]);

  // Helper to log task completion to Sheet s3
  const logTaskCompletion = (task: Task) => {
    const assigneeName = allUsers.find(u => u.id === task.assignedTo)?.name || 'Unknown';
    const newRow: SheetRow = {
        id: `log-${Date.now()}`,
        ownerId: task.assignedTo, // Ensure visibility works through hierarchy
        taskTitle: task.title,
        completionDate: new Date().toLocaleString('ar-EG'),
        assignee: assigneeName,
        notes: 'تم الإنجاز بنجاح'
    };
    
    // Add to s3
    updateSheetRow('s3', newRow);
  };

  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    setTasks(prev => {
        const task = prev.find(t => t.id === taskId);
        // If transitioning to completed, log it
        if (task && task.status !== 'completed' && status === 'completed') {
             // We need to do this side effect outside the reducer or carefully. 
             // React state updates are batched, so we can call another setter.
             setTimeout(() => logTaskCompletion(task), 0);
        }
        return prev.map(t => t.id === taskId ? { ...t, status } : t);
    });
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => {
        const task = prev.find(t => t.id === taskId);
        if (task && task.status !== 'completed' && updates.status === 'completed') {
            setTimeout(() => logTaskCompletion({ ...task, ...updates } as Task), 0);
        }
        return prev.map(t => t.id === taskId ? { ...t, ...updates } : t);
    });
  };

  const updateStrategy = (newStrategy: StrategyDay[]) => {
    setStrategy(newStrategy);
  };

  const subordinates = currentUser ? getSubordinates(currentUser.id, allUsers) : [];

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
        newRows = [updatedRow, ...sheet.rows]; // Add new rows to top
      }

      // AI Watchdog Logic (Only for CRM sheet s1)
      if (sheetId === 's1') {
        if (updatedRow.status === 'تم التعاقد') {
            const userName = allUsers.find(u => u.id === updatedRow.ownerId)?.name;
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
            const userName = allUsers.find(u => u.id === updatedRow.ownerId)?.name;
            if (currentUser?.id !== updatedRow.ownerId) {
                addAlert({
                    type: 'warning',
                    message: `تنبيه: تم رفض عرض ${updatedRow.companyName} مع ${userName}. قد يحتاج إلى مساعدة في التفاوض.`,
                    timestamp: Date.now()
                });
            }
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

  // --- Simulation of Live Team Activity ---
  useEffect(() => {
    const timer = setInterval(() => {
      if (!currentUser) return;
      
      // Randomly update a subordinate's status to simulate activity
      const subs = subordinates;
      if (subs.length > 0) {
        const randomSub = subs[Math.floor(Math.random() * subs.length)];
        const actions = [
            'يحدث شيت CRM...',
            'يجري مكالمة هاتفية...',
            'يكتب رسالة WhatsApp...',
            'يراجع تفاصيل الباقات...',
            'اجتماع مع عميل محتمل...'
        ];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        const isOnline = Math.random() > 0.3; // 70% chance to be online

        setAllUsers(prev => prev.map(u => {
            if (u.id === randomSub.id) {
                return { 
                    ...u, 
                    isOnline: isOnline, 
                    lastAction: isOnline ? randomAction : 'آخر ظهور منذ 15 دقيقة',
                    lastActiveTime: Date.now()
                };
            }
            return u;
        }));
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(timer);
  }, [currentUser, subordinates]);


  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      login, 
      logout, 
      subordinates, 
      allUsers,
      performance,
      updatePerformance,
      tasks,
      addTask,
      updateTaskStatus,
      updateTask,
      getAggregatePerformance,
      sheets,
      updateSheetRow,
      alerts,
      addAlert,
      dismissAlert,
      strategy,
      updateStrategy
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
