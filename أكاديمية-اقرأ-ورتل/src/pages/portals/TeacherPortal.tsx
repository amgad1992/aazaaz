import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  LogOut,
  Users,
  Video,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  buildInternalClassroomLink,
  computeRemainingSessions,
  getAttendanceStatusLabel,
  getClassTypeLabel,
  getSessionStatusLabel,
  getTeacherJourneyStepIndex,
  isMonthlySubscriptionExpired,
  isSessionForTeacherToday,
  TEACHER_JOURNEY_STEPS,
} from '../../domain/academyLogic';
import { getCairoDateISO } from '../../domain/cairoTime';
import { AttendanceStatus, ClassSession, RecitationNote } from '../../types/academy';
import { ClassroomPreviewModal } from '../../components/ClassroomPreviewModal';
import { EmptyState, StatusAlert } from '../../components/StateFeedback';

export function TeacherPortal() {
  const {
    state,
    logout,
    navigate,
    teacherLogSessionOutcome,
    setSessionStatus,
    refreshVerificationStatus,
  } = useAcademy();
  const [activeRoomSession, setActiveRoomSession] = useState<ClassSession | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  const currentTeacher = state.teachers.find((t) => t.uid === state.auth.uid);

  const myStudents = currentTeacher
    ? state.students.filter((s) => s.teacherId === currentTeacher.uid)
    : [];

  const mySessions = currentTeacher
    ? state.sessions.filter((s) => s.teacherId === currentTeacher.uid)
    : [];

  const todayCairo = getCairoDateISO();
  const todaySessions = mySessions.filter(
    (s) => s.status !== 'cancelled' && isSessionForTeacherToday(s, todayCairo)
  );
  const upcomingSessions = mySessions.filter(
    (s) => s.status === 'scheduled' || s.status === 'live'
  );
  const pastSessions = mySessions.filter(
    (s) => s.status === 'completed' || s.status === 'cancelled'
  );

  const myNotes = currentTeacher
    ? state.recitationNotes.filter((n) => n.teacherId === currentTeacher.uid)
    : [];

  const [selectedSessionId, setSelectedSessionId] = useState<string>(mySessions[0]?.id || '');
  const [targetStudentUid, setTargetStudentUid] = useState<string>('');
  const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>('present');
  const [attendanceNote, setAttendanceNote] = useState('');
  const [surahAndAyah, setSurahAndAyah] = useState('سورة الفاتحة والبقرة (1 - 15)');
  const [rating, setRating] = useState<RecitationNote['rating']>('ممتاز');
  const [noteText, setNoteText] = useState('');
  const [markLessonCompleted, setMarkLessonCompleted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [formError, setFormError] = useState('');

  const activeSessionToLog =
    mySessions.find((s) => s.id === selectedSessionId) || upcomingSessions[0] || mySessions[0];

  useEffect(() => {
    if (activeSessionToLog) {
      const candidates =
        activeSessionToLog.studentUids.length > 0
          ? activeSessionToLog.studentUids
          : [activeSessionToLog.studentId];
      if (!candidates.includes(targetStudentUid)) {
        const firstUncredited =
          candidates.find((id) => !activeSessionToLog.creditedStudentUids.includes(id)) ||
          candidates[0] ||
          '';
        setTargetStudentUid(firstUncredited);
      }
      setMarkLessonCompleted(activeSessionToLog.classType !== 'group');
    }
  }, [activeSessionToLog, targetStudentUid]);

  if (!state.auth.uid) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="يلزم تسجيل الدخول للوصول إلى بوابة المعلم"
          description="سجّل دخولك بحساب المعلم المعتمد للاطلاع على طلابك وجدول الحصص وتسجيل الحضور وملاحظات التلاوة."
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
          message={`يرجى تأكيد البريد الإلكتروني (${state.auth.email}) أولًا لمتابعة ملفك في بوابة المعلم.`}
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

  const journeyIndex = getTeacherJourneyStepIndex({
    teacher: currentTeacher,
    sessionsCount: mySessions.length,
    notesCount: myNotes.length,
  });

  const handleCopyRoomLink = async (roomCode: string) => {
    const link = `${window.location.origin}${window.location.pathname}${buildInternalClassroomLink(
      roomCode
    )}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedCode(roomCode);
      setTimeout(() => setCopiedCode(''), 2500);
    } catch {
      setCopiedCode('');
    }
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSessionToLog) return;
    setFormError('');
    setSubmitting(true);
    const res = await teacherLogSessionOutcome({
      sessionId: activeSessionToLog.id,
      targetStudentUid: targetStudentUid || activeSessionToLog.studentId,
      attendanceStatus,
      attendanceNote,
      surahAndAyah,
      rating,
      note: noteText,
      markLessonCompleted,
    });
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'تعذر حفظ التقرير.');
      return;
    }
    setNoteText('');
    setAttendanceNote('');
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 4000);
  };

  const renderSessionRow = (sess: ClassSession) => (
    <div
      key={sess.id}
      className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#936E2A] font-medium">
          <span>{sess.courseTitle}</span>
          <span aria-hidden="true">·</span>
          <span>{getClassTypeLabel(sess.classType)}</span>
          <span aria-hidden="true">·</span>
          <span>{getSessionStatusLabel(sess.status)}</span>
        </div>
        <p className="font-semibold text-sm text-[#0E3B2E]">
          {sess.title} — {sess.studentNames.join('، ')}
        </p>
        <p className="text-xs text-[#4A5954] tabular-nums">
          {sess.sessionDate} · {sess.startTime} (القاهرة) · {sess.durationMinutes} دقيقة · غرفة{' '}
          {sess.roomCode}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => void handleCopyRoomLink(sess.roomCode)}
          className="inline-flex items-center gap-1 px-3 py-2 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-xs rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
        >
          {copiedCode === sess.roomCode ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{copiedCode === sess.roomCode ? 'تم النسخ' : 'الرابط'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (sess.status === 'scheduled') {
              void setSessionStatus(sess.id, 'live');
            }
            setActiveRoomSession(sess);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Video className="w-4 h-4" />
          <span>بدء القاعة</span>
        </button>
      </div>
    </div>
  );

  const sessionParticipants = activeSessionToLog
    ? activeSessionToLog.studentUids.map((uid, i) => ({
        uid,
        name: activeSessionToLog.studentNames[i] || activeSessionToLog.studentName,
        alreadyCredited: activeSessionToLog.creditedStudentUids.includes(uid),
      }))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium text-[#936E2A] mb-1">بوابة المعلم المستقلة</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0E3B2E]">
            أهلًا، {currentTeacher?.name || state.auth.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2ECE0] text-[#16231F] text-sm font-medium rounded-lg hover:bg-[#E5DEC9] self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      {/* 9-Step Teacher Journey Stepper */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#0E3B2E]">مسار رحلة المعلم</h2>
          <span className="text-xs text-[#4A5954] tabular-nums">
            المرحلة {journeyIndex + 1} من {TEACHER_JOURNEY_STEPS.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
          {TEACHER_JOURNEY_STEPS.map((step, idx) => {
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

      {!currentTeacher && (
        <EmptyState
          title="لم تقدّم طلب انضمام معلم بعد"
          description="قدّم طلب انضمامك كمعلم مع إدخال المؤهلات والإجازات لتتم مراجعته من الإدارة وتفعيل حسابك."
          actionLabel="تقديم طلب انضمام معلم"
          onAction={() => navigate('teacher-apply')}
        />
      )}

      {currentTeacher && currentTeacher.status === 'pending' && (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-4">
          <StatusAlert
            type="info"
            title="طلب الانضمام قيد المراجعة الإدارية"
            message={`تم استلام ملفك في مسار «${currentTeacher.preferredTrack}». ستقوم الإدارة بمراجعة الإجازات والمؤهلات وتفعيل حسابك لتظهر لك قائمة الطلاب والجدول.`}
          />
        </div>
      )}

      {currentTeacher && (currentTeacher.status === 'rejected' || currentTeacher.status === 'suspended') && (
        <StatusAlert
          type="error"
          title={currentTeacher.status === 'rejected' ? 'لم يُعتمد الطلب حاليًا' : 'الحساب موقوف مؤقتًا'}
          message="يرجى التواصل مع إدارة الأكاديمية لمراجعة حالة الحساب."
        />
      )}

      {/* Active Teacher Workspace */}
      {currentTeacher && currentTeacher.status === 'active' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            {/* Today's Cairo Schedule */}
            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  جدول اليوم (بتوقيت القاهرة)
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#936E2A] tabular-nums">
                  <Calendar className="w-4 h-4" />
                  <span>{todayCairo}</span>
                </span>
              </div>
              {todaySessions.length === 0 ? (
                <p className="text-sm text-[#4A5954]">
                  لا توجد حصص مجدولة بتاريخ اليوم ({todayCairo}).
                </p>
              ) : (
                <div className="space-y-3">{todaySessions.map(renderSessionRow)}</div>
              )}
            </div>

            {/* Upcoming & Past Sessions */}
            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                الحصص القادمة وسجل الحصص
              </h2>
              {mySessions.length === 0 ? (
                <EmptyState
                  title="لا توجد حصص مجدولة حاليًا"
                  description="عند تسكين الطلاب معك من قِبل الإدارة ستظهر مواعيد الحصص هنا."
                />
              ) : (
                <div className="space-y-6">
                  {upcomingSessions.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-[#936E2A]">
                        الحصص القادمة والمباشرة ({upcomingSessions.length})
                      </h3>
                      {upcomingSessions.map(renderSessionRow)}
                    </div>
                  )}

                  {pastSessions.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-[#E5DEC9]">
                      <h3 className="text-xs font-semibold text-[#4A5954]">
                        سجل الحصص السابقة ({pastSessions.length})
                      </h3>
                      {pastSessions.map(renderSessionRow)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Assigned Students */}
            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">الطلاب المسندون</h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#4A5954] tabular-nums">
                  <Users className="w-4 h-4" />
                  {myStudents.length} طلاب
                </span>
              </div>
              {myStudents.length === 0 ? (
                <p className="text-sm text-[#4A5954]">لم يُسند طلاب بعد.</p>
              ) : (
                <div className="divide-y divide-[#E5DEC9]">
                  {myStudents.map((st) => {
                    const course = state.courses.find((c) => c.id === st.courseId);
                    const remaining = computeRemainingSessions(st, course);
                    const expired = isMonthlySubscriptionExpired(st, course);
                    return (
                      <div
                        key={st.id}
                        className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#16231F]">{st.name}</p>
                          <p className="text-xs text-[#4A5954]">
                            {course?.title} · {st.scheduleLabel}
                          </p>
                        </div>
                        <div className="text-left shrink-0 tabular-nums">
                          {course?.billingType === 'monthly' ? (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                expired ? 'text-[#9B2C2C]' : 'text-[#0E3B2E]'
                              }`}
                            >
                              {expired && <AlertTriangle className="w-3.5 h-3.5" />}
                              <span>
                                {st.completedSessions} حصة ({expired ? 'منتهي' : 'ساري حتى'}{' '}
                                {st.subscriptionEndDate || '—'})
                              </span>
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-[#0E3B2E]">
                              {st.completedSessions} / {st.totalPlannedSessions} (متبقي {remaining})
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Atomic Attendance & Recitation Form (supports Individual & Group) */}
          <div className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-2xl p-7 space-y-5">
            <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
              تسجيل الحضور وملاحظات التلاوة
            </h2>

            {formError && <StatusAlert type="error" title="تعذر الحفظ" message={formError} />}

            {savedFeedback && (
              <StatusAlert
                type="success"
                title="تم حفظ التقرير بنجاح"
                message="تم تسجيل الحضور وملاحظة التلاوة وتحديث رصيد الطالب في قاعدة البيانات."
              />
            )}

            {mySessions.length === 0 ? (
              <p className="text-sm text-[#4A5954]">
                تظهر هنا استمارة التسجيل عند وجود حصص مرتبطة بحسابك.
              </p>
            ) : (
              <form onSubmit={handleLogSubmit} className="space-y-4">
                <div>
                  <label htmlFor="log-sess" className="block text-xs font-medium text-[#16231F] mb-1.5">
                    اختر الحصة
                  </label>
                  <select
                    id="log-sess"
                    value={activeSessionToLog?.id || ''}
                    onChange={(e) => setSelectedSessionId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  >
                    {mySessions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} — {s.studentNames.join('، ')} ({s.sessionDate})
                      </option>
                    ))}
                  </select>
                </div>

                {sessionParticipants.length > 0 && (
                  <div>
                    <label
                      htmlFor="log-student"
                      className="block text-xs font-medium text-[#16231F] mb-1.5"
                    >
                      الطالب (لحساب الحضور والرصيد بدقة)
                    </label>
                    <select
                      id="log-student"
                      value={targetStudentUid}
                      onChange={(e) => setTargetStudentUid(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                    >
                      {sessionParticipants.map((p) => (
                        <option key={p.uid} value={p.uid}>
                          {p.name} {p.alreadyCredited ? '— [تم احتساب هذه الحصة مسبقًا]' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <span className="block text-xs font-medium text-[#16231F] mb-1.5">
                    حالة الحضور
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['present', 'late', 'absent', 'excused'] as AttendanceStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAttendanceStatus(st)}
                        className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                          attendanceStatus === st
                            ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                            : 'bg-[#FAF7F0] text-[#16231F] border-[#E5DEC9]'
                        }`}
                      >
                        {getAttendanceStatusLabel(st)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="log-att-note"
                    className="block text-xs font-medium text-[#16231F] mb-1.5"
                  >
                    ملاحظة الحضور (اختياري)
                  </label>
                  <input
                    id="log-att-note"
                    type="text"
                    value={attendanceNote}
                    onChange={(e) => setAttendanceNote(e.target.value)}
                    placeholder="مثال: حضر في الموعد / تأخر 10 دقائق..."
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  />
                </div>

                <div>
                  <label htmlFor="log-surah" className="block text-xs font-medium text-[#16231F] mb-1.5">
                    المقدار المقروء (السورة والآيات)
                  </label>
                  <input
                    id="log-surah"
                    type="text"
                    value={surahAndAyah}
                    onChange={(e) => setSurahAndAyah(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  />
                </div>

                <div>
                  <label htmlFor="log-rating" className="block text-xs font-medium text-[#16231F] mb-1.5">
                    تقييم الأداء التجويدي
                  </label>
                  <select
                    id="log-rating"
                    value={rating}
                    onChange={(e) => setRating(e.target.value as RecitationNote['rating'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  >
                    <option value="ممتاز">ممتاز</option>
                    <option value="جيد جدًا">جيد جدًا</option>
                    <option value="يحتاج مراجعة">يحتاج مراجعة</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="log-note" className="block text-xs font-medium text-[#16231F] mb-1.5">
                    ملاحظات التلاوة والتوجيه
                  </label>
                  <textarea
                    id="log-note"
                    rows={3}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="اكتب ملاحظاتك حول المخارج والمدود والواجب القادم..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#4A5954] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markLessonCompleted}
                    onChange={(e) => setMarkLessonCompleted(e.target.checked)}
                    className="accent-[#0E3B2E]"
                  />
                  <span>إغلاق الحصة وتحديث حالتها إلى «مكتملة» بعد الحفظ</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{submitting ? 'جارٍ الحفظ...' : 'حفظ الحضور وملاحظات التلاوة'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {activeRoomSession && (
        <ClassroomPreviewModal
          session={activeRoomSession}
          viewerRole="teacher"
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
