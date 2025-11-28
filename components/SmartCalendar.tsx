
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, Plus, Table, BarChart2, Sparkles, Loader2, Edit2, X, History, BellRing, Bell, Send, Search, Filter } from 'lucide-react';
import { Task, SheetRow, TaskHistory } from '../types';
import { GoogleGenAI } from "@google/genai";

const SmartCalendar: React.FC = () => {
  const { tasks, currentUser, subordinates, addTask, updateTaskStatus, updateTask, allUsers, sheets, updateSheetRow, addAlert } = useAuth();
  const [activeTab, setActiveTab] = useState<'calendar' | string>('s1'); // Default to first sheet
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  
  // Alert Modal State
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertRow, setAlertRow] = useState<SheetRow | null>(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertLevel, setAlertLevel] = useState<'info' | 'warning' | 'success' | 'critical'>('info');

  // Filtering State
  const [filters, setFilters] = useState<Record<string, string>>({});

  // --- Sheet Logic ---
  const activeSheet = sheets.find(s => s.id === activeTab);

  // 1. Filter rows based on hierarchy
  const hierarchyRows = activeSheet?.rows.filter(row => {
    const isOwner = row.ownerId === currentUser?.id;
    const isSubordinate = subordinates.some(s => s.id === row.ownerId);
    return isOwner || isSubordinate;
  }) || [];

  // 2. Filter rows based on column search inputs
  const visibleRows = hierarchyRows.filter(row => {
    return Object.entries(filters).every(([key, filterValue]) => {
      if (!filterValue) return true;
      const cellValue = String(row[key] || '').toLowerCase();
      return cellValue.includes(filterValue.toLowerCase());
    });
  });

  const handleCellChange = (rowId: string, key: string, value: any) => {
    if (!activeSheet || !currentUser) return;
    const row = visibleRows.find(r => r.id === rowId);
    if (row) {
        updateSheetRow(activeSheet.id, { ...row, [key]: value });
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleAddNewRow = () => {
      if (!activeSheet || !currentUser) return;
      const newRow: SheetRow = {
          id: `r-${Date.now()}`,
          ownerId: currentUser.id, // Default to current user
      };
      // Populate keys
      activeSheet.columns.forEach(col => newRow[col.key] = '');
      updateSheetRow(activeSheet.id, newRow);
  };

  const handleOpenAlertModal = (row: SheetRow) => {
      setAlertRow(row);
      // Default message
      const assigneeName = allUsers.find(u => u.id === row.ownerId)?.name || 'عضو';
      const msg = activeSheet?.id === 's3' 
        ? `تنبيه بخصوص الإنجاز: ${row['taskTitle'] || 'مهمة'}`
        : `متابعة بخصوص ${row['companyName'] || 'سجل'} (بواسطة ${assigneeName})`;
      setAlertMessage(msg);
      setAlertLevel('info');
      setAlertModalOpen(true);
  };

  const handleSubmitAlert = () => {
      if (!alertMessage.trim()) return;
      
      addAlert({
          type: alertLevel,
          message: alertMessage,
          targetId: alertRow?.id,
          timestamp: Date.now()
      });

      setAlertModalOpen(false);
      setAlertRow(null);
      setAlertMessage('');
      alert('تم إرسال التنبيه لغرفة العمليات بنجاح!');
  };

  const handleAIAnalysis = async () => {
    if (!visibleRows.length) return;
    setAnalyzing(true);
    setAnalysisResult(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const dataSummary = JSON.stringify(visibleRows.map(r => {
            // Remove IDs for cleaner token usage
            const { id, ownerId, ...rest } = r;
            return rest;
        }));

        const prompt = `
            بصفتك محلل بيانات ومستشار استراتيجي لفريق مبيعات مصري، قم بتحليل هذه البيانات من جدول "${activeSheet?.title}".
            
            البيانات (JSON):
            ${dataSummary}

            المطلوب:
            1. لخص الوضع الحالي (كم صفقة ناجحة، كم رفض، فرص ضائعة).
            2. أعطِ نصيحة محددة للفريق بناءً على هذه الأرقام لتحسين الأداء غداً.
            3. هل هناك نمط معين (مثلاً: رفض كثير في باقة معينة)؟
            
            اكتب الرد بنقاط واضحة ومختصرة باللهجة المصرية المهنية.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [ { role: 'user', parts: [{ text: prompt }] } ],
        });

        setAnalysisResult(response.text || "لم أتمكن من التحليل.");
    } catch (e) {
        setAnalysisResult("حدث خطأ في الاتصال بالذكاء الاصطناعي.");
    } finally {
        setAnalyzing(false);
    }
  };

  // --- Task/Calendar Logic ---
  const [newTaskMode, setNewTaskMode] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(currentUser?.id || '');
  
  // Edit Task State
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const myRelevantTasks = tasks.filter(t => 
    t.assignedTo === currentUser?.id || 
    t.createdBy === currentUser?.id ||
    subordinates.some(s => s.id === t.assignedTo)
  );

  const handleAddTask = () => {
    if (!newTaskTitle || !currentUser) return;
    const task: Task = {
      id: `t${Date.now()}`,
      title: newTaskTitle,
      description: 'مهمة جديدة',
      assignedTo: newTaskAssignee,
      createdBy: currentUser.id,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      priority: 'medium',
      history: []
    };
    addTask(task);
    setNewTaskMode(false);
    setNewTaskTitle('');
  };

  const handleSaveTaskUpdates = () => {
      if (!editingTask || !currentUser) return;

      // Find original task to compare
      const originalTask = tasks.find(t => t.id === editingTask.id);
      if (!originalTask) return;

      const changes: string[] = [];
      
      if (originalTask.dueDate !== editingTask.dueDate) {
          changes.push(`تغيير الموعد من ${originalTask.dueDate} إلى ${editingTask.dueDate}`);
      }
      if (originalTask.status !== editingTask.status) {
          const statusMap: Record<string, string> = { 'pending': 'معلقة', 'in-progress': 'جاري التنفيذ', 'completed': 'مكتملة' };
          changes.push(`تغيير الحالة من ${statusMap[originalTask.status]} إلى ${statusMap[editingTask.status]}`);
      }
      if (originalTask.priority !== editingTask.priority) {
          changes.push(`تغيير الأولوية`);
      }
      if (originalTask.title !== editingTask.title) {
          changes.push(`تغيير العنوان`);
      }

      let updatedHistory = originalTask.history || [];
      
      if (changes.length > 0) {
          const historyItem: TaskHistory = {
              timestamp: Date.now(),
              note: changes.join('، '),
              by: currentUser.name
          };
          updatedHistory = [...updatedHistory, historyItem];
      }

      updateTask(editingTask.id, { ...editingTask, history: updatedHistory });
      setEditingTask(null);
  };

  const getAssigneeName = (id: string) => allUsers.find(u => u.id === id)?.name || 'غير معروف';


  return (
    <div className="space-y-6 h-full flex flex-col">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <BarChart2 className="w-6 h-6 text-indigo-600" />
                مركز المهام والبيانات
            </h1>
            <p className="text-slate-500 text-sm">إدارة المهام، البيانات، والتحليل المباشر</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg overflow-x-auto max-w-full">
            <button
                onClick={() => setActiveTab('calendar')}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'calendar' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
                التقويم والمهام
            </button>
            {sheets.map(sheet => (
                <button
                    key={sheet.id}
                    onClick={() => {
                        setActiveTab(sheet.id);
                        setFilters({}); // Reset filters on tab change
                    }}
                    className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === sheet.id ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    {sheet.title}
                </button>
            ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[500px]">
        
        {/* Left Column: Active View (Calendar or Sheet) */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            
            {activeTab === 'calendar' ? (
                // --- Calendar View ---
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-slate-800">مهامي وفريقي</h2>
                        <button onClick={() => setNewTaskMode(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-indigo-700">
                            <Plus className="w-4 h-4" /> إضافة مهمة
                        </button>
                    </div>
                    {/* Add Task Form */}
                    {newTaskMode && (
                        <div className="bg-indigo-50 p-4 rounded-xl mb-6 border border-indigo-100">
                            <input 
                                type="text" 
                                placeholder="عنوان المهمة..." 
                                className="w-full p-2 border border-indigo-200 rounded-lg mb-2 text-slate-900 placeholder:text-slate-400 font-bold"
                                value={newTaskTitle}
                                onChange={e => setNewTaskTitle(e.target.value)}
                            />
                            <div className="flex gap-2">
                                <select 
                                    className="p-2 border border-indigo-200 rounded-lg text-sm text-slate-900 font-bold"
                                    value={newTaskAssignee}
                                    onChange={e => setNewTaskAssignee(e.target.value)}
                                >
                                    <option value={currentUser?.id}>لنفسي</option>
                                    {subordinates.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                                </select>
                                <button onClick={handleAddTask} className="bg-indigo-600 text-white px-3 rounded-lg text-sm hover:bg-indigo-700">حفظ</button>
                                <button onClick={() => setNewTaskMode(false)} className="bg-white border px-3 rounded-lg text-sm hover:bg-slate-50 text-slate-700">إلغاء</button>
                            </div>
                        </div>
                    )}
                    <div className="space-y-3">
                        {myRelevantTasks.map(task => {
                            // Logic: Can edit if:
                            // 1. User is NOT a Member
                            // 2. AND (User created the task OR User is manager of the assignee)
                            const isCreator = currentUser?.id === task.createdBy;
                            const isManagerOfAssignee = subordinates.some(s => s.id === task.assignedTo);
                            const canEdit = currentUser && currentUser.role !== 'Member' && (isCreator || isManagerOfAssignee);

                            return (
                            <div key={task.id} className="flex flex-col p-3 border rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => updateTaskStatus(task.id, task.status === 'completed' ? 'pending' : 'completed')}>
                                            <CheckCircle className={`w-5 h-5 ${task.status === 'completed' ? 'text-green-500' : 'text-slate-300 hover:text-indigo-400'}`} />
                                        </button>
                                        <div className={`font-bold text-slate-900 ${task.status === 'completed' ? 'line-through text-slate-400' : ''}`}>{task.title}</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs px-2 py-1 rounded font-medium ${task.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-50 text-blue-700'}`}>
                                            {task.priority === 'high' ? 'عاجل' : 'عادي'}
                                        </span>
                                        {/* Edit Button */}
                                        {canEdit && (
                                            <button 
                                                onClick={() => setEditingTask(task)}
                                                className="p-1 hover:bg-indigo-100 rounded text-indigo-600 transition-colors"
                                                title="تعديل المهمة"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="ml-8 text-xs text-slate-600 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-slate-900">المسؤول:</span> {getAssigneeName(task.assignedTo)}
                                        <span className="text-slate-300">|</span>
                                        <span className="font-bold text-slate-900">التاريخ:</span> {task.dueDate}
                                        {task.createdBy !== task.assignedTo && (
                                            <>
                                                <span className="text-slate-300">|</span>
                                                <span className="font-bold text-indigo-700 bg-indigo-50 px-1 rounded">
                                                    تم الإسناد بواسطة: {allUsers.find(u => u.id === task.createdBy)?.name}
                                                </span>
                                            </>
                                        )}
                                        <span className="text-slate-300">|</span>
                                        <span className={`font-bold ${
                                            task.status === 'completed' ? 'text-green-600' : 
                                            task.status === 'in-progress' ? 'text-orange-600' : 'text-slate-500'
                                        }`}>
                                            {task.status === 'completed' ? 'مكتملة' : task.status === 'in-progress' ? 'جاري التنفيذ' : 'معلقة'}
                                        </span>
                                    </div>
                                    {task.description && (
                                        <div className="mt-1 p-2 bg-slate-50 rounded border border-slate-100 whitespace-pre-line text-slate-800 font-medium">
                                            {task.description}
                                        </div>
                                    )}
                                    {/* Task History Log */}
                                    {task.history && task.history.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-slate-100">
                                            <div className="flex items-center gap-1 text-slate-500 mb-1">
                                                <History className="w-3 h-3" />
                                                <span className="font-bold text-xs">سجل التعديلات:</span>
                                            </div>
                                            <ul className="space-y-1">
                                                {task.history.map((h, idx) => (
                                                    <li key={idx} className="text-[10px] text-slate-600 flex gap-1 items-start">
                                                        <span className="text-slate-400">•</span>
                                                        <span className="font-medium">{h.note}</span>
                                                        <span className="text-slate-400">-</span>
                                                        <span className="font-bold text-slate-800">{h.by}</span>
                                                        <span className="text-slate-400">({new Date(h.timestamp).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})})</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )})}
                        {myRelevantTasks.length === 0 && (
                            <div className="text-center py-10 text-slate-400">
                                لا توجد مهام حالياً.
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                // --- Sheet View ---
                <div className="flex flex-col h-full">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <div className="flex items-center gap-2">
                            <Table className="w-5 h-5 text-slate-500" />
                            <span className="font-bold text-slate-900">{activeSheet?.title}</span>
                            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-bold">
                                {visibleRows.length} سجل
                            </span>
                        </div>
                        <div className="flex gap-2">
                             <button 
                                onClick={handleAIAnalysis}
                                disabled={analyzing}
                                className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 hover:bg-purple-700 disabled:opacity-50"
                            >
                                {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                AI Analyst
                            </button>
                            <button 
                                onClick={handleAddNewRow}
                                className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 hover:bg-indigo-700"
                            >
                                <Plus className="w-4 h-4" /> صف جديد
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-right text-sm border-collapse">
                            <thead className="bg-slate-100 sticky top-0 z-10">
                                {/* Header Row */}
                                <tr>
                                    <th className="p-3 border-b text-slate-900 font-bold w-10">#</th>
                                    {activeSheet?.columns.map(col => (
                                        <th key={col.key} className="p-3 border-b text-slate-900 font-bold" style={{ width: col.width }}>
                                            {col.label}
                                        </th>
                                    ))}
                                    <th className="p-3 border-b w-20 text-slate-900 font-bold">مالك الداتا</th>
                                    <th className="p-3 border-b w-16">تنبيه</th>
                                </tr>
                                {/* Filter Row */}
                                <tr className="bg-slate-50">
                                    <th className="p-2 border-b"><Filter className="w-3 h-3 text-slate-400 mx-auto"/></th>
                                    {activeSheet?.columns.map(col => (
                                        <th key={col.key} className="p-2 border-b">
                                            <div className="relative">
                                                <input 
                                                    type="text"
                                                    placeholder="بحث..."
                                                    className="w-full p-1 pl-6 text-xs border border-slate-300 rounded text-slate-900 focus:outline-none focus:border-indigo-400"
                                                    value={filters[col.key] || ''}
                                                    onChange={(e) => handleFilterChange(col.key, e.target.value)}
                                                />
                                                <Search className="w-3 h-3 text-slate-400 absolute left-1 top-1.5" />
                                            </div>
                                        </th>
                                    ))}
                                    <th className="p-2 border-b" colSpan={2}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleRows.map((row, idx) => (
                                    <tr key={row.id} className="hover:bg-slate-50 border-b last:border-0 group">
                                        <td className="p-3 text-slate-900 font-medium">{idx + 1}</td>
                                        {activeSheet?.columns.map(col => (
                                            <td key={col.key} className="p-1 border-l border-slate-100 last:border-0">
                                                {/* Editable Cell */}
                                                {col.type === 'select' ? (
                                                    <select
                                                        className="w-full bg-transparent text-slate-900 font-medium p-2 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded"
                                                        value={row[col.key] || ''}
                                                        onChange={(e) => handleCellChange(row.id, col.key, e.target.value)}
                                                    >
                                                        <option value="">اختر...</option>
                                                        {col.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                ) : (
                                                    <input
                                                        type={col.type === 'number' ? 'number' : 'text'}
                                                        className="w-full bg-transparent text-slate-900 font-medium p-2 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded"
                                                        value={row[col.key] || ''}
                                                        onChange={(e) => handleCellChange(row.id, col.key, e.target.value)}
                                                    />
                                                )}
                                            </td>
                                        ))}
                                        <td className="p-3 text-xs text-slate-500 font-medium truncate">
                                            {allUsers.find(u => u.id === row.ownerId)?.name.split(' ').slice(0, 2).join(' ')}
                                        </td>
                                        <td className="p-3 text-center">
                                            <button 
                                                onClick={() => handleOpenAlertModal(row)}
                                                className="text-slate-400 hover:text-orange-500 transition-colors"
                                                title="إرسال تنبيه عن هذا السجل"
                                            >
                                                <BellRing className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {visibleRows.length === 0 && (
                                    <tr>
                                        <td colSpan={(activeSheet?.columns.length || 0) + 3} className="p-8 text-center text-slate-400">
                                            لا توجد بيانات مطابقة للبحث.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>

        {/* Right Column: AI Insights & Quick Stats */}
        <div className="space-y-6">
            
            {/* AI Analysis Result */}
            {analysisResult && (
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 shadow-sm animate-fade-in">
                    <div className="flex items-center gap-2 mb-3 text-purple-800 font-bold">
                        <Sparkles className="w-5 h-5" />
                        تحليل AI الفوري
                    </div>
                    <div className="text-sm text-purple-900 leading-relaxed whitespace-pre-line bg-white/50 p-3 rounded-lg border border-purple-100 font-medium">
                        {analysisResult}
                    </div>
                </div>
            )}

            {/* Quick Stats based on Sheet (UPDATED COLORS TO BLACK) */}
            {activeSheet && activeTab !== 'calendar' && (
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <h4 className="font-bold text-slate-900 mb-4">ملخص سريع</h4>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">إجمالي السجلات</span>
                            <span className="font-bold text-slate-900">{visibleRows.length}</span>
                        </div>
                        {activeSheet.columns.find(c => c.key === 'status') && (
                            <>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500 font-medium">تم التعاقد</span>
                                    <span className="font-bold text-slate-900">{visibleRows.filter(r => r.status === 'تم التعاقد').length}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500 font-medium">مهتم / اجتماع</span>
                                    <span className="font-bold text-slate-900">{visibleRows.filter(r => ['مهتم', 'اجتماع محدد'].includes(r.status)).length}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
             <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900">
                        <Edit2 className="w-5 h-5 text-indigo-600" />
                        تعديل تفاصيل المهمة
                     </h3>
                     <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600">
                         <X className="w-5 h-5" />
                     </button>
                 </div>
                 
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-bold text-slate-700 mb-2">عنوان المهمة:</label>
                         <input 
                            type="text"
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-bold"
                            value={editingTask.title}
                            onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                         />
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-sm font-bold text-slate-700 mb-2">تاريخ الاستحقاق:</label>
                             <input 
                                type="date"
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-bold"
                                value={editingTask.dueDate}
                                onChange={(e) => setEditingTask({...editingTask, dueDate: e.target.value})}
                             />
                         </div>
                         <div>
                             <label className="block text-sm font-bold text-slate-700 mb-2">الحالة:</label>
                             <select 
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-bold"
                                value={editingTask.status}
                                onChange={(e) => setEditingTask({...editingTask, status: e.target.value as any})}
                             >
                                 <option value="pending">معلقة</option>
                                 <option value="in-progress">جاري التنفيذ</option>
                                 <option value="completed">مكتملة</option>
                             </select>
                         </div>
                     </div>
                     
                     <div>
                         <label className="block text-sm font-bold text-slate-700 mb-2">الأولوية:</label>
                         <select 
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-bold"
                            value={editingTask.priority}
                            onChange={(e) => setEditingTask({...editingTask, priority: e.target.value as any})}
                         >
                             <option value="low">عادي</option>
                             <option value="medium">متوسط</option>
                             <option value="high">عاجل</option>
                         </select>
                     </div>
                 </div>

                 <div className="flex gap-3 mt-6">
                     <button onClick={handleSaveTaskUpdates} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 shadow-md">حفظ وتوثيق التعديل</button>
                     <button onClick={() => setEditingTask(null)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 border border-slate-200">إلغاء</button>
                 </div>
             </div>
        </div>
      )}

      {/* Manual Alert Modal */}
      {alertModalOpen && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900">
                          <Bell className="w-5 h-5 text-orange-600" />
                          إنشاء تنبيه لغرفة العمليات
                      </h3>
                      <button onClick={() => setAlertModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">مستوى الأهمية:</label>
                          <div className="grid grid-cols-4 gap-2">
                              {/* Selection Logic */}
                              {[
                                  { id: 'info', label: 'عادي', color: 'bg-blue-100 text-blue-800', border: 'border-blue-500' },
                                  { id: 'success', label: 'إنجاز', color: 'bg-green-100 text-green-800', border: 'border-green-500' },
                                  { id: 'warning', label: 'هام', color: 'bg-yellow-100 text-yellow-800', border: 'border-yellow-500' },
                                  { id: 'critical', label: 'طارئ', color: 'bg-red-100 text-red-800', border: 'border-red-500' }
                              ].map((lvl) => (
                                  <button
                                      key={lvl.id}
                                      onClick={() => setAlertLevel(lvl.id as any)}
                                      className={`p-2 rounded-lg text-xs font-bold transition-all border-2 ${
                                          alertLevel === lvl.id ? lvl.color + ' ' + lvl.border : 'bg-slate-50 border-slate-200 text-slate-500'
                                      }`}
                                  >
                                      {lvl.label}
                                  </button>
                              ))}
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">رسالة التنبيه:</label>
                          <textarea 
                              className="w-full p-3 border border-slate-300 rounded-lg text-slate-900 font-medium h-24 focus:ring-2 focus:ring-orange-200 outline-none"
                              placeholder="اكتب تفاصيل التنبيه التي ستظهر للمدراء..."
                              value={alertMessage}
                              onChange={(e) => setAlertMessage(e.target.value)}
                          />
                      </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                      <button onClick={handleSubmitAlert} className="flex-1 bg-orange-600 text-white py-2 rounded-lg font-bold hover:bg-orange-700 shadow-md flex justify-center items-center gap-2">
                          <Send className="w-4 h-4" /> إرسال التنبيه
                      </button>
                      <button onClick={() => setAlertModalOpen(false)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 border border-slate-200">إلغاء</button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default SmartCalendar;
