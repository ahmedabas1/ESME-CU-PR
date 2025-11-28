import React from 'react';
import { Star, Award, Zap, Heart } from 'lucide-react';

const Packages: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Platinum */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-slate-200 overflow-hidden transform hover:-translate-y-1 transition-transform relative">
        <div className="bg-slate-800 p-4 text-center">
          <h3 className="text-white text-xl font-bold">Platinum</h3>
          <p className="text-slate-300 text-sm">للشركات المتوسطة الراسخة</p>
        </div>
        <div className="p-6 text-center border-b border-slate-100">
          <span className="text-3xl font-bold text-slate-800">20,000</span>
          <span className="text-sm text-slate-500 mr-1">EGP</span>
        </div>
        <div className="p-6 space-y-3">
          <ul className="text-sm space-y-2 text-slate-600">
            <li className="flex items-center gap-2"><Star className="w-4 h-4 text-yellow-500" /> Title Sponsor</li>
            <li className="flex items-center gap-2"><Award className="w-4 h-4 text-blue-500" /> كلمة افتتاحية (5 دقائق)</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Priority Booth</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> 6 Social Media Posts</li>
          </ul>
        </div>
      </div>

      {/* Gold */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-yellow-400 overflow-hidden transform hover:-translate-y-1 transition-transform relative">
        <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-lg">الأكثر مبيعاً</div>
        <div className="bg-yellow-50 p-4 text-center">
          <h3 className="text-yellow-800 text-xl font-bold">Gold</h3>
          <p className="text-yellow-600 text-sm">للشركات النامية</p>
        </div>
        <div className="p-6 text-center border-b border-slate-100">
          <span className="text-3xl font-bold text-slate-800">15,000</span>
          <span className="text-sm text-slate-500 mr-1">EGP</span>
        </div>
        <div className="p-6 space-y-3">
          <ul className="text-sm space-y-2 text-slate-600">
            <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-500" /> Session Sponsor</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Standard Booth</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> 3 Social Media Posts</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Speaking in Panel</li>
          </ul>
        </div>
      </div>

      {/* Silver */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-slate-200 overflow-hidden transform hover:-translate-y-1 transition-transform">
        <div className="bg-slate-100 p-4 text-center">
          <h3 className="text-slate-600 text-xl font-bold">Silver</h3>
          <p className="text-slate-500 text-sm">للشركات الناشئة</p>
        </div>
        <div className="p-6 text-center border-b border-slate-100">
          <span className="text-3xl font-bold text-slate-800">10,000</span>
          <span className="text-sm text-slate-500 mr-1">EGP</span>
        </div>
        <div className="p-6 space-y-3">
          <ul className="text-sm space-y-2 text-slate-600">
            <li className="flex items-center gap-2"><Heart className="w-4 h-4 text-red-500" /> Supporting Partner</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Small Booth Space</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Logo on Materials</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Thank You Post</li>
          </ul>
        </div>
      </div>

      {/* In-Kind */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-dashed border-green-300 overflow-hidden transform hover:-translate-y-1 transition-transform">
        <div className="bg-green-50 p-4 text-center">
          <h3 className="text-green-800 text-xl font-bold">In-Kind</h3>
          <p className="text-green-600 text-sm">خدمات (كاترينج)</p>
        </div>
        <div className="p-6 text-center border-b border-slate-100">
          <span className="text-xl font-bold text-slate-800">خدمات مقابل دعاية</span>
        </div>
        <div className="p-6 space-y-3">
          <ul className="text-sm space-y-2 text-slate-600">
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Logistic Partner</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Product Sampling</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Logo Visibility</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Brand Activation</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Helper for icon use inside package list
const CheckCircle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);

export default Packages;