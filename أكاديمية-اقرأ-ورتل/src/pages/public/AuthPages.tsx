import React, { useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { validateEmail } from '../../domain/academyLogic';
import { StatusAlert } from '../../components/StateFeedback';

function EmailVerificationCard() {
  const { state, resendVerificationEmail, refreshVerificationStatus, logout, navigate } =
    useAcademy();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const handleResend = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await resendVerificationEmail();
    setBusy(false);
    if (res.ok) {
      setFeedback({ type: 'success', msg: 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني.' });
    } else {
      setFeedback({ type: 'error', msg: res.error || 'تعذر إرسال رابط التفعيل.' });
    }
  };

  const handleRefresh = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await refreshVerificationStatus();
    setBusy(false);
    if (res.ok) {
      navigate(state.auth.role === 'teacher' ? 'teacher-apply' : 'student-apply');
    } else {
      setFeedback({ type: 'error', msg: res.error || 'لم يتم التحقق بعد.' });
    }
  };

  return (
    <div className="bg-white border border-[#B68D40] rounded-2xl p-7 sm:p-8 space-y-5">
      <div className="flex items-start gap-3">
        <MailCheck className="w-6 h-6 text-[#936E2A] shrink-0 mt-1" />
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            تأكيد البريد الإلكتروني مطلوب
          </h2>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            تم تسجيل الدخول بالحساب (<span dir="ltr">{state.auth.email}</span>). لحماية بيانات
            الطلاب والمعلمين، يُشترط تفعيل البريد الإلكتروني عبر الرابط المرسل إلى صندوق الوارد قبل
            تقديم الطلبات أو دخول الفصول.
          </p>
        </div>
      </div>

      {feedback && (
        <StatusAlert
          type={feedback.type}
          title={feedback.type === 'success' ? 'تم الإرسال' : 'تنبيه'}
          message={feedback.msg}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] disabled:opacity-60 cursor-pointer"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>تم التفعيل، متابعة الآن</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={handleResend}
          className="px-4 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] disabled:opacity-60 cursor-pointer"
        >
          إعادة إرسال رابط التفعيل
        </button>

        <button
          type="button"
          onClick={() => void logout()}
          className="px-4 py-2.5 text-xs text-[#9B2C2C] hover:underline cursor-pointer"
        >
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { state, signInWithEmail, signInWithGoogle, navigate } = useAcademy();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email) || password.length < 6) {
      setError('يرجى إدخال بريد إلكتروني صحيح وكلمة مرور لا تقل عن 6 أحرف.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await signInWithEmail(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر تسجيل الدخول.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    const res = await signInWithGoogle('student');
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر تسجيل الدخول بحساب Google.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-[#936E2A]">بوابات الأكاديمية</p>
        <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">تسجيل الدخول</h1>
        <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
          سجّل دخولك بحسابك المعتمد للوصول إلى بوابة الطالب أو المعلم أو لوحة الإدارة حسب صلاحيات
          الحساب.
        </p>
      </div>

      {state.auth.uid && !state.auth.emailVerified && <EmailVerificationCard />}

      {state.auth.uid && state.auth.emailVerified && (
        <StatusAlert
          type="success"
          title={`أنت مسجل الدخول حاليًا باسم: ${state.auth.name}`}
          message="يمكنك الانتقال مباشرة إلى بوابتك المعتمدة."
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            الدخول بالبريد الإلكتروني وكلمة المرور
          </h2>
          {error && <StatusAlert type="error" title="تعذر تسجيل الدخول" message={error} />}

          <form onSubmit={handleFormLogin} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#16231F] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="login-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#16231F] mb-1.5"
              >
                كلمة المرور
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>دخول إلى الحساب</span>
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E5DEC9]" />
            <span className="shrink mx-3 text-xs text-[#4A5954]">أو</span>
            <div className="flex-grow border-t border-[#E5DEC9]" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors disabled:opacity-60 cursor-pointer"
          >
            المتابعة بحساب Google
          </button>

          <div className="pt-4 border-t border-[#E5DEC9] flex items-center justify-between text-xs text-[#4A5954]">
            <span>ليس لديك حساب بعد؟</span>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="text-[#0E3B2E] font-semibold underline underline-offset-4 cursor-pointer"
            >
              إنشاء حساب طالب أو معلم
            </button>
          </div>
        </div>

        {/* Role Security Overview */}
        <div className="lg:col-span-6 bg-[#F2ECE0]/80 border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
              صلاحيات البوابات والأمان
            </h2>
            <p className="text-xs text-[#4A5954] leading-relaxed">
              تعمل المنصة بمصادقة فعلية وقواعد حماية صارمة تضمن خصوصية كل مستخدم:
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-white border border-[#E5DEC9] rounded-xl flex items-start gap-3.5">
              <User className="w-5 h-5 text-[#0E3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-[#0E3B2E]">بوابة الطالب</p>
                <p className="text-xs text-[#4A5954] mt-0.5 leading-relaxed">
                  يقرأ الطالب بياناته وطلباته وحصصه فقط، ولا يُفتح له الفصل المباشر إلا بعد موافقة
                  الإدارة وتعيين المعلم.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E5DEC9] rounded-xl flex items-start gap-3.5">
              <GraduationCap className="w-5 h-5 text-[#936E2A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-[#0E3B2E]">بوابة المعلم</p>
                <p className="text-xs text-[#4A5954] mt-0.5 leading-relaxed">
                  يطلع المعلم المعتمد على الطلاب المسندين إليه فقط، ويسجل الحضور وملاحظات التلاوة
                  ولا يملك صلاحية تعديل أسعار الدورات.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E5DEC9] rounded-xl flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#0E3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-[#0E3B2E]">إدارة الأكاديمية</p>
                <p className="text-xs text-[#4A5954] mt-0.5 leading-relaxed">
                  صلاحيات الإدارة محصورة في حساب مالك المشروع ومن يمنحهم الصلاحية من قاعدة البيانات،
                  ولا يمكن إنشاء حساب مدير من التسجيل العام.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { state, registerWithEmail, signInWithGoogle, navigate } = useAcademy();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registeredPendingVerify, setRegisteredPendingVerify] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3 || !validateEmail(email) || password.length < 6) {
      setError('يرجى إدخال الاسم الثلاثي، وبريد إلكتروني صحيح، وكلمة مرور من 6 أحرف على الأقل.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await registerWithEmail({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر إنشاء الحساب.');
      return;
    }
    setRegisteredPendingVerify(true);
  };

  const handleGoogleRegister = async () => {
    setError('');
    setSubmitting(true);
    const res = await signInWithGoogle(role);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر التسجيل بحساب Google.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-[#936E2A]">الخطوة الأولى</p>
        <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">إنشاء حساب جديد</h1>
        <p className="text-sm text-[#4A5954] leading-relaxed">
          أنشئ حساب طالب أو معلم بالبريد الإلكتروني وكلمة المرور، ثم قدّم طلبك لتراجعه الإدارة.
        </p>
      </div>

      {(registeredPendingVerify || (state.auth.uid && !state.auth.emailVerified)) ? (
        <EmailVerificationCard />
      ) : state.auth.uid && state.auth.emailVerified ? (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#0E3B2E]">
            <CheckCircle2 className="w-6 h-6" />
            <h2 className="font-editorial text-2xl font-bold">تم تفعيل حسابك بنجاح</h2>
          </div>
          <p className="text-sm text-[#4A5954]">
            يمكنك الآن التوجه لاختيار الدورة وتقديم طلب الالتحاق أو التقديم كمعلم.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('student-apply')}
              className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
            >
              تقديم طلب التحاق طالب
            </button>
            <button
              type="button"
              onClick={() => navigate('teacher-apply')}
              className="px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg cursor-pointer"
            >
              تقديم طلب معلم
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-9 space-y-6">
          {error && <StatusAlert type="error" title="يرجى مراجعة الحقول" message={error} />}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <span className="block text-sm font-medium text-[#16231F] mb-2">نوع الحساب</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    role === 'student'
                      ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                      : 'bg-[#FAF7F0] text-[#16231F] border-[#E5DEC9]'
                  }`}
                >
                  حساب طالب
                </button>
                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    role === 'teacher'
                      ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                      : 'bg-[#FAF7F0] text-[#16231F] border-[#E5DEC9]'
                  }`}
                >
                  حساب معلم
                </button>
              </div>
              <p className="text-xs text-[#4A5954] mt-2">
                ملاحظة أمنية: حسابات الإدارة لا تُنشأ من التسجيل العام وتُعتمد من مالك النظام فقط.
              </p>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#16231F] mb-1.5">
                الاسم الكامل
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم الثلاثي"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#16231F] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="reg-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-[#16231F] mb-1.5"
              >
                كلمة المرور
              </label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 أحرف على الأقل"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>إنشاء الحساب وإرسال رابط التفعيل</span>
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E5DEC9]" />
            <span className="shrink mx-3 text-xs text-[#4A5954]">أو</span>
            <div className="flex-grow border-t border-[#E5DEC9]" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleRegister}
            className="w-full py-2.5 px-5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors disabled:opacity-60 cursor-pointer"
          >
            التسجيل المباشر بحساب Google كـ {role === 'student' ? 'طالب' : 'معلم'}
          </button>

          <div className="pt-4 border-t border-[#E5DEC9] flex items-center justify-between text-xs text-[#4A5954]">
            <span>لديك حساب بالفعل؟</span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-[#0E3B2E] font-semibold underline underline-offset-4 cursor-pointer"
            >
              الانتقال لتسجيل الدخول
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
