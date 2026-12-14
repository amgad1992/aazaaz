import React, { useState } from 'react';
import { Loader2, Mail, Phone, Clock } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { validateContactForm } from '../../domain/academyLogic';
import { StatusAlert } from '../../components/StateFeedback';

export function ContactPage() {
  const { state } = useAcademy();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateContactForm({ name, email, subject, message });
    setErrors(res.errors);
    if (!res.valid) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 350);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-[#936E2A]">الدعم والاستفسارات</p>
        <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">تواصل معنا</h1>
        <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
          يسعد فريق الإشراف الإداري بالإجابة عن استفساراتك حول الدورات الثلاث، المواعيد المتاحة،
          أو طلبات الالتحاق.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-9">
          {submitted ? (
            <div className="space-y-6">
              <StatusAlert
                type="success"
                title="تم استلام رسالتك بنجاح"
                message="شكرًا لتواصلك مع أكاديمية اقرأ ورتل. ستقوم الإدارة بالرد على بريدك الإلكتروني في أقرب وقت."
              />
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors cursor-pointer"
              >
                إرسال رسالة أخرى
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#16231F] mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: أحمد عبد الرحمن"
                    className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  />
                  {errors.name && <p className="text-xs text-[#9B2C2C] mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#16231F] mb-1.5">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right"
                  />
                  {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  موضوع الاستفسار
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثال: الاستفسار عن مواعيد دورة نور البيان"
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                />
                {errors.subject && <p className="text-xs text-[#9B2C2C] mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  نص الرسالة
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب استفسارك بالتفصيل..."
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                />
                {errors.message && <p className="text-xs text-[#9B2C2C] mt-1">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-[#F2ECE0]/70 border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
            <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">قنوات التواصل المباشرة</h2>
            <div className="space-y-4 text-sm text-[#16231F]">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#936E2A] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#4A5954]">البريد الرسمي</p>
                  <p className="font-medium">{state.settings.contactEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#936E2A] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#4A5954]">هاتف الإدارة</p>
                  <p dir="ltr" className="font-medium text-right tabular-nums">
                    {state.settings.contactPhone}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#936E2A] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#4A5954]">ساعات العمل</p>
                  <p className="font-medium leading-relaxed">{state.settings.workingHours}</p>
                </div>
              </div>
            </div>
          </div>

          <StatusAlert
            type="info"
            title="تنبيه مهم"
            message="يمكنك إرسال استفسارك عبر النموذج أو التواصل مباشرة عبر البريد الرسمي والهاتف الموضحين أعلاه لمتابعة طلبات الالتحاق."
          />
        </aside>
      </div>
    </div>
  );
}
