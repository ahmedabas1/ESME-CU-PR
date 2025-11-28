import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Users, Briefcase, User, Lock, ArrowRight, X } from 'lucide-react';
import { User as UserType } from '../types';

const Login: React.FC = () => {
  const { allUsers, login } = useAuth();
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const getIcon = (role: string) => {
    switch(role) {
      case 'President': return <Shield className="w-6 h-6 text-red-600" />;
      case 'VP': return <Shield className="w-6 h-6 text-orange-600" />;
      case 'Director': return <Briefcase className="w-6 h-6 text-blue-600" />;
      case 'Head': return <Users className="w-6 h-6 text-purple-600" />;
      default: return <User className="w-6 h-6 text-slate-600" />;
    }
  };

  const handleUserSelect = (user: UserType) => {
    setSelectedUser(user);
    setPin('');
    setError(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && pin === selectedUser.pin) {
      login(selectedUser.id);
    } else {
      setError(true);
      setPin('');
    }
  };

  // Organize users by role for better UI
  const management = allUsers.filter(u => ['President', 'VP', 'Director'].includes(u.role));
  const heads = allUsers.filter(u => u.role === 'Head');
  const members = allUsers.filter(u => u.role === 'Member');

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4" dir="rtl">
      
      {/* PIN Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full relative">
            <button 
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center mb-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">{selectedUser.name}</h3>
              <p className="text-slate-500 text-sm">أدخل رمز الوصول (PIN)</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <input
                  type="password"
                  maxLength={3}
                  value={pin}
                  onChange={(e) => {
                    setError(false);
                    setPin(e.target.value);
                  }}
                  className={`w-full text-center text-3xl tracking-widest p-4 border-2 rounded-xl outline-none transition-all ${
                    error ? 'border-red-300 bg-red-50 text-red-600' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'
                  }`}
                  placeholder="***"
                  autoFocus
                />
              </div>

              {error && (
                <p className="text-red-500 text-xs text-center font-bold">كود خاطئ! حاول مرة أخرى.</p>
              )}

              <button
                type="submit"
                disabled={pin.length < 3}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                دخول النظام <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Selection Screen */}
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-5xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">ESME Metrix 2026</h1>
          <p className="text-slate-500">نظام الإدارة الاستراتيجية - تسجيل الدخول الآمن</p>
        </div>

        <div className="space-y-8">
          {/* Top Management */}
          <div>
            <h3 className="text-sm font-bold text-slate-400 mb-3 border-b border-slate-100 pb-1">الإدارة العليا</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {management.map(user => (
                <UserButton key={user.id} user={user} icon={getIcon(user.role)} onClick={handleUserSelect} />
              ))}
            </div>
          </div>

          {/* Team Heads */}
          <div>
            <h3 className="text-sm font-bold text-slate-400 mb-3 border-b border-slate-100 pb-1">رؤساء الفرق</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {heads.map(user => (
                <UserButton key={user.id} user={user} icon={getIcon(user.role)} onClick={handleUserSelect} />
              ))}
            </div>
          </div>

          {/* Members */}
          <div>
            <h3 className="text-sm font-bold text-slate-400 mb-3 border-b border-slate-100 pb-1">أعضاء الفرق</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {members.map(user => (
                <UserButton key={user.id} user={user} icon={getIcon(user.role)} onClick={handleUserSelect} compact />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UserButton = ({ user, icon, onClick, compact = false }: { user: UserType, icon: any, onClick: (u: UserType) => void, compact?: boolean }) => (
  <button
    onClick={() => onClick(user)}
    className={`flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-right group w-full ${compact ? 'flex-col text-center justify-center p-4' : ''}`}
  >
    <div className={`p-2 rounded-full transition-colors ${compact ? 'bg-slate-50' : 'bg-slate-50 group-hover:bg-white'}`}>
      {icon}
    </div>
    <div>
      <h3 className={`font-bold text-slate-800 ${compact ? 'text-xs' : 'text-sm'}`}>{user.name}</h3>
      {!compact && <span className="text-xs text-slate-500">{user.role}</span>}
    </div>
  </button>
);

export default Login;