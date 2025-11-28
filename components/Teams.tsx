import React from 'react';
import { Briefcase, Factory, Coffee, CheckCircle } from 'lucide-react';

const Teams: React.FC = () => {
  const teams = [
    {
      id: 1,
      name: "الفريق الأول: الصناعة والمواد",
      icon: Factory,
      color: "blue",
      targetRevenue: "50,000 - 65,000 EGP",
      targetSponsors: "1 Platinum, 2 Gold, 2 Silver",
      companies: [
        "شركة النيل للحديد والصلب", "مصنع الأهرام للحديد", "ورشة المهندسين للحام",
        "شركة أسمنت حلوان", "مصنع الجبس المصري", "شركة الخرسانة الجاهزة",
        "مصنع الألومنيوم المصري", "ورشة النحاس والبرونز"
      ]
    },
    {
      id: 2,
      name: "الفريق الثاني: الاختبارات والخدمات",
      icon: Briefcase,
      color: "purple",
      targetRevenue: "35,000 - 50,000 EGP",
      targetSponsors: "1 Platinum, 1 Gold, 2 Silver",
      companies: [
        "معمل الهندسة للاختبارات", "معمل فحص المواد المصري", "معمل الجودة للخرسانة",
        "مكتب المهندسين الاستشاريين", "شركة الاستشارات الهندسية", "شركة الفحص بالموجات فوق الصوتية",
        "مكتب NDT المصري", "شركة ضمان الجودة الهندسية"
      ]
    },
    {
      id: 3,
      name: "الفريق الثالث: الكاترينج (In-Kind)",
      icon: Coffee,
      color: "orange",
      targetRevenue: "رعايات عينية (In-Kind)",
      targetSponsors: "3-6 رعايات (وجبات، مشروبات)",
      companies: [
        "كشري أبو طارق", "مطعم الشبراوي", "كوك دور (Cook Door)",
        "كافيه سيلانترو", "محلات العبد", "شركة مياه نستله/بركة",
        "شركة التموين الجامعي", "موردين وجبات جاهزة"
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {teams.map((team) => (
        <div key={team.id} className={`bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-${team.color}-500`}>
          <div className={`p-6 bg-${team.color}-50`}>
            <div className={`w-12 h-12 bg-${team.color}-100 rounded-full flex items-center justify-center mb-4 text-${team.color}-600`}>
              <team.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{team.name}</h3>
            <div className="text-sm font-semibold text-slate-600">
              الهدف المالي: <span className="text-slate-900">{team.targetRevenue}</span>
            </div>
            <div className="text-sm font-semibold text-slate-600">
              العدد المستهدف: <span className="text-slate-900">{team.targetSponsors}</span>
            </div>
          </div>
          
          <div className="p-6">
            <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-400" />
              أمثلة للشركات المستهدفة
            </h4>
            <ul className="space-y-2">
              {team.companies.map((company, idx) => (
                <li key={idx} className="text-sm text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 hover:bg-slate-100 transition-colors">
                  {company}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Teams;