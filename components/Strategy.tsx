
import React, { useState } from 'react';
import { Calendar, CheckSquare, MessageCircle, PhoneCall, Handshake, Flag, Edit2, Plus, Save, X, ArrowRightCircle, FileText, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { StrategyDay, StrategyTaskItem, Task } from '../types';

const Strategy: React.FC = () => {
  const { strategy, updateStrategy, currentUser, subordinates, addTask } = useAuth();
  const [activeDay, setActiveDay] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [editedStrategy, setEditedStrategy] = useState<StrategyDay[]>([]);
  
  // Assign Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTaskItem, setSelectedTaskItem] = useState<StrategyTaskItem | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [assignNote, setAssignNote] = useState(''); // Note field

  // Icon mapping
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageCircle': return MessageCircle;
      case 'PhoneCall': return PhoneCall;
      case 'Handshake': return Handshake;
      default: return Calendar;
    }
  };

  const handleEditClick = () => {
    setEditedStrategy(JSON.parse(JSON.stringify(strategy))); // Deep copy
    setEditMode(true);
  };

  const handleSaveClick = () => {
    updateStrategy(editedStrategy);
    setEditMode(false);
  };

  const handleTaskChange = (dayIndex: number, taskIndex: number, field: keyof StrategyTaskItem, value: string) => {
    const newStrategy = [...editedStrategy];
    newStrategy[dayIndex].tasks[taskIndex] = {
      ...newStrategy[dayIndex].tasks[taskIndex],
      [field]: value
    };
    setEditedStrategy(newStrategy);
  };

  const handleAddTaskToDay = (dayIndex: number) => {
    const newStrategy = [...editedStrategy];
    newStrategy[dayIndex].tasks.push({
      id: `st-${Date.now()}`,
      time: "00:00 - 00:00",
      title: "مهمة جديدة",
      desc: "وصف المهمة"
    });
    setEditedStrategy(newStrategy);
  };

  const handleAddDay = () => {
    const newDayNum = editedStrategy.length + 1;
    const newDay: StrategyDay = {
        day: newDayNum,
        title: `اليوم ${newDayNum}: عنوان جديد`,
        focus: "تركيز جديد",
        icon: 'Calendar',
        tasks: [],
        kpis: []
    };
    setEditedStrategy([...editedStrategy, newDay]);
    setActiveDay(newDayNum); // Switch to the new day
  };

  const handleDeleteDay = (dayIndex: number) => {
      // 1. Confirmation
      if (!window.confirm('هل أنت متأكد من حذف هذا اليوم بالكامل؟')) {
          return;
      }

      // 2. Remove day and re-index remaining days
      const newStrategy = editedStrategy
        .filter((_, idx) => idx !== dayIndex)
        .map((day, idx) => ({
            ...day,
            day: idx + 1 // Ensure days are always 1, 2, 3...
        }));
      
      setEditedStrategy(newStrategy);
      
      // 3. Adjust Active Day to prevent blank screen
      if (newStrategy.length === 0) {
          setActiveDay(1);
      } else if (activeDay > newStrategy.length) {
          // If we were on the last day, move back
          setActiveDay(newStrategy.length);
      }
      // Otherwise, activeDay stays the same (pointing to the next day which moved into this slot)
  };

  // --- Assignment Logic ---
  const openAssignModal = (taskItem: StrategyTaskItem) => {
    setSelectedTaskItem(taskItem);
    setSelectedAssignee(subordinates.length > 0 ? subordinates[0].id : '');
    setAssignNote('');
    setAssignModalOpen(true);
  };

  const confirmAssignment = () => {
    if (!selectedTaskItem || !selectedAssignee || !currentUser) return;
    
    // Construct rich description with note and assigner info
    const richDescription = `المصدر: الاستراتيجية (اليوم ${activeDay})\n` +
                            `تفاصيل المهمة: ${selectedTaskItem.desc}\n\n` +
                            `-------------------\n` +
                            `📝 ملاحظة من ${currentUser.name}:\n` +
                            `${assignNote || 'لا توجد ملاحظات إضافية.'}`;

    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: selectedTaskItem.title,
      description: richDescription,
      assignedTo: selectedAssignee,
      createdBy: currentUser.id,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      priority: 'high',
      history: []
    };
    
    addTask(newTask);
    setAssignModalOpen(false);
    alert('تم إسناد المهمة بنجاح!');
  };

  const displayStrategy = editMode ? editedStrategy : strategy;
  const ActiveIcon = displayStrategy[activeDay - 1]?.icon ? getIcon(displayStrategy[activeDay - 1].icon) : Calendar;

  if (displayStrategy.length === 0) {
      return (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-slate-200 m-4">
              <h3 className="text-xl font-bold text-slate-800 mb-4">لا توجد أيام في الخطة حالياً</h3>
              {editMode && (
                  <button onClick={handleAddDay} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 mx-auto hover:bg-blue-700">
                      <Plus className="w-5 h-5" /> إنشاء يوم جديد
                  </button>
              )}
          </div>
      )
  }

  return (
    <div className="space-y-6 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             الجدول الزمني التفاعلي
             {editMode && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">وضع التعديل</span>}
          </h2>
          <p className="text-slate-500">خطة مكثفة لتأمين الرعاة في 72 ساعة (قابلة للتعديل والإسناد)</p>
        </div>
        
        <div className="flex items-center gap-2">
          {currentUser?.role === 'President' && (
            !editMode ? (
                <button onClick={handleEditClick} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-900">
                    <Edit2 className="w-4 h-4" /> تعديل الخطة
                </button>
            ) : (
                <>
                    <button onClick={handleSaveClick} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-green-700">
                        <Save className="w-4 h-4" /> حفظ التغييرات
                    </button>
                    <button onClick={() => setEditMode(false)} className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-300">
                        <X className="w-4 h-4" /> إلغاء
                    </button>
                </>
            )
          )}
        </div>
      </div>

      {/* Day Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {displayStrategy.map((day) => (
          <button
            key={day.day}
            onClick={() => setActiveDay(day.day)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeDay === day.day
                ? 'bg-blue-600 text-white shadow-lg scale-105'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            اليوم {day.day}
          </button>
        ))}
        {editMode && (
            <button onClick={handleAddDay} className="px-4 py-2 rounded-lg font-semibold border-2 border-dashed border-slate-300 text-slate-400 hover:border-blue-500 hover:text-blue-500 flex items-center gap-2">
                <Plus className="w-4 h-4" /> إضافة يوم
            </button>
        )}
      </div>

      {/* Day Content */}
      {displayStrategy.map((day, dayIdx) => (
        <div key={day.day} className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${activeDay === day.day ? 'block' : 'hidden'}`}>
          {/* Main Timeline */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-100 justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                    <ActiveIcon className="w-8 h-8" />
                </div>
                <div className="flex-1">
                    {editMode ? (
                        <input 
                            className="text-xl font-bold text-slate-800 w-full border-b border-blue-200 focus:outline-none mb-2"
                            value={day.title}
                            onChange={(e) => {
                                const newStrategy = [...editedStrategy];
                                newStrategy[dayIdx].title = e.target.value;
                                setEditedStrategy(newStrategy);
                            }}
                        />
                    ) : (
                        <h3 className="text-xl font-bold text-slate-800">{day.title}</h3>
                    )}
                    
                    <span className="text-sm font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full mt-1 inline-block">
                    التركيز: {day.focus}
                    </span>
                </div>
              </div>

              {/* Delete Day Button (President Only in Edit Mode) */}
              {editMode && (
                  <button 
                    type="button"
                    onClick={() => handleDeleteDay(dayIdx)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors border border-transparent hover:border-red-200"
                    title="حذف هذا اليوم بالكامل"
                  >
                      <Trash2 className="w-5 h-5" />
                  </button>
              )}
            </div>

            <div className="relative border-r-2 border-slate-200 mr-4 space-y-8 pr-8">
              {day.tasks.map((task, taskIdx) => (
                <div key={task.id} className="relative group">
                  <div className="absolute -right-[39px] top-1 w-5 h-5 bg-white border-4 border-blue-500 rounded-full"></div>
                  
                  {editMode ? (
                      <div className="space-y-2 bg-slate-50 p-4 rounded-lg border border-slate-200 relative">
                          <button 
                            className="absolute top-2 left-2 text-red-400 hover:text-red-600"
                            onClick={() => {
                                const newStrategy = [...editedStrategy];
                                newStrategy[dayIdx].tasks.splice(taskIdx, 1);
                                setEditedStrategy(newStrategy);
                            }}
                          >
                              <X className="w-4 h-4" />
                          </button>
                          <input 
                             className="text-sm font-bold text-blue-600 w-full border rounded p-1"
                             value={task.time}
                             onChange={(e) => handleTaskChange(dayIdx, taskIdx, 'time', e.target.value)}
                          />
                          <input 
                             className="text-lg font-bold text-slate-800 w-full border rounded p-1"
                             value={task.title}
                             onChange={(e) => handleTaskChange(dayIdx, taskIdx, 'title', e.target.value)}
                          />
                          <textarea 
                             className="text-slate-600 text-sm w-full border rounded p-1"
                             value={task.desc}
                             onChange={(e) => handleTaskChange(dayIdx, taskIdx, 'desc', e.target.value)}
                          />
                      </div>
                  ) : (
                      <>
                        <div className="flex justify-between items-start">
                             <div>
                                <span className="text-sm font-bold text-blue-600 block mb-1">{task.time}</span>
                                <h4 className="text-lg font-bold text-slate-800">{task.title}</h4>
                                <p className="text-slate-600 text-sm mt-1">{task.desc}</p>
                             </div>
                             {/* Assign Button - Visible to Managers with Subordinates */}
                             {subordinates.length > 0 && (
                                 <button 
                                    onClick={() => openAssignModal(task)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 text-indigo-600 p-2 rounded-lg hover:bg-indigo-100 flex items-center gap-1 text-xs font-bold"
                                    title="إسناد هذه المهمة لعضو"
                                 >
                                    <ArrowRightCircle className="w-4 h-4" />
                                    إسناد
                                 </button>
                             )}
                        </div>
                      </>
                  )}
                </div>
              ))}

              {editMode && (
                  <button onClick={() => handleAddTaskToDay(dayIdx)} className="w-full py-2 border-2 border-dashed border-slate-300 text-slate-500 rounded-lg hover:border-blue-500 hover:text-blue-500 flex justify-center items-center gap-2">
                      <Plus className="w-4 h-4" /> إضافة مهمة جديدة
                  </button>
              )}
            </div>
          </div>

          {/* Daily KPIs & Tips */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
              <h4 className="font-bold text-green-800 flex items-center gap-2 mb-4">
                <Flag className="w-5 h-5" />
                أهداف اليوم {day.day}
              </h4>
              <ul className="space-y-3">
                {day.kpis.map((kpi, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-green-700 font-medium text-sm">
                    <CheckSquare className="w-4 h-4" />
                    {kpi}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}

      {/* Assignment Modal */}
      {assignModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
             <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
                 <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900">
                    <ArrowRightCircle className="w-5 h-5 text-indigo-600" />
                    إسناد مهمة من الاستراتيجية
                 </h3>
                 
                 <div className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-100">
                     <p className="font-bold text-slate-800">{selectedTaskItem?.title}</p>
                     <p className="text-sm text-slate-500 mt-1">{selectedTaskItem?.desc}</p>
                 </div>
                 
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-bold text-slate-700 mb-2">إسناد إلى:</label>
                         <select 
                            className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-bold"
                            value={selectedAssignee}
                            onChange={(e) => setSelectedAssignee(e.target.value)}
                         >
                             {subordinates.map(sub => (
                                 <option key={sub.id} value={sub.id}>{sub.name} ({sub.role})</option>
                             ))}
                         </select>
                     </div>

                     <div>
                         <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-1">
                            <FileText className="w-4 h-4" />
                            ملاحظة إدارية (اختياري):
                         </label>
                         <textarea 
                            className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-100 outline-none text-slate-900 font-medium"
                            rows={3}
                            placeholder="أضف تعليمات محددة أو توجيهات للعضو..."
                            value={assignNote}
                            onChange={(e) => setAssignNote(e.target.value)}
                         />
                     </div>
                 </div>

                 <div className="flex gap-3 mt-6">
                     <button onClick={confirmAssignment} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 shadow-md">تأكيد وإرسال</button>
                     <button onClick={() => setAssignModalOpen(false)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 border border-slate-200">إلغاء</button>
                 </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default Strategy;
