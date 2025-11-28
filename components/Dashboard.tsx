
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Phone, CheckCircle, Target, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const COLORS = ['#1e40af', '#ca8a04', '#94a3b8', '#16a34a'];

const Dashboard: React.FC = () => {
  const { currentUser, getAggregatePerformance, subordinates, performance, logout } = useAuth();
  
  const totalStats = getAggregatePerformance();

  // Prepare chart data based on visibility
  // If user is top level, show teams. If team head, show members.
  let barData = [];
  
  if (currentUser?.role === 'Member') {
    // Members only see themselves
    const myPerf = performance.find(p => p.userId === currentUser.id);
    barData = [{ name: 'أدائي الحالي', target: 25000, current: myPerf?.revenue || 0 }];
  } else {
    // Managers see direct reports breakdown
    const directReports = subordinates.filter(s => s.parentId === currentUser?.id);
    
    if (directReports.length > 0) {
        barData = directReports.map(report => {
            // Calculate total for this report (recursive)
            // Ideally we'd have a helper for this, but for simple chart we just sum direct stats or if they are heads we might need more logic
            // For simplicity in this demo, we take the report's direct performance
            const perf = performance.find(p => p.userId === report.id);
            return {
                name: report.name.split(' ').slice(0, 2).join(' '), // Short name
                target: report.role === 'Head' ? 50000 : 25000, // Approximate targets
                current: perf?.revenue || 0
            };
        });
    } else if (currentUser?.role === 'President' || currentUser?.role === 'VP') {
         // Show by Teams roughly
         barData = [
            { name: 'فريق الصناعة', target: 65000, current: performance.filter(p => ['m1','m2'].includes(p.userId)).reduce((a,b) => a + b.revenue, 0) },
            { name: 'فريق الاختبارات', target: 50000, current: performance.filter(p => ['m3','m4'].includes(p.userId)).reduce((a,b) => a + b.revenue, 0) },
            { name: 'فريق الكاترينج', target: 20000, current: performance.filter(p => ['m5','m6'].includes(p.userId)).reduce((a,b) => a + b.revenue, 0) },
         ];
    }
  }

  const pieData = [
    { name: 'Platinum', value: totalStats.dealsClosed > 0 ? 1 : 0 },
    { name: 'Gold', value: totalStats.dealsClosed > 2 ? 1 : 0 },
    { name: 'Silver', value: Math.max(0, totalStats.dealsClosed - 2) },
    { name: 'Pending', value: 15 - totalStats.dealsClosed },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                <Shield className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">أهلاً بك، {currentUser?.name}</h2>
                <p className="text-slate-500 text-sm">أنت تشاهد لوحة القيادة بصلاحيات: <span className="font-semibold text-blue-600">{currentUser?.role}</span></p>
            </div>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            تسجيل خروج
        </button>
      </div>

      {/* Hero Stats */}
      <div className="bg-gradient-to-l from-blue-900 to-slate-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://picsum.photos/1200/400')] bg-cover bg-center"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">ملخص أداء الفريق (Real-Time)</h1>
          <p className="text-blue-200 text-lg mb-6">متابعة حية للإنجازات مقابل الأهداف الاستراتيجية</p>
          <div className="flex flex-wrap gap-4">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 min-w-[150px]">
              <span className="block text-sm text-blue-300">الإيرادات المحققة</span>
              <span className="text-3xl font-bold text-green-400">{totalStats.revenue.toLocaleString()} EGP</span>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 min-w-[150px]">
              <span className="block text-sm text-blue-300">مجموع المكالمات</span>
              <span className="text-3xl font-bold">{totalStats.callsMade}</span>
            </div>
             <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 min-w-[150px]">
              <span className="block text-sm text-blue-300">اجتماعات تم تحديدها</span>
              <span className="text-3xl font-bold text-yellow-400">{totalStats.meetingsSet}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards - Dynamic */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'اتصالات (Calls)', value: totalStats.callsMade, icon: Phone, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'اجتماعات (Meetings)', value: totalStats.meetingsSet, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'إغلاق صفقات (Closed)', value: totalStats.dealsClosed, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'نسبة الإنجاز', value: `${Math.round((totalStats.revenue / 130000) * 100)}%`, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4 transition hover:shadow-md">
            <div className={`p-3 rounded-full ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <h3 className="text-xl font-bold text-slate-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            الأداء المالي للفريق (Live)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 11, fontWeight: 'bold'}} />
                <Tooltip />
                <Legend />
                <Bar dataKey="current" fill="#10b981" name="المحقق" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="target" fill="#e2e8f0" name="المستهدف" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">حالة الصفقات (Pipeline)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
