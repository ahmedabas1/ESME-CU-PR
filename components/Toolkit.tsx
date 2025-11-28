import React, { useState } from 'react';
import { Copy, MessageSquare, Phone, Mail } from 'lucide-react';

const Toolkit: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const scripts = [
    {
      id: 'wa_initial',
      title: "رسالة WhatsApp الأولى (ودية)",
      icon: MessageSquare,
      color: 'bg-green-100 text-green-600',
      content: `السلام عليكم يا أستاذ [الاسم] 👋\n\nإزيك؟ أنا [اسمك] من ESME Cairo Chapter في كلية الهندسة جامعة القاهرة.\n\nبتواصل معاك بخصوص فرصة تعاون جميلة بين شركة [اسم الشركة] وكلية الهندسة 🎓\n\nإحنا بننظم Industry Future Forum في ديسمبر 2026 - حدث كبير بيجمع 150+ من أفضل طلاب الهندسة مع الشركات الرائدة.\n\nالحدث ده فرصة لشركة [اسم الشركة]:\n✅ تتعرف على 150 مهندس مستقبلي (توظيف أو تدريب)\n✅ تعرض منتجاتك/خدماتك قدام جمهور مهتم\n✅ تبني اسم شركتك في الوسط الأكاديمي\n\nوكمان، التكلفة معقولة جداً - أقل من إعلان على Facebook! 💰\n\nممكن نتكلم دقيقتين على الموبايل؟ 📞\n\nفي انتظار ردك 🙏\n\n[اسمك]\nESME Cairo Chapter`
    },
    {
      id: 'wa_followup',
      title: "رسالة WhatsApp متابعة (بعد 24 ساعة)",
      icon: MessageSquare,
      color: 'bg-green-100 text-green-600',
      content: `صباح الخير يا أستاذ [الاسم] ☀️\n\nأنا [اسمك] من ESME - بعتلك رسالة إمبارح عن Industry Future Forum.\n\nعارف إن حضرتك مشغول، بس حبيت أتابع معاك 😊\n\nالحدث ده فرصة ممتازة لشركة [اسم الشركة] - خصوصاً إن التكلفة بسيطة (من 10,000 جنيه بس) وممكن نقسطها على دفعتين.\n\nلو مهتم، ممكن أجيلك في الشركة أو نتكلم على الموبايل - أي وقت يناسب حضرتك.\n\nشكراً 🙏\n[اسمك]`
    },
    {
      id: 'call_script',
      title: "نص المكالمة الهاتفية (Cold Call)",
      icon: Phone,
      color: 'bg-purple-100 text-purple-600',
      content: `الافتتاح:\n"السلام عليكم، إزيك يا أستاذ [الاسم]؟ أنا [اسمك] من هندسة القاهرة. بتصل بخصوص فرصة لشركة [اسم الشركة]. معاك دقيقتين؟"\n\nالقيمة:\n"إحنا بننظم حدث بيجمع 150 مهندس. فرصة لشركتك تقابلهم، تعرض منتجاتك، وتعمل تسويق مباشر. التكلفة بتبدأ من 10,000 جنيه بس، وممكن نقسطها."\n\nالاعتراض (الميزانية):\n"فاهمك يا فندم. بس المبلغ ده أقل من إعلان فيسبوك، وبيجيب نتيجة أحسن (Face-to-face). ولو وظفت مهندس واحد بس، انت وفرت تكلفة التوظيف."\n\nالإغلاق:\n"ايه رأيك نحجز مكان مبدئي؟ الباقات محدودة جداً."`
    },
    {
      id: 'email_alist',
      title: "قالب البريد الإلكتروني (للشركات الكبيرة)",
      icon: Mail,
      color: 'bg-blue-100 text-blue-600',
      content: `Subject: فرصة شراكة مع كلية الهندسة جامعة القاهرة - ديسمبر 2026\n\nالسيد/السيدة [الاسم] المحترم/ة،\n\nتحية طيبة وبعد،\n\nأنا [اسمك] من ESME Cairo Chapter. نتواصل معكم بخصوص Industry Future Forum 2026.\n\nلماذا شركة [اسم الشركة]؟\nنعتقد أن شركتكم ستكون شريكاً مثالياً للاستفادة من:\n✅ وصول مباشر لـ 150+ مهندس مستقبلي\n✅ Booth في الحدث للتواصل المباشر\n✅ ظهور قوي على Social Media\n\nتتوفر باقات رعاية مرنة تبدأ من 10,000 جنيه مع خيارات تقسيط.\n\nمرفق الملف التعريفي. هل يمكن ترتيب مكالمة قصيرة؟\n\nمع خالص التحية،\n[اسمك]`
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-xl font-bold mb-4">صندوق أدوات التواصل</h2>
        <p className="text-slate-500 mb-6">قوالب جاهزة للنسخ والاستخدام الفوري. اضغط على الزر لنسخ النص.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {scripts.map((script) => (
            <div key={script.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-slate-50">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${script.color}`}>
                    <script.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-800">{script.title}</h3>
                </div>
                <button
                  onClick={() => copyToClipboard(script.content, script.id)}
                  className="flex items-center gap-1 text-xs font-semibold px-3 py-1 bg-white border border-slate-200 rounded hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  {copied === script.id ? 'تم النسخ!' : 'نسخ النص'}
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="bg-white p-3 rounded border border-slate-100 text-sm text-slate-600 whitespace-pre-line h-48 overflow-y-auto font-mono">
                {script.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Toolkit;