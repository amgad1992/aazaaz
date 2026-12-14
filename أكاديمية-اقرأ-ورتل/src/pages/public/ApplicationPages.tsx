import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  getCourseBySlug,
  validateStudentApplication,
  validateTeacherApplication,
} from '../../domain/academyLogic';
import { StatusAlert } from '../../components/StateFeedback';

function AuthRequiredGate({
  roleLabel,
  preferredRole,
}: {
  roleLabel: string;
  preferredRole: 'student' | 'teacher';
}) {
  const { state, navigate, signInWithGoogle, refreshVerificationStatus, resendVerificationEmail } =
    useAcademy();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (state.auth.uid && !state.auth.emailVerified) {
    return (
      <div className="bg-white border border-[#B68D40] rounded-2xl p-8 max-w-2xl space-y-5">
        <StatusAlert
          type="info"
          title="بانتظار تأكيد بريدك الإلكتروني"
          message={`لقد سجلت الدخول بالحساب ${state.auth.email}. يرجى الضغط على رابط التفعيل المرسل إلى بريدك الإلكتروني ثم تحديث الحالة للمتابعة.`}
        />
        {msg && <p className="text-xs text-[#0E3B2E] font-medium">{msg}</p>}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const res = await refreshVerificationStatus();
              setBusy(false);
              if (!res.ok) setMsg(res.error || '');
            }}
            className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
          >
            تحديث حالة التفعيل
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const res = await resendVerificationEmail();
              setBusy(false);
              setMsg(res.ok ? 'تم إرسال رسالة التفعيل مجددًا.' : res.error || '');
            }}
            className="px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg cursor-pointer"
          >
            إعادة إرسال الرابط
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 max-w-2xl space-y-5">
      <div className="flex items-start gap-3">
        <Lock className="w-6 h-6 text-[#936E2A] shrink-0 mt-1" />
        <div className="space-y-1.5">
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            يلزم تسجيل الدخول بحساب {roleLabel} أولًا
          </h2>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            لحفظ طلبك في قاعدة البيانات وربطه بملفك الشخصي بشكل آمن، أنشئ حسابًا جديدًا أو سجّل
            الدخول بحسابك قبل إرسال الطلب.
          </p>
        </div>
      </div>

      {msg && <StatusAlert type="error" title="تنبيه" message={msg} />}

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="button"
          onClick={() => navigate('register')}
          className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
        >
          إنشاء حساب جديد
        </button>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
        >
          تسجيل الدخول
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const res = await signInWithGoogle(preferredRole);
            setBusy(false);
            if (!res.ok) setMsg(res.error || '');
          }}
          className="px-5 py-2.5 bg-white border border-[#E5DEC9] text-[#16231F] text-sm font-medium rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
        >
          {busy ? 'جارٍ الاتصال...' : 'المتابعة بحساب Google'}
        </button>
      </div>
    </div>
  );
}

