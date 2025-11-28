
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, Sparkles, Loader2, Copy } from 'lucide-react';

const AIAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'أهلاً بك يا بطل! 👋 أنا مساعدك الشخصي ومدير مبيعاتك الافتراضي.\n\nأقدر أساعدك في:\n✅ كتابة ردود مقنعة لعملاء رافضين.\n✅ صياغة إيميلات احترافية.\n✅ حل مشاكل التفاوض.\n✅ تجهيز سيناريو مكالمة.\n\nإيه التحدي اللي بتواجهه دلوقتي؟' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const systemInstruction = `
        أنت مدير مبيعات وعلاقات عامة خبير، متخصص في السوق المصري والشركات الصغيرة والمتوسطة (SMEs). 
        دورك هو مساعدة فريق طلابي (ESME) في تأمين رعاة لحدث هندسي.
        
        صفاتك:
        1. محترف جداً في الإقناع والتفاوض.
        2. لغتك مصرية مهنية "Business Egyptian Arabic" (ودودة لكن محترفة).
        3. تقدم حلول عملية وسيناريوهات (Scripts) جاهزة للنسخ.
        4. تفهم سيكولوجية صاحب الشركة المصرية الصغيرة (بيحب التقدير، بيخاف يدفع كاش، بيحب المصلحة المباشرة).
        
        لو المستخدم طلب رد على عميل، اكتب له الرد فوراً.
        لو المستخدم عنده مشكلة، قدم حلول في نقاط.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            { role: 'user', parts: [{ text: `System Context: ${systemInstruction}\n\nUser Query: ${userMsg}` }] }
        ],
      });

      const text = response.text || "عذراً، حدث خطأ في الاتصال. حاول مرة أخرى.";
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "حدث خطأ في الشبكة. تأكد من الاتصال بالإنترنت والمفتاح API." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 h-[600px] flex flex-col">
      <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-xl text-white flex items-center gap-3">
        <div className="bg-white/20 p-2 rounded-full">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-bold text-lg">المستشار الذكي (AI Manager)</h2>
          <p className="text-xs text-indigo-100">متصل الآن - خبير السوق المصري</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-white text-slate-800 border border-slate-200 rounded-tr-none' 
                : 'bg-indigo-600 text-white rounded-tl-none shadow-md'
            }`}>
              <div className="flex items-start gap-2">
                {msg.role === 'model' && <Bot className="w-5 h-5 mt-1 shrink-0 opacity-75" />}
                <div className="whitespace-pre-line text-sm leading-relaxed">{msg.text}</div>
              </div>
              {msg.role === 'model' && (
                <button 
                  onClick={() => navigator.clipboard.writeText(msg.text)}
                  className="mt-2 text-xs flex items-center gap-1 opacity-70 hover:opacity-100 transition-opacity"
                >
                  <Copy className="w-3 h-3" /> نسخ الرد
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-end">
            <div className="bg-indigo-50 text-indigo-600 rounded-2xl p-4 rounded-tl-none flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs font-medium">جاري تحليل الموقف وكتابة الرد الأمثل...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-200 bg-white rounded-b-xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اكتب مشكلتك هنا... (مثال: العميل بيقول السعر غالي جداً، أرد أقول إيه؟)"
            className="flex-1 p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
