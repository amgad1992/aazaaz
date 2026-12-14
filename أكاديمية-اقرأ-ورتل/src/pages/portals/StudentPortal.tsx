import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  LogOut,
  Video,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  buildInternalClassroomLink,
  canStudentEnterClassroom,
  computeRemainingSessions,
  getAttendanceStatusLabel,
  getClassTypeLabel,
  getEnrollmentStatusLabel,
  getSessionStatusLabel,
  getStudentJourneyStepIndex,
  isMonthlySubscriptionExpired,
  STUDENT_JOURNEY_STEPS,
} from '../../domain/academyLogic';
import { formatCairoArabicDate } from '../../domain/cairoTime';
import { ClassSession } from '../../types/academy';
import { ClassroomPreviewModal } from '../../components/ClassroomPreviewModal';
import { EmptyState, StatusAlert } from '../../components/StateFeedback';

export function StudentPortal() {
  const {
    state,
    navigate,
    logout,
    toggleSessionPrep,
    setSessionStatus,
    refreshVerificationStatus,
  } = useAcademy();
  const [activeRoomSession, setActiveRoomSession] = useState<ClassSession | null>(null);
  const [actionError, setActionError] = useState('');
  const [copiedRoomCode, setCopiedRoomCode] = useState('');
  const [prepChecks, setPrepChecks] = useState({
    mushaf: true,
    quietPlace: false,
    micCheck: false,
  });

  if (!state.auth.uid) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="يلزم تسجيل الدخول للوصول إلى بوابة الطالب"
          description="سجّل دخولك أو أنشئ حساب طالب لمتابعة طلب الالتحاق والحصص المباشرة وتقارير التلاوة."
          actionLabel="الانتقال لتسجيل الدخول"
          onAction={() => navigate('login')}
        />
      </div>
    );
  }

  if (!state.auth.emailVerified) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
        <StatusAlert
          type="info"
          title="تأكيد البريد الإلكتروني مطلوب"
          message={`يرجى فتح رابط التفعيل المرسل إلى ${state.auth.email} ثم تحديث الحالة للدخول إلى بوابة الطالب.`}
        />
        <button
          type="button"
          onClick={() => void refreshVerificationStatus()}
          className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
        >
          تحديث حالة التفعيل
        </button>
      </div>
    );
  }

  const currentStudent = state.students.find((s) => s.uid === state.auth.uid);
  const myRequests = state.enrollmentRequests.filter((r) => r.studentUid === state.auth.uid);
  const latestRequest = myRequests[0];

  const assignedTeacher = currentStudent?.teacherId
    ? state.teachers.find((t) => t.uid === currentStudent.teacherId || t.id === currentStudent.teacherId)
    : undefined;

  const assignedCourse = currentStudent?.courseId
    ? state.courses.find((c) => c.id === currentStudent.courseId)
    : latestRequest
    ? state.courses.find((c) => c.id === latestRequest.courseId)
    : undefined;

  const studentSessions = currentStudent
    ? state.sessions.filter(
        (s) => s.studentId === currentStudent.uid || s.studentUids.includes(currentStudent.uid)
      )
    : [];

  const upcomingSessions = studentSessions.filter(
    (s) => s.status === 'scheduled' || s.status === 'live'
  );
  const nextSession = upcomingSessions[0] || studentSessions[0];

  const studentNotes = currentStudent
    ? state.recitationNotes.filter((n) => n.studentId === currentStudent.uid)
    : [];

  const studentAttendance = currentStudent
    ? state.attendance.filter((a) => a.studentId === currentStudent.uid)
    : [];

  const activeAnnouncements = state.announcements.filter(
    (a) => a.active && (a.audience === 'الجميع' || a.audience === 'الطلاب')
  );

  const journeyIndex = getStudentJourneyStepIndex({
    hasAccount: Boolean(state.auth.uid),
    request: latestRequest,
    student: currentStudent,
    sessions: state.sessions,
    notesCount: studentNotes.length,
  });

  const classroomUnlocked = canStudentEnterClassroom({
    enrollment: latestRequest,
    student: currentStudent,
    session: nextSession,
  });

  const remainingSessions =
    currentStudent && assignedCourse ? computeRemainingSessions(currentStudent, assignedCourse) : null;
  const monthlyExpired =
    currentStudent && assignedCourse
      ? isMonthlySubscriptionExpired(currentStudent, assignedCourse)
      : false;

  const handleEnterClass = async (session: ClassSession) => {
    if (!canStudentEnterClassroom({ enrollment: latestRequest, student: currentStudent, session })) {
      return;
    }
    setActionError('');
    if (session.status === 'scheduled') {
      const res = await setSessionStatus(session.id, 'live');
      if (!res.ok) {
        setActionError(res.error || 'تعذر فتح الحصة المباشرة.');
        return;
      }
    }
    setActiveRoomSession(session);
  };

  const handleCopyRoomLink = async (roomCode: string) => {
    const link = `${window.location.origin}${window.location.pathname}${buildInternalClassroomLink(
      roomCode
    )}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedRoomCode(roomCode);
      setTimeout(() => setCopiedRoomCode(''), 2500);
    } catch {
      setCopiedRoomCode('');
    }
  };

  const handleTogglePrep = async (lessonId: string) => {
    setActionError('');
    const res = await toggleSessionPrep(lessonId);
    if (!res.ok) {
      setActionError(res.error || 'تعذر تحديث قائمة الاستعداد.');
    }
  };

  const isEnrolledAndApproved =
    Boolean(currentStudent) &&
    Boolean(currentStudent?.teacherId) &&
    (currentStudent?.status === 'approved' ||
      currentStudent?.status === 'active' ||
      currentStudent?.status === 'completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Portal Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium text-[#936E2A] mb-1">بوابة الطالب المستقلة</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0E3B2E]">
            مرحبًا، {currentStudent?.name || state.auth.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('quran')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>فتح المصحف للتدريب</span>
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2ECE0] text-[#16231F] text-sm font-medium rounded-lg hover:bg-[#E5DEC9] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {actionError && <StatusAlert type="error" title="تنبيه" message={actionError} />}

      {/* 9-Step Student Journey Stepper */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#0E3B2E]">مسار رحلة الطالب</h2>
          <span className="text-xs text-[#4A5954] tabular-nums">
            المرحلة {journeyIndex + 1} من {STUDENT_JOURNEY_STEPS.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
          {STUDENT_JOURNEY_STEPS.map((step, idx) => {
            const done = idx < journeyIndex;
            const current = idx === journeyIndex;
            return (
              <div
                key={step}
                className={`p-3 rounded-xl border text-center space-y-1 transition-colors ${
                  current
                    ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                    : done
                    ? 'bg-[#E8F3EE] text-[#0E3B2E] border-[#0E3B2E]/25'
                    : 'bg-[#FAF7F0] text-[#4A5954] border-[#E5DEC9]'
                }`}
              >
                <span className="block text-[11px] font-semibold tabular-nums">{idx + 1}</span>
                <span className="block text-xs font-medium leading-snug">{step}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Announcements */}
      {activeAnnouncements.length > 0 && (
        <div className="space-y-3">
          {activeAnnouncements.map((ann) => (
            <StatusAlert key={ann.id} type="info" title={ann.title} message={ann.body} />
          ))}
        </div>
      )}

      {/* Case 1: No Request Yet */}
      {!isEnrolledAndApproved && !latestRequest && (
        <EmptyState
          title="لم تقدّم طلب التحاق بعد"
          description="اختر الدورة المناسبة لك وقدّم طلب الالتحاق ليتم مراجعته وتعيين المعلم والجدول من قِبل الإدارة."
          actionLabel="اختيار الدورة وتقديم الطلب"
          onAction={() => navigate('student-apply')}
        />
      )}

      {/* Case 2: Pending Review */}
      {!isEnrolledAndApproved && latestRequest && latestRequest.status === 'pending' && (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
          <StatusAlert
            type="info"
            title="طلب الالتحاق قيد المراجعة الإدارية"
            message={`تم استلام طلبك لدورة «${assignedCourse?.title || latestRequest.courseTitle}» بتاريخ ${latestRequest.createdAt}. لا يُتاح دخول الفصل إلا بعد موافقة الإدارة وتعيين المعلم.`}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
            <div className="p-4 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
              <p className="text-xs text-[#4A5954] mb-1">الدورة المختارة</p>
              <p className="font-semibold text-[#0E3B2E]">
                {assignedCourse?.title || latestRequest.courseTitle}
              </p>
            </div>
            <div className="p-4 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
              <p className="text-xs text-[#4A5954] mb-1">الفترة المفضلة</p>
              <p className="font-semibold text-[#16231F]">{latestRequest.preferredTime}</p>
            </div>
            <div className="p-4 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
              <p className="text-xs text-[#4A5954] mb-1">حالة الطلب</p>
              <p className="font-semibold text-[#936E2A]">
                {getEnrollmentStatusLabel(latestRequest.status)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#4A5954] pt-2">
            <Lock className="w-4 h-4 text-[#936E2A]" />
            <span>دخول الفصل المباشر مقفل تلقائيًا لحين اعتماد الإدارة وتعيين المعلم.</span>
          </div>
        </div>
      )}

      {/* Case 3: Rejected Request */}
      {!isEnrolledAndApproved && latestRequest && latestRequest.status === 'rejected' && (
        <div className="space-y-4">
          <StatusAlert
            type="error"
            title="تعذّر قبول الطلب الحالي"
            message={latestRequest.reviewedNote || 'يرجى التواصل مع الإدارة أو التقديم في موعد آخر.'}
          />
          <button
            type="button"
            onClick={() => navigate('student-apply')}
            className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
          >
            تقديم طلب جديد
          </button>
        </div>
      )}

      {/* Case 4: Approved / Active Student Workspace */}
      {isEnrolledAndApproved && currentStudent && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* Monthly expiry banner if applicable */}
            {assignedCourse?.billingType === 'monthly' && monthlyExpired && (
              <StatusAlert
                type="error"
                title="انتهت فترة الاشتراك الشهري"
                message={`انتهت صلاحية اشتراكك في «${assignedCourse.title}» بتاريخ ${formatCairoArabicDate(
                  currentStudent.subscriptionEndDate
                )}. يرجى التواصل مع إدارة الأكاديمية للتجديد اليدوي.`}
              />
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
                <p className="text-xs text-[#4A5954] mb-1">الدورة الحالية</p>
                <p className="font-editorial text-xl font-bold text-[#0E3B2E]">
                  {assignedCourse?.title || latestRequest?.courseTitle || 'دورة قرآنية'}
                </p>
                <p className="text-[11px] text-[#936E2A] mt-1">
                  الحالة: {getEnrollmentStatusLabel(currentStudent.status)}
                </p>
              </div>

              <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
                <p className="text-xs text-[#4A5954] mb-1">المعلم المسؤول</p>
                <p className="font-semibold text-sm text-[#16231F] mt-1">
                  {assignedTeacher?.name || latestRequest?.assignedTeacherName || 'تم التعيين'}
                </p>
                {assignedTeacher?.ijazah && (
                  <p className="text-[11px] text-[#4A5954] mt-1 truncate">
                    {assignedTeacher.ijazah}
                  </p>
                )}
              </div>

              <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
                {assignedCourse?.billingType === 'monthly' ? (
                  <>
                    <p className="text-xs text-[#4A5954] mb-1">الاشتراك الشهري</p>
                    <p className="font-editorial text-xl font-bold text-[#0E3B2E] tabular-nums">
                      {currentStudent.completedSessions} حصة مكتملة
                    </p>
                    <p
                      className={`text-[11px] mt-1 tabular-nums flex items-center gap-1 ${
                        monthlyExpired ? 'text-[#9B2C2C] font-semibold' : 'text-[#4A5954]'
                      }`}
                    >
                      {monthlyExpired && <AlertTriangle className="w-3 h-3" />}
                      <span>
                        {currentStudent.subscriptionEndDate
                          ? `ساري حتى ${formatCairoArabicDate(currentStudent.subscriptionEndDate)}`
                          : 'بانتظار تحديد الفترة'}
                      </span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-[#4A5954] mb-1">الحصص المكتملة والمتبقية</p>
                    <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
                      {currentStudent.completedSessions} / {currentStudent.totalPlannedSessions}
                    </p>
                    <p className="text-[11px] text-[#936E2A] font-semibold mt-1 tabular-nums">
                      المتبقي: {remainingSessions} حصة
                    </p>
                  </>
                )}
              </div>
            </div>

            {nextSession ? (
              <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DEC9]">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#936E2A]">
                      الحصة القادمة · {getClassTypeLabel(nextSession.classType)} ·{' '}
                      {getSessionStatusLabel(nextSession.status)}
                    </p>
                    <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                      {nextSession.title}
                    </h2>
                    <p className="text-xs text-[#4A5954] tabular-nums">
                      {formatCairoArabicDate(nextSession.sessionDate)} · الساعة {nextSession.startTime}{' '}
                      بتوقيت القاهرة ({nextSession.durationMinutes} دقيقة) · غرفة {nextSession.roomCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyRoomLink(nextSession.roomCode)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      {copiedRoomCode === nextSession.roomCode ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>
                        {copiedRoomCode === nextSession.roomCode ? 'تم النسخ' : 'نسخ رابط القاعة'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!classroomUnlocked}
                      onClick={() => void handleEnterClass(nextSession)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                      <span>دخول القاعة المباشرة</span>
                    </button>
                  </div>
                </div>

                {/* Upcoming sessions list if multiple */}
                {upcomingSessions.length > 1 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#0E3B2E]">
                      الحصص القادمة المجدولة ({upcomingSessions.length}):
                    </p>
                    <div className="space-y-2">
                      {upcomingSessions.map((sess) => (
                        <div
                          key={sess.id}
                          className="p-3 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#0E3B2E]">{sess.title}</span>
                            <span className="text-[#4A5954] mr-2 tabular-nums">
                              {sess.sessionDate} · {sess.startTime} (القاهرة)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate('classroom', { roomCode: sess.roomCode })}
                            className="text-[#0E3B2E] font-medium underline cursor-pointer"
                          >
                            فتح القاعة
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pre-Class Checklist */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#16231F]">
                    الاستعداد للحصة قبل الدخول:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="flex items-center gap-2.5 p-3 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prepChecks.mushaf}
                        onChange={(e) =>
                          setPrepChecks((p) => ({ ...p, mushaf: e.target.checked }))
                        }
                        className="accent-[#0E3B2E]"
                      />
                      <span>تجهيز المصحف والورد</span>
                    </label>
                    <label className="flex items-center gap-2.5 p-3 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prepChecks.quietPlace}
                        onChange={(e) =>
                          setPrepChecks((p) => ({ ...p, quietPlace: e.target.checked }))
                        }
                        className="accent-[#0E3B2E]"
                      />
                      <span>مكان هادئ ومناسب</span>
                    </label>
                    <label className="flex items-center gap-2.5 p-3 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prepChecks.micCheck}
                        onChange={(e) =>
                          setPrepChecks((p) => ({ ...p, micCheck: e.target.checked }))
                        }
                        className="accent-[#0E3B2E]"
                      />
                      <span>تجربة الميكروفون</span>
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => void handleTogglePrep(nextSession.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        nextSession.prepChecklistDone
                          ? 'bg-[#E8F3EE] text-[#0E3B2E] border-[#0E3B2E]/30'
                          : 'bg-white text-[#4A5954] border-[#E5DEC9] hover:border-[#0E3B2E]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {nextSession.prepChecklistDone
                          ? 'تم تأكيد الجاهزية للحصة'
                          : 'تأكيد الجاهزية للحصة القادمة'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="لا توجد حصص مجدولة حاليًا"
                description="ستظهر مواعيد حصصك هنا فور إضافتها من الإدارة."
              />
            )}

            {/* Recitation Notes & Feedback */}
            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                ملاحظات التلاوة والتقدم
              </h2>
              {studentNotes.length === 0 ? (
                <EmptyState
                  title="لا توجد ملاحظات تلاوة مسجلة بعد"
                  description="بعد إتمام حصتك الأولى سيقوم المعلم بتوثيق مستوى التلاوة والملاحظات هنا."
                />
              ) : (
                <div className="divide-y divide-[#E5DEC9]">
                  {studentNotes.map((note) => (
                    <div key={note.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0E3B2E]">{note.surahAndAyah}</span>
                        <span className="text-[#4A5954] tabular-nums">
                          التقدير: <strong className="text-[#936E2A]">{note.rating}</strong> ·{' '}
                          {note.dateLabel}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A5954] leading-relaxed">{note.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F2ECE0]/70 border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
              <h2 className="font-editorial text-xl font-bold text-[#0E3B2E]">الجدول الأسبوعي</h2>
              <div className="flex items-start gap-3 text-sm text-[#16231F]">
                <Clock className="w-4 h-4 text-[#936E2A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium">
                    {currentStudent.scheduleLabel || latestRequest?.assignedSchedule || 'سيتم التحديث'}
                  </p>
                  <p className="text-xs text-[#4A5954] mt-1">
                    جميع المواعيد معتمدة بتوقيت القاهرة (Africa/Cairo).
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
              <h2 className="font-editorial text-xl font-bold text-[#0E3B2E]">سجل الحضور والغياب</h2>
              {studentAttendance.length === 0 ? (
                <p className="text-xs text-[#4A5954]">لم يُسجل حضور بعد (يسجله المعلم فقط).</p>
              ) : (
                <ul className="space-y-3 text-xs">
                  {studentAttendance.map((att) => (
                    <li
                      key={att.id}
                      className="py-2 border-b border-[#E5DEC9] last:border-0 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="tabular-nums text-[#4A5954]">{att.dateLabel}</span>
                        <span
                          className={`font-semibold ${
                            att.status === 'present'
                              ? 'text-[#0E3B2E]'
                              : att.status === 'late' || att.status === 'excused'
                              ? 'text-[#936E2A]'
                              : 'text-[#9B2C2C]'
                          }`}
                        >
                          {getAttendanceStatusLabel(att.status)}
                        </span>
                      </div>
                      {att.note && <p className="text-[11px] text-[#4A5954]">{att.note}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}

      {activeRoomSession && (
        <ClassroomPreviewModal
          session={activeRoomSession}
          viewerRole="student"
          onOpenQuran={() => {
            setActiveRoomSession(null);
            navigate('quran');
          }}
          onClose={() => setActiveRoomSession(null)}
        />
      )}
    </div>
  );
}
