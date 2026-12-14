import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import {
  computeRemainingSessions,
  computeTeacherPerformance,
  getAttendanceStatusLabel,
  getClassTypeLabel,
  getEnrollmentStatusLabel,
  getSessionStatusLabel,
  getTeacherStatusLabel,
  isMonthlySubscriptionExpired,
} from '../../domain/academyLogic';
import { formatCairoArabicDate, getCairoDateISO } from '../../domain/cairoTime';
import {
  AcademyState,
  ClassroomType,
  StudentRecord,
  TeacherProfile,
} from '../../types/academy';

export function StudentDetailsModal({
  student,
  state,
  busy,
  onGrantExtra,
  onRenewMonthly,
  onPrintStudent,
  onClose,
}: {
  student: StudentRecord;
  state: AcademyState;
  busy: boolean;
  onGrantExtra: (studentUid: string, additional: number, reason: string) => Promise<void>;
  onRenewMonthly: (studentUid: string) => Promise<void>;
  onPrintStudent: () => void;
  onClose: () => void;
}) {
  const course = state.courses.find((c) => c.id === student.courseId);
  const teacher = state.teachers.find((t) => t.uid === student.teacherId);
  const remaining = computeRemainingSessions(student, course);
  const expired = isMonthlySubscriptionExpired(student, course);
  const studentAtt = state.attendance.filter((a) => a.studentId === student.uid);
  const studentNotes = state.recitationNotes.filter((n) => n.studentId === student.uid);

  const [extraCount, setExtraCount] = useState(2);
  const [extraReason, setExtraReason] = useState('');
  const [localError, setLocalError] = useState('');

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (extraReason.trim().length < 3) {
      setLocalError('يرجى كتابة السبب الإداري لتمديد الحصص المعتمدة.');
      return;
    }
    setLocalError('');
    await onGrantExtra(student.uid, extraCount, extraReason.trim());
    setExtraReason('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ملف الطالب ${student.name}`}
      className="fixed inset-0 z-50 bg-[#08241C]/75 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start justify-center"
    >
      <div className="bg-white border border-[#E5DEC9] rounded-2xl max-w-3xl w-full shadow-2xl p-6 sm:p-8 space-y-6 my-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
          <div>
            <p className="text-xs font-medium text-[#936E2A]">ملف الطالب التفصيلي</p>
            <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">{student.name}</h3>
            <p className="text-xs text-[#4A5954] mt-0.5 tabular-nums">
              تاريخ التسجيل: {student.joinedAt} · الحالة: {getEnrollmentStatusLabel(student.status)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrintStudent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة كشف الطالب</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق ملف الطالب"
              className="p-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-[#4A5954] hover:text-[#0E3B2E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contact & Assignment Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">البريد الإلكتروني</span>
            <strong className="text-[#16231F] break-all" dir="ltr">
              {student.email || 'غير مسجل'}
            </strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">وسيلة التواصل</span>
            <strong className="text-[#16231F] tabular-nums" dir="ltr">
              {student.phone || 'غير مسجل'}
            </strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">الدورة المسجلة</span>
            <strong className="text-[#0E3B2E]">{course?.title || 'غير محددة'}</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">المعلم المسؤول</span>
            <strong className="text-[#16231F]">{teacher?.name || 'لم يُعيّن بعد'}</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">الجدول المعتمد</span>
            <strong className="text-[#16231F]">{student.scheduleLabel || '—'}</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">المستوى والفئة</span>
            <strong className="text-[#16231F]">
              {student.ageGroup || '—'} · {student.currentLevel || '—'}
            </strong>
          </div>
        </div>

        {/* Sessions Balance OR Monthly Subscription Controls */}
        {course?.billingType === 'monthly' ? (
          <div className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-sm text-[#0E3B2E]">
                  الاشتراك الشهري — تصحيح التجويد
                </h4>
                <p className="text-xs text-[#4A5954] mt-1 tabular-nums">
                  من {formatCairoArabicDate(student.subscriptionStartDate)} إلى{' '}
                  {formatCairoArabicDate(student.subscriptionEndDate)} · الحصص المكتملة:{' '}
                  <strong>{student.completedSessions}</strong>
                </p>
              </div>
              {expired ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FDF0F0] border border-[#9B2C2C]/30 text-[#9B2C2C] text-xs font-semibold rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>انتهت فترة الاشتراك</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E8F3EE] text-[#0E3B2E] text-xs font-semibold rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>اشتراك ساري</span>
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRenewMonthly(student.uid)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] disabled:opacity-60 cursor-pointer"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>تجديد الاشتراك يدويًا (+1 شهر بتوقيت القاهرة)</span>
            </button>
          </div>
        ) : (
          <div className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-sm text-[#0E3B2E]">رصيد حصص الباقة</h4>
                <p className="text-xs text-[#4A5954] mt-1 tabular-nums">
                  الحصص المكتملة: <strong>{student.completedSessions}</strong> · الحصص المعتمدة:{' '}
                  <strong>{student.totalPlannedSessions}</strong> · الحصص المتبقية:{' '}
                  <strong className="text-[#0E3B2E]">{remaining}</strong>
                </p>
                {student.extraSessionsGranted ? (
                  <p className="text-xs text-[#936E2A] mt-1">
                    تمديد إداري مسجل: +{student.extraSessionsGranted} حصة (
                    {student.extraSessionsReason})
                  </p>
                ) : null}
              </div>
            </div>

            <form onSubmit={handleGrant} className="pt-3 border-t border-[#E5DEC9] space-y-3">
              <p className="text-xs font-semibold text-[#16231F]">
                تمديد الحصص المعتمدة إداريًا (مع تسجيل السبب)
              </p>
              {localError && <p className="text-xs text-[#9B2C2C]">{localError}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-3">
                  <label htmlFor="ext-count" className="block text-[11px] text-[#4A5954] mb-1">
                    عدد الحصص الإضافية
                  </label>
                  <input
                    id="ext-count"
                    type="number"
                    min={1}
                    max={50}
                    value={extraCount}
                    onChange={(e) => setExtraCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label htmlFor="ext-reason" className="block text-[11px] text-[#4A5954] mb-1">
                    السبب الإداري للتمديد
                  </label>
                  <input
                    id="ext-reason"
                    type="text"
                    value={extraReason}
                    onChange={(e) => setExtraReason(e.target.value)}
                    placeholder="مثال: تعويض أو استكمال مراجعة..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>اعتماد التمديد</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Recent Attendance & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="border border-[#E5DEC9] rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-[#0E3B2E]">سجل الحضور ({studentAtt.length})</h4>
            {studentAtt.length === 0 ? (
              <p className="text-[#4A5954]">لا توجد سجلات حضور مسجلة بعد.</p>
            ) : (
              <div className="divide-y divide-[#E5DEC9] max-h-44 overflow-y-auto">
                {studentAtt.map((a) => (
                  <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="tabular-nums text-[#4A5954]">{a.dateLabel}</span>
                      {a.note && <p className="text-[11px] text-[#4A5954]">{a.note}</p>}
                    </div>
                    <strong className="text-[#0E3B2E]">{getAttendanceStatusLabel(a.status)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border border-[#E5DEC9] rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-[#0E3B2E]">ملاحظات التلاوة ({studentNotes.length})</h4>
            {studentNotes.length === 0 ? (
              <p className="text-[#4A5954]">لا توجد ملاحظات مسجلة بعد.</p>
            ) : (
              <div className="divide-y divide-[#E5DEC9] max-h-44 overflow-y-auto">
                {studentNotes.map((n) => (
                  <div key={n.id} className="py-2 space-y-0.5">
                    <div className="flex justify-between font-semibold">
                      <span>{n.surahAndAyah}</span>
                      <span className="text-[#936E2A]">{n.rating}</span>
                    </div>
                    <p className="text-[#4A5954]">{n.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeacherDetailsModal({
  teacher,
  state,
  busy,
  onSetStatus,
  onClose,
}: {
  teacher: TeacherProfile;
  state: AcademyState;
  busy: boolean;
  onSetStatus: (teacherUid: string, status: TeacherProfile['status']) => Promise<void>;
  onClose: () => void;
}) {
  const perf = computeTeacherPerformance(teacher.uid, state);
  const assignedStudents = state.students.filter((s) => s.teacherId === teacher.uid);
  const teacherSessions = state.sessions.filter((s) => s.teacherId === teacher.uid);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ملف المعلم ${teacher.name}`}
      className="fixed inset-0 z-50 bg-[#08241C]/75 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start justify-center"
    >
      <div className="bg-white border border-[#E5DEC9] rounded-2xl max-w-3xl w-full shadow-2xl p-6 sm:p-8 space-y-6 my-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
          <div>
            <p className="text-xs font-medium text-[#936E2A]">ملف المعلم وتقرير الأداء</p>
            <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">{teacher.name}</h3>
            <p className="text-xs text-[#4A5954] mt-0.5">
              {teacher.preferredTrack} · الحالة: <strong>{getTeacherStatusLabel(teacher.status)}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق ملف المعلم"
            className="p-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-[#4A5954] hover:text-[#0E3B2E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Qualifications & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">المؤهل العلمي</span>
            <strong className="text-[#16231F]">{teacher.qualification || '—'}</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">الإجازات والأسانيد</span>
            <strong className="text-[#0E3B2E]">{teacher.ijazah || '—'}</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">سنوات الخبرة</span>
            <strong className="text-[#16231F] tabular-nums">{teacher.experienceYears} سنوات</strong>
          </div>
          <div className="p-3.5 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9]">
            <span className="text-[#4A5954] block mb-0.5">بيانات التواصل</span>
            <strong className="text-[#16231F] tabular-nums" dir="ltr">
              {teacher.email || '—'} {teacher.phone ? `· ${teacher.phone}` : ''}
            </strong>
          </div>
        </div>

        {/* Performance Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 bg-[#E8F3EE]/60 border border-[#0E3B2E]/20 rounded-xl text-center">
            <Users className="w-4 h-4 text-[#0E3B2E] mx-auto mb-1" />
            <p className="text-[11px] text-[#4A5954]">الطلاب المسندون</p>
            <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
              {perf.assignedStudentsCount}
            </p>
          </div>
          <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl text-center">
            <Calendar className="w-4 h-4 text-[#936E2A] mx-auto mb-1" />
            <p className="text-[11px] text-[#4A5954]">الحصص المكتملة</p>
            <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
              {perf.completedSessionsCount} / {perf.totalSessionsCount}
            </p>
          </div>
          <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl text-center">
            <CheckCircle2 className="w-4 h-4 text-[#0E3B2E] mx-auto mb-1" />
            <p className="text-[11px] text-[#4A5954]">نسبة التزام الحضور</p>
            <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
              {perf.attendanceRate}%
            </p>
          </div>
          <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl text-center">
            <Award className="w-4 h-4 text-[#936E2A] mx-auto mb-1" />
            <p className="text-[11px] text-[#4A5954]">تقارير التلاوة</p>
            <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
              {perf.notesCount}
            </p>
          </div>
        </div>

        {/* Account Status Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {teacher.status !== 'active' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onSetStatus(teacher.uid, 'active')}
              className="px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
            >
              اعتماد وتفعيل الحساب
            </button>
          )}
          {teacher.status === 'active' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onSetStatus(teacher.uid, 'suspended')}
              className="px-4 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#9B2C2C] text-xs font-medium rounded-lg hover:bg-[#FDF0F0] cursor-pointer"
            >
              إيقاف الحساب مؤقتًا
            </button>
          )}
          {teacher.status === 'pending' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onSetStatus(teacher.uid, 'rejected')}
              className="px-4 py-2 bg-white border border-[#E5DEC9] text-[#9B2C2C] text-xs font-medium rounded-lg cursor-pointer"
            >
              رفض الطلب
            </button>
          )}
        </div>

        {/* Assigned Students & Teacher Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="border border-[#E5DEC9] rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-[#0E3B2E]">
              الطلاب المسندون ({assignedStudents.length})
            </h4>
            {assignedStudents.length === 0 ? (
              <p className="text-[#4A5954]">لا يوجد طلاب مسندون حاليًا.</p>
            ) : (
              <div className="divide-y divide-[#E5DEC9] max-h-48 overflow-y-auto">
                {assignedStudents.map((st) => {
                  const course = state.courses.find((c) => c.id === st.courseId);
                  return (
                    <div key={st.uid} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#16231F]">{st.name}</p>
                        <p className="text-[11px] text-[#4A5954]">{course?.title}</p>
                      </div>
                      <span className="tabular-nums text-[#0E3B2E]">
                        {st.completedSessions} / {st.totalPlannedSessions || 'شهري'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="border border-[#E5DEC9] rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-[#0E3B2E]">
              جدول المعلم ({teacherSessions.length})
            </h4>
            {teacherSessions.length === 0 ? (
              <p className="text-[#4A5954]">لا توجد حصص مجدولة بعد.</p>
            ) : (
              <div className="divide-y divide-[#E5DEC9] max-h-48 overflow-y-auto">
                {teacherSessions.map((s) => (
                  <div key={s.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#16231F]">
                        {s.title} ({getClassTypeLabel(s.classType)})
                      </p>
                      <p className="text-[11px] text-[#4A5954] tabular-nums">
                        {s.sessionDate} · {s.startTime} · {s.studentNames.join('، ')}
                      </p>
                    </div>
                    <span className="text-[#936E2A] font-medium shrink-0">
                      {getSessionStatusLabel(s.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CreateClassroomModal({
  state,
  busy,
  onCreate,
  onClose,
}: {
  state: AcademyState;
  busy: boolean;
  onCreate: (payload: {
    title: string;
    classType: ClassroomType;
    courseId: string;
    teacherUid: string;
    studentUids: string[];
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }) => Promise<void>;
  onClose: () => void;
}) {
  const activeTeachers = state.teachers.filter((t) => t.status === 'active');
  const [classType, setClassType] = useState<ClassroomType>('individual');
  const [courseId, setCourseId] = useState(state.courses[0]?.id || 'noor-al-bayan');
  const [teacherUid, setTeacherUid] = useState(activeTeachers[0]?.uid || '');
  const [selectedStudentUids, setSelectedStudentUids] = useState<string[]>(
    state.students[0] ? [state.students[0].uid] : []
  );
  const [title, setTitle] = useState('حلقة تلاوة وتطبيق');
  const [sessionDate, setSessionDate] = useState(getCairoDateISO());
  const [startTime, setStartTime] = useState('19:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [err, setErr] = useState('');

  const toggleStudent = (uid: string) => {
    if (classType === 'individual') {
      setSelectedStudentUids([uid]);
    } else {
      setSelectedStudentUids((prev) =>
        prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherUid) {
      setErr('يرجى تفعيل معلم واحد على الأقل أولًا.');
      return;
    }
    if (selectedStudentUids.length === 0) {
      setErr('يرجى اختيار طالب واحد على الأقل.');
      return;
    }
    if (classType === 'group' && selectedStudentUids.length < 2) {
      setErr('للفصل الجماعي، يُرجى اختيار طالبين على الأقل أو التبديل إلى فصل فردي.');
      return;
    }
    setErr('');
    await onCreate({
      title: title.trim() || 'فصل قرآني مباشر',
      classType,
      courseId,
      teacherUid,
      studentUids: selectedStudentUids,
      sessionDate,
      startTime,
      durationMinutes,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إنشاء فصل دراسي وجدولة حصة"
      className="fixed inset-0 z-50 bg-[#08241C]/75 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start justify-center"
    >
      <div className="bg-white border border-[#E5DEC9] rounded-2xl max-w-2xl w-full shadow-2xl p-6 sm:p-8 space-y-5 my-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5DEC9]">
          <div>
            <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
              إنشاء فصل جديد وجدولة حصة
            </h3>
            <p className="text-xs text-[#4A5954]">
              يدعم الفصول الفردية والفصول الجماعية بتوقيت القاهرة مع رابط قاعة داخلية تلقائي
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة إنشاء الفصل"
            className="p-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg text-[#4A5954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {err && <p className="text-xs text-[#9B2C2C] font-medium">{err}</p>}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            {(['individual', 'group'] as ClassroomType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setClassType(type);
                  if (type === 'individual' && selectedStudentUids.length > 1) {
                    setSelectedStudentUids([selectedStudentUids[0]]);
                  }
                }}
                className={`py-2.5 px-3 rounded-xl border font-semibold cursor-pointer ${
                  classType === type
                    ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                    : 'bg-[#FAF7F0] text-[#16231F] border-[#E5DEC9]'
                }`}
              >
                {getClassTypeLabel(type)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="cls-title" className="block text-[#4A5954] mb-1">
                عنوان الفصل / الحصة
              </label>
              <input
                id="cls-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="cls-course" className="block text-[#4A5954] mb-1">
                الدورة
              </label>
              <select
                id="cls-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="cls-teacher" className="block text-[#4A5954] mb-1">
                المعلم المسؤول
              </label>
              <select
                id="cls-teacher"
                value={teacherUid}
                onChange={(e) => setTeacherUid(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
              >
                {activeTeachers.length === 0 ? (
                  <option value="">لا يوجد معلم نشط</option>
                ) : (
                  activeTeachers.map((t) => (
                    <option key={t.uid} value={t.uid}>
                      {t.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="cls-date" className="block text-[#4A5954] mb-1">
                التاريخ (القاهرة)
              </label>
              <input
                id="cls-date"
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="cls-time" className="block text-[#4A5954] mb-1">
                البدء / المدة (د)
              </label>
              <div className="flex gap-1.5">
                <input
                  id="cls-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-2 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg tabular-nums"
                />
                <input
                  aria-label="المدة بالدقائق"
                  type="number"
                  min={15}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-16 px-2 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg tabular-nums"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="text-[#4A5954] mb-1.5 font-medium">
              {classType === 'group'
                ? `اختر طلاب المجموعة (المحدد: ${selectedStudentUids.length})`
                : 'اختر الطالب للفصل الفردي'}
            </p>
            {state.students.length === 0 ? (
              <p className="text-[#9B2C2C]">لا يوجد طلاب مسجلون حاليًا.</p>
            ) : (
              <div className="max-h-40 overflow-y-auto border border-[#E5DEC9] rounded-xl p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#FAF7F0]">
                {state.students.map((st) => {
                  const checked = selectedStudentUids.includes(st.uid);
                  return (
                    <label
                      key={st.uid}
                      className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                        checked
                          ? 'bg-[#E8F3EE] border-[#0E3B2E] text-[#0E3B2E]'
                          : 'bg-white border-[#E5DEC9]'
                      }`}
                    >
                      <input
                        type={classType === 'group' ? 'checkbox' : 'radio'}
                        name="classroom-student-select"
                        checked={checked}
                        onChange={() => toggleStudent(st.uid)}
                        className="accent-[#0E3B2E]"
                      />
                      <span className="font-medium truncate">{st.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0E3B2E] text-[#FAF7F0] font-medium rounded-lg hover:bg-[#145340] disabled:opacity-60 cursor-pointer"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>إنشاء الفصل والجدول</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
