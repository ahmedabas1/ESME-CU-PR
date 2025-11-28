
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Bell, Shield, Radio, CheckCircle, Clock } from 'lucide-react';

const OperationsCenter: React.FC = () => {
  const { subordinates, allUsers, alerts, currentUser } = useAuth();

  // If accessed by error
  if (currentUser?.role === 'Member') {
    return (
        <div className="flex items-center justify-center h-full text-slate-500">
            غير مصرح لك بالدخول إلى هذه الغرفة.
        </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col animate-fade-in">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg border-b-4 border-indigo-500 flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
                <Activity className="w-8 h-8 text-indigo-400 animate-pulse" />
                غرفة العمليات المركزية
            </h1>
            <p className="text-slate-400 mt-1 text-sm">مراقبة حية لأداء الفريق والنشاطات الجارية</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
            <Radio className="w-4 h-4 text-green-500 animate-ping" />
            <span className="text-xs font-mono text-green-400">LIVE SYSTEM ACTIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Live Team Status Grid */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-600" />
                    حالة الفريق (Team Status)
                </h3>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                    {subordinates.length} عضو تحت إدارتك
                </span>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
                {subordinates.length > 0 ? (
                    subordinates.map(sub => {
                        const liveUser = allUsers.find(u => u.id === sub.id) || sub;
                        return (
                            <div key={sub.id} className={`relative p-4 rounded-xl border-2 transition-all ${
                                liveUser.isOnline 
                                    ? 'border-green-400 bg-green-50/30 shadow-md' 
                                    : 'border-slate-100 bg-slate-50 opacity-75'
                            }`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${liveUser.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">{sub.name}</h4>
                                            <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">{sub.role}</span>
                                        </div>
                                    </div>
                                    {liveUser.isOnline && <Activity className="w-4 h-4 text-green-600" />}
                                </div>
                                
                                <div className="mt-3 text-sm">
                                    <p className="text-slate-500 text-xs mb-1">النشاط الحالي:</p>
                                    <p className={`font-medium flex items-center gap-2 ${liveUser.isOnline ? 'text-indigo-700' : 'text-slate-400'}`}>
                                        {liveUser.isOnline ? (
                                            <>
                                                <Clock className="w-3 h-3" />
                                                {liveUser.lastAction}
                                            </>
                                        ) : (
                                            'غير متصل'
                                        )}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-2 text-center py-10 text-slate-400">
                        لا يوجد مرؤوسين مباشرين لعرضهم.
                    </div>
                )}
            </div>
        </div>

        {/* AI Alerts Feed */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 flex flex-col overflow-hidden h-full">
            <div className="p-4 bg-white border-b border-slate-200">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-orange-500" />
                    سجل التنبيهات (Live Logs)
                </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {alerts.length > 0 ? (
                    alerts.map(alert => (
                        <div key={alert.id} className={`p-3 rounded-lg border text-sm ${
                            alert.type === 'success' ? 'bg-green-100 border-green-200 text-green-800' :
                            alert.type === 'warning' ? 'bg-yellow-100 border-yellow-200 text-yellow-800' :
                            'bg-white border-slate-200 text-slate-700'
                        }`}>
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold">{alert.type === 'success' ? 'إنجاز!' : 'تنبيه'}</span>
                                <span className="text-xs opacity-60">{new Date(alert.timestamp).toLocaleTimeString('ar-EG')}</span>
                            </div>
                            <p>{alert.message}</p>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-10 text-slate-400 text-sm">
                        لا توجد تنبيهات جديدة حتى الآن.
                    </div>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default OperationsCenter;
