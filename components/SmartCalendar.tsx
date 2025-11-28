
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Calendar as CalendarIcon, Clock, CheckCircle, AlertCircle, Plus, User as UserIcon, Table, BarChart2, Bell, Sparkles, Loader2, Save } from 'lucide-react';
import { Task, SheetRow, AIAlert } from '../types';
import { GoogleGenAI } from "@google/genai";

const SmartCalendar: React.FC = () => {
  const { tasks, currentUser, subordinates, addTask, updateTaskStatus, allUsers, sheets, updateSheetRow, alerts, dismissAlert } = useAuth();
  const [activeTab, setActiveTab] = useState<'calendar' | string>('s1'); // Default to first sheet
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  // --- Sheet Logic ---
  const activeSheet = sheets.find(s => s.id === activeTab);

  // Filter rows based on hierarchy: User sees their own data + subordinates' data
  const visibleRows = activeSheet?.rows.filter(row => {
    const isOwner = row.ownerId === currentUser?.id;
    const isSubordinate = subordinates.some(s => s.id === row.ownerId);
    return isOwner || isSubordinate;
  }) || [];

  const handleCellChange = (rowId: string, key: string, value: any) => {
    if (!activeSheet || !currentUser) return;
    const row = visibleRows.find(r => r.id === rowId);
    if (row) {
        updateSheetRow(activeSheet.id, { ...row, [key]: value });
    }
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

  // --- Task/Calendar Logic (From Previous) ---
  const [newTaskMode, setNewTaskMode] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(currentUser?.id || '');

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
      priority: 'medium'
    };
    addTask(task);
    setNewTaskMode(false);
    setNewTaskTitle('');
  };

  const getAssigneeName = (id: string) => allUsers.find(u => u.id === id)?.name || 'غير معروف';


  return (
    <div className="space-y-6 h-full flex flex-col">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <BarChart2 className="w-6 h-6 text-indigo-600" />
                مركز العمليات الذكي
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
                    onClick={() => setActiveTab(sheet.id)}
                    className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === sheet.id ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    {sheet.title}
                </button>
            ))}
        </div>
      </div>

      {/* Alert Banner (AI Watchdog) */}
      {alerts.length > 0 && (
          <div className="space-y-2 animate-fade-in">
              {alerts.slice(0, 3).map(alert => (
                  <div key={alert.id} className={`p-4 rounded-xl border flex items-center justify-between shadow-sm ${
                      alert.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 
                      alert.type === 'warning' ? 'bg-yellow-50 border-yellow-200 text-yellow-800' :
                      'bg-blue-50 border-blue-200 text-blue-800'
                  }`}>
                      <div className="flex items-center gap-3">
                          {alert.type === 'success' ? <Sparkles className="w-5 h-5 animate-pulse" /> : <Bell className="w-5 h-5" />}
                          <span className="font-bold">{alert.message}</span>
                      </div>
                      <button onClick={() => dismissAlert(alert.id)} className="text-sm underline opacity-70 hover:opacity-100">تجاهل</button>
                  </div>
              ))}
          </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[500px]">
        
        {/* Left Column: Active View (Calendar or Sheet) */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            
            {activeTab === 'calendar' ? (
                // --- Calendar View ---
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold">مهامي وفريقي</h2>
                        <button onClick={() => setNewTaskMode(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                            <Plus className="w-4 h-4" /> إضافة مهمة
                        </button>
                    </div>
                    {/* Add Task Form (Reuse logic) */}
                    {newTaskMode && (
                        <div className="bg-indigo-50 p-4 rounded-xl mb-6 border border-indigo-100">
                            <input 
                                type="text" 
                                placeholder="عنوان المهمة..." 
                                className="w-full p-2 border border-indigo-200 rounded-lg mb-2"
                                value={newTaskTitle}
                                onChange={e => setNewTaskTitle(e.target.value)}
                            />
                            <div className="flex gap-2">
                                <select 
                                    className="p-2 border border-indigo-200 rounded-lg text-sm"
                                    value={newTaskAssignee}
                                    onChange={e => setNewTaskAssignee(e.target.value)}
                                >
                                    <option value={currentUser?.id}>لنفسي</option>
                                    {subordinates.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                                </select>
                                <button onClick={handleAddTask} className="bg-indigo-600 text-white px-3 rounded-lg text-sm">حفظ</button>
                                <button onClick={() => setNewTaskMode(false)} className="bg-white border px-3 rounded-lg text-sm">إلغاء</button>
                            </div>
                        </div>
                    )}
                    <div className="space-y-3">
                        {myRelevantTasks.map(task => (
                            <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => updateTaskStatus(task.id, task.status === 'completed' ? 'pending' : 'completed')}>
                                        <CheckCircle className={`w-5 h-5 ${task.status === 'completed' ? 'text-green-500' : 'text-slate-300'}`} />
                                    </button>
                                    <div>
                                        <div className={`font-bold ${task.status === 'completed' ? 'line-through text-slate-400' : ''}`}>{task.title}</div>
                                        <div className="text-xs text-slate-500 flex gap-2">
                                            <span>{getAssigneeName(task.assignedTo)}</span>
                                            <span>• {task.dueDate}</span>
                                        </div>
                                    </div>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded ${task.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                    {task.priority === 'high' ? 'عاجل' : 'عادي'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                // --- Sheet View ---
                <div className="flex flex-col h-full">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <div className="flex items-center gap-2">
                            <Table className="w-5 h-5 text-slate-500" />
                            <span className="font-bold text-slate-700">{activeSheet?.title}</span>
                            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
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
                                <tr>
                                    <th className="p-3 border-b text-slate-600 font-bold w-10">#</th>
                                    {activeSheet?.columns.map(col => (
                                        <th key={col.key} className="p-3 border-b text-slate-600 font-bold" style={{ width: col.width }}>
                                            {col.label}
                                        </th>
                                    ))}
                                    <th className="p-3 border-b w-20">مالك الداتا</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleRows.map((row, idx) => (
                                    <tr key={row.id} className="hover:bg-slate-50 border-b last:border-0 group">
                                        <td className="p-3 text-slate-400">{idx + 1}</td>
                                        {activeSheet?.columns.map(col => (
                                            <td key={col.key} className="p-1 border-l border-slate-100 last:border-0">
                                                {/* Editable Cell */}
                                                {col.type === 'select' ? (
                                                    <select
                                                        className="w-full bg-transparent text-slate-900 p-2 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded"
                                                        value={row[col.key] || ''}
                                                        onChange={(e) => handleCellChange(row.id, col.key, e.target.value)}
                                                    >
                                                        <option value="">اختر...</option>
                                                        {col.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                ) : (
                                                    <input
                                                        type={col.type === 'number' ? 'number' : 'text'}
                                                        className="w-full bg-transparent text-slate-900 p-2 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded"
                                                        value={row[col.key] || ''}
                                                        onChange={(e) => handleCellChange(row.id, col.key, e.target.value)}
                                                    />
                                                )}
                                            </td>
                                        ))}
                                        <td className="p-3 text-xs text-slate-400 truncate">
                                            {allUsers.find(u => u.id === row.ownerId)?.name.split(' ').slice(0, 2).join(' ')}
                                        </td>
                                    </tr>
                                ))}
                                {visibleRows.length === 0 && (
                                    <tr>
                                        <td colSpan={(activeSheet?.columns.length || 0) + 2} className="p-8 text-center text-slate-400">
                                            لا توجد بيانات للعرض. ابدأ بإضافة صف جديد.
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
                    <div className="text-sm text-purple-900 leading-relaxed whitespace-pre-line bg-white/50 p-3 rounded-lg border border-purple-100">
                        {analysisResult}
                    </div>
                </div>
            )}

            {/* AI Motivation/Watchdog Placeholder */}
            {!analysisResult && (
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-xl p-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
                    <h3 className="text-lg font-bold mb-2 relative z-10">المراقب الذكي 👁️</h3>
                    <p className="text-indigo-200 text-sm mb-4 relative z-10">
                        أنا أراقب كل تحديث في البيانات. سأقوم بتنبيهك فوراً إذا تم إغلاق صفقة أو إذا احتاج أحد أعضاء فريقك للمساعدة.
                    </p>
                    <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded relative z-10">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                        النظام متصل ويعمل
                    </div>
                </div>
            )}

            {/* Quick Stats based on Sheet */}
            {activeSheet && activeTab !== 'calendar' && (
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <h4 className="font-bold text-slate-700 mb-4">ملخص سريع</h4>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">إجمالي السجلات</span>
                            <span className="font-bold">{visibleRows.length}</span>
                        </div>
                        {/* Dynamic Count based on 'Status' column if exists */}
                        {activeSheet.columns.find(c => c.key === 'status') && (
                            <>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-green-600">تم التعاقد</span>
                                    <span className="font-bold">{visibleRows.filter(r => r.status === 'تم التعاقد').length}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-yellow-600">مهتم / اجتماع</span>
                                    <span className="font-bold">{visibleRows.filter(r => ['مهتم', 'اجتماع محدد'].includes(r.status)).length}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SmartCalendar;