export function StudentApplyPage() {
  const { state, selectedCourseSlug, submitStudentEnrollment, navigate } = useAcademy();
  const activeCourses = state.courses.filter((c) => c.status === 'active');
  const requestedCourse = getCourseBySlug(state.courses, selectedCourseSlug);
  const initialCourse =
    (requestedCourse?.status === 'active' ? requestedCourse : activeCourses[0]) || state.courses[0];

  const [studentName, setStudentName] = useState(state.auth.uid ? state.auth.name : '');
  const [email, setEmail] = useState(state.auth.uid ? state.auth.email : '');
  const [phone, setPhone] = useState('');
  const [ageGroup, setAgeGroup] = useState('شباب (15 - 24 سنة)');
  const [currentLevel, setCurrentLevel] = useState('يقرأ من المصحف ويحتاج ضبط التجويد');
  const [courseId, setCourseId] = useState(initialCourse.id);
  const [preferredTime, setPreferredTime] = useState('الفترة المسائية (6 إلى 9 مساءً)');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (state.auth.uid) {
      if (!studentName && state.auth.name !== 'زائر') setStudentName(state.auth.name);
      if (!email && state.auth.email) setEmail(state.auth.email);
    }
  }, [state.auth.uid, state.auth.name, state.auth.email]);

  const selectedCourse = state.courses.find((c) => c.id === courseId) || state.courses[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const res = validateStudentApplication({
      studentName,
      email,
      phone,
      courseId,
      preferredTime,
    });
    setErrors(res.errors);
    if (!res.valid) return;

    setSubmitting(true);
    const out = await submitStudentEnrollment({
      studentName: studentName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      ageGroup,
      currentLevel,
      courseId,
      preferredTime,
      notes: notes.trim(),
    });
    setSubmitting(false);
    if (!out.ok) {
      setSubmitError(out.error || 'تعذر إرسال طلب الالتحاق.');
      return;
    }
    setSubmittedId(out.id || 'submitted');
  };

  if (!state.settings.enrollmentOpen) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <StatusAlert
          type="info"
          title="باب التسجيل مغلق مؤقتًا"
          message="اكتملت المقاعد المتاحة حاليًا، يمكنك التواصل مع الإدارة لمعرفة موعد الدفعة القادمة."
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-[#936E2A]">رحلة الطالب · طلب الالتحاق</p>
        <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">تسجيل طالب وتقديم طلب</h1>
        <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
          اختر الدورة المناسبة وأرسل بياناتك، وستتولى إدارة الأكاديمية مراجعة الطلب وتعيين المعلم
          والجدول دون الحاجة إلى أي دفع إلكتروني.
        </p>
      </div>

      {!state.auth.uid || !state.auth.emailVerified ? (
        <AuthRequiredGate roleLabel="طالب" preferredRole="student" />
      ) : submittedId ? (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 space-y-6 max-w-2xl">
          <StatusAlert
            type="success"
            title="تم إرسال طلب الالتحاق بنجاح"
            message={`طلبك لدورة «${selectedCourse.title}» أصبح الآن قيد المراجعة لدى إدارة الأكاديمية. يمكنك متابعة حالته مباشرةً من بوابة الطالب.`}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('student-portal')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors cursor-pointer"
            >
              <span>متابعة الطلب في بوابة الطالب</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="px-5 py-3 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors cursor-pointer"
            >
              استعراض الدورات
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-9 space-y-5"
          >
            {submitError && (
              <StatusAlert type="error" title="تعذر إرسال الطلب" message={submitError} />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="st-name" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  اسم الطالب الكامل
                </label>
                <input
                  id="st-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                />
                {errors.studentName && (
                  <p className="text-xs text-[#9B2C2C] mt-1">{errors.studentName}</p>
                )}
              </div>

              <div>
                <label htmlFor="st-phone" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  رقم الهاتف / واتساب
                </label>
                <input
                  id="st-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right tabular-nums"
                />
                {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="st-email" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  البريد الإلكتروني
                </label>
                <input
                  id="st-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right"
                />
                {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="st-age" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  الفئة العمرية
                </label>
                <select
                  id="st-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                >
                  <option value="أطفال (5 - 8 سنوات)">أطفال (5 - 8 سنوات)</option>
                  <option value="ناشئة (9 - 14 سنة)">ناشئة (9 - 14 سنة)</option>
                  <option value="شباب (15 - 24 سنة)">شباب (15 - 24 سنة)</option>
                  <option value="بالغون (18+)">بالغون (18+)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="st-course" className="block text-sm font-medium text-[#16231F] mb-1.5">
                الدورة المطلوبة
              </label>
              <select
                id="st-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.status === 'inactive'}>
                    {c.title} — {c.priceLabel} ({c.sessionsSummary})
                    {c.status === 'inactive' ? ' [موقوفة مؤقتًا]' : ''}
                  </option>
                ))}
              </select>
              {selectedCourse.status === 'inactive' && (
                <p className="text-xs text-[#9B2C2C] mt-1">
                  هذه الدورة موقوفة مؤقتًا، يرجى اختيار دورة متاحة للتسجيل.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="st-level" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  المستوى الحالي في القراءة
                </label>
                <select
                  id="st-level"
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                >
                  <option value="مبتدئ تمامًا في القراءة">مبتدئ تمامًا في القراءة</option>
                  <option value="يقرأ بتهجئة بسيطة">يقرأ بتهجئة بسيطة</option>
                  <option value="يقرأ من المصحف ويحتاج ضبط التجويد">
                    يقرأ من المصحف ويحتاج ضبط التجويد
                  </option>
                  <option value="يرغب في دراسة متن تحفة الأطفال">
                    يرغب في دراسة متن تحفة الأطفال
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="st-time" className="block text-sm font-medium text-[#16231F] mb-1.5">
                  الأوقات المفضلة للحصص
                </label>
                <select
                  id="st-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                >
                  <option value="الفترة الصباحية (9 إلى 12 ظهرًا)">
                    الفترة الصباحية (9 إلى 12 ظهرًا)
                  </option>
                  <option value="فترة العصر (3 إلى 6 مساءً)">فترة العصر (3 إلى 6 مساءً)</option>
                  <option value="الفترة المسائية (6 إلى 9 مساءً)">
                    الفترة المسائية (6 إلى 9 مساءً)
                  </option>
                  <option value="بعد التاسعة مساءً">بعد التاسعة مساءً</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="st-notes" className="block text-sm font-medium text-[#16231F] mb-1.5">
                ملاحظات إضافية (اختياري)
              </label>
              <textarea
                id="st-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="الأيام المفضلة أو هدفك من الدورة..."
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || selectedCourse.status === 'inactive'}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'جارٍ إرسال الطلب...' : 'إرسال طلب الالتحاق للمراجعة'}</span>
            </button>
          </form>

          {/* Summary Side Box */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#F2ECE0]/80 border border-[#E5DEC9] rounded-2xl p-7 space-y-4">
              <p className="text-xs font-medium text-[#936E2A]">ملخص الدورة المختارة</p>
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                {selectedCourse.title}
              </h2>
              <p className="text-sm text-[#4A5954] leading-relaxed">{selectedCourse.subtitle}</p>
              <div className="pt-4 border-t border-[#E5DEC9] space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#4A5954]">التكلفة</span>
                  <span className="font-bold text-[#0E3B2E] tabular-nums">
                    {selectedCourse.priceLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#4A5954]">عدد الحصص</span>
                  <span className="font-medium text-[#16231F] tabular-nums">
                    {selectedCourse.sessionsSummary}
                  </span>
                </div>
              </div>
            </div>

            <StatusAlert
              type="info"
              title="بدون دفع إلكتروني"
              message="لا يُطلب منك أي بيانات بنكية عند التقديم. تراجع الإدارة الطلب وتنسق معك بعد الاعتماد."
            />
          </aside>
        </div>
      )}
    </div>
  );
}

export function TeacherApplyPage() {
  const { state, submitTeacherApplication, navigate } = useAcademy();
  const [fullName, setFullName] = useState(state.auth.uid ? state.auth.name : '');
  const [email, setEmail] = useState(state.auth.uid ? state.auth.email : '');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [ijazahDetails, setIjazahDetails] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [preferredTrack, setPreferredTrack] = useState('تصحيح التجويد');
  const [recitationNote, setRecitationNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (state.auth.uid) {
      if (!fullName && state.auth.name !== 'زائر') setFullName(state.auth.name);
      if (!email && state.auth.email) setEmail(state.auth.email);
    }
  }, [state.auth.uid, state.auth.name, state.auth.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const res = validateTeacherApplication({
      fullName,
      email,
      phone,
      qualification,
      ijazahDetails,
      experienceYears,
    });
    setErrors(res.errors);
    if (!res.valid) return;

    setSubmitting(true);
    const out = await submitTeacherApplication({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      qualification: qualification.trim(),
      ijazahDetails: ijazahDetails.trim(),
      experienceYears,
      preferredTrack,
      recitationNote: recitationNote.trim(),
    });
    setSubmitting(false);
    if (!out.ok) {
      setSubmitError(out.error || 'تعذر إرسال طلب الانضمام.');
      return;
    }
    setSubmitted(true);
  };

  if (!state.settings.teacherApplicationsOpen) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <StatusAlert
          type="info"
          title="طلبات المعلمين متوقفة مؤقتًا"
          message="نشكرك على اهتمامك، سيتم فتح باب التقديم للهيئة التعليمية قريبًا."
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-[#936E2A]">رحلة المعلم · التقديم</p>
        <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">
          تقديم طلب انضمام معلم
        </h1>
        <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
          أدخل بياناتك ومؤهلاتك القرآنية والإجازات الحاصل عليها؛ ستراجع الإدارة طلبك وتفعّل
          حسابك بعد القبول.
        </p>
      </div>

      {!state.auth.uid || !state.auth.emailVerified ? (
        <AuthRequiredGate roleLabel="معلم" preferredRole="teacher" />
      ) : submitted ? (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 space-y-6 max-w-2xl">
          <StatusAlert
            type="success"
            title="تم استلام طلب انضمامك بنجاح"
            message="حالة طلبك الآن «قيد المراجعة» لدى إدارة الأكاديمية. يمكنك متابعة التفعيل واستعراض بوابة المعلم الآن."
          />
          <button
            type="button"
            onClick={() => navigate('teacher-portal')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors cursor-pointer"
          >
            <span>الانتقال إلى بوابة المعلم</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-9 space-y-5"
        >
          {submitError && (
            <StatusAlert type="error" title="تعذر إرسال الطلب" message={submitError} />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="t-name" className="block text-sm font-medium text-[#16231F] mb-1.5">
                الاسم الكامل
              </label>
              <input
                id="t-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="الشيخ / الأستاذة..."
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
              {errors.fullName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="t-phone" className="block text-sm font-medium text-[#16231F] mb-1.5">
                رقم الهاتف
              </label>
              <input
                id="t-phone"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01012345678"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right tabular-nums"
              />
              {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="t-email" className="block text-sm font-medium text-[#16231F] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="t-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@example.com"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] text-right"
              />
              {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="t-exp" className="block text-sm font-medium text-[#16231F] mb-1.5">
                سنوات الخبرة في التعليم عن بُعد
              </label>
              <input
                id="t-exp"
                type="number"
                min={0}
                max={70}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E] tabular-nums"
              />
              {errors.experienceYears && (
                <p className="text-xs text-[#9B2C2C] mt-1">{errors.experienceYears}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="t-qual" className="block text-sm font-medium text-[#16231F] mb-1.5">
                المؤهل العلمي
              </label>
              <input
                id="t-qual"
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="مثال: ليسانس أصول الدين / دار العلوم"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
              {errors.qualification && (
                <p className="text-xs text-[#9B2C2C] mt-1">{errors.qualification}</p>
              )}
            </div>

            <div>
              <label htmlFor="t-track" className="block text-sm font-medium text-[#16231F] mb-1.5">
                المسار المفضل للتدريس
              </label>
              <select
                id="t-track"
                value={preferredTrack}
                onChange={(e) => setPreferredTrack(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              >
                <option value="نور البيان">نور البيان</option>
                <option value="تحفة الأطفال">تحفة الأطفال</option>
                <option value="تصحيح التجويد">تصحيح التجويد</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="t-ijazah" className="block text-sm font-medium text-[#16231F] mb-1.5">
              الإجازات القرآنية والأسانيد
            </label>
            <input
              id="t-ijazah"
              type="text"
              value={ijazahDetails}
              onChange={(e) => setIjazahDetails(e.target.value)}
              placeholder="مثال: إجازة برواية حفص عن عاصم + إجازة تحفة الأطفال"
              className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
            />
            {errors.ijazahDetails && (
              <p className="text-xs text-[#9B2C2C] mt-1">{errors.ijazahDetails}</p>
            )}
          </div>

          <div>
            <label htmlFor="t-note" className="block text-sm font-medium text-[#16231F] mb-1.5">
              نبذة عن المنهجية والأوقات المتاحة
            </label>
            <textarea
              id="t-note"
              rows={3}
              value={recitationNote}
              onChange={(e) => setRecitationNote(e.target.value)}
              placeholder="أيام التفرغ والملاحظات..."
              className="w-full px-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'جارٍ التقديم...' : 'إرسال طلب الانضمام للمراجعة'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
