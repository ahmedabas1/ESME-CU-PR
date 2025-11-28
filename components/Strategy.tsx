import React, { useState } from 'react';
import { Calendar, CheckSquare, MessageCircle, PhoneCall, Handshake, Flag } from 'lucide-react';

const Strategy: React.FC = () => {
  const [activeDay, setActiveDay] = useState(1);

  const schedule = [
    {
      day: 1,
      title: "اليوم الأول: جمع البيانات والتواصل الأولي",
      focus: "Data Collection & WhatsApp",
      icon: MessageCircle,
      tasks: [
        { time: "09:00 - 10:00", title: "Kickoff Meeting & Training", desc: "شرح الاستراتيجية، توزيع المهام، وتدريب على الرسائل الودية." },
        { time: "10:00 - 13:00", title: "Data Collection Sprint", desc: "بناء قوائم الشركات (20 شركة/فريق). التركيز على الشركات المحلية الصغيرة." },
        { time: "14:00 - 14:30", title: "التحقق وترتيب الأولويات", desc: "تصنيف الشركات (A-List, B-List, C-List)." },
        { time: "14:30 - 18:00", title: "موجة رسائل WhatsApp", desc: "إرسال 18 رسالة لكل فريق (إجمالي 54). إرفاق صورة البوستر." },
        { time: "18:00 - 19:00", title: "اجتماع المراجعة اليومي", desc: "تحليل الردود الأولية وتجهيز قائمة مكالمات الغد." }
      ],
      kpis: ["60 شركة في قاعدة البيانات", "54 رسالة WhatsApp مرسلة", "10 إيميلات (اختياري)"]
    },
    {
      day: 2,
      title: "اليوم الثاني: المتابعة والاجتماعات",
      focus: "Follow-ups & Meetings",
      icon: PhoneCall,
      tasks: [
        { time: "09:00 - 09:30", title: "Morning Sync", desc: "مراجعة ردود WhatsApp وتوزيع المكالمات." },
        { time: "09:30 - 13:00", title: "Cold Calling Sprint", desc: "إجراء 25-30 مكالمة لكل فريق. التركيز على من رد على WhatsApp." },
        { time: "14:00 - 17:30", title: "الاجتماعات والعروض", desc: "اجتماعات (Zoom/Phone/In-person). عرض القيمة للشركات الصغيرة." },
        { time: "17:30 - 18:00", title: "متابعة مسائية", desc: "إرسال تفاصيل الاتفاقيات للشركات المهتمة." },
        { time: "18:00 - 19:00", title: "تحديد الـ Hot Leads", desc: "حصر الشركات القريبة من الإغلاق لليوم الثالث." }
      ],
      kpis: ["75-90 مكالمة هاتفية", "21-27 اجتماع محدد", "8-12 Hot Leads"]
    },
    {
      day: 3,
      title: "اليوم الثالث: الإغلاق والتأكيد",
      focus: "Closing & Confirmation",
      icon: Handshake,
      tasks: [
        { time: "09:00 - 09:30", title: "Final Strategy Session", desc: "تحديد استراتيجية الإغلاق لكل Hot Lead." },
        { time: "09:30 - 13:00", title: "Closing Calls", desc: "مكالمات الحسم. تقديم عروض اللحظة الأخيرة (تقسيط، خصم)." },
        { time: "14:00 - 16:00", title: "Final Push", desc: "الجولة الأخيرة من المتابعة." },
        { time: "16:00 - 17:00", title: "الأوراق والتأكيدات", desc: "توقيع العقود وجمع الشعارات." },
        { time: "18:00 - 19:00", title: "الاحتفال والتقييم", desc: "مراجعة الإيرادات والاحتفال بالإنجاز." }
      ],
      kpis: ["10-15 رعاية مؤكدة", "100K+ EGP إيرادات", "عقود موقعة"]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">الجدول الزمني (3 أيام)</h2>
          <p className="text-slate-500">خطة مكثفة لتأمين الرعاة في 72 ساعة</p>
        </div>
        <div className="flex gap-2">
          {schedule.map((day) => (
            <button
              key={day.day}
              onClick={() => setActiveDay(day.day)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                activeDay === day.day
                  ? 'bg-blue-600 text-white shadow-lg scale-105'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              اليوم {day.day}
            </button>
          ))}
        </div>
      </div>

      {schedule.map((day) => (
        <div key={day.day} className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${activeDay === day.day ? 'block' : 'hidden'}`}>
          {/* Main Timeline */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-100">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                <day.icon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{day.title}</h3>
                <span className="text-sm font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full mt-1 inline-block">
                  التركيز: {day.focus}
                </span>
              </div>
            </div>

            <div className="relative border-r-2 border-slate-200 mr-4 space-y-8 pr-8">
              {day.tasks.map((task, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -right-[39px] top-1 w-5 h-5 bg-white border-4 border-blue-500 rounded-full"></div>
                  <span className="text-sm font-bold text-blue-600 block mb-1">{task.time}</span>
                  <h4 className="text-lg font-bold text-slate-800">{task.title}</h4>
                  <p className="text-slate-600 text-sm mt-1">{task.desc}</p>
                </div>
              ))}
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
            
            <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-100">
              <h4 className="font-bold text-yellow-800 mb-2">تذكير مهم</h4>
              <p className="text-sm text-yellow-700 leading-relaxed">
                الشركات الصغيرة تحتاج إلى الثقة والمرونة. ركز على أن الرعاية أوفر من إعلانات فيسبوك، وقدم خيار التقسيط دائماً عند الاعتراض على السعر.
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Strategy;