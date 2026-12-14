import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  computeRemainingSessions,
  computeTeacherPerformance,
  getAttendanceStatusLabel,
  getCourseStatusLabel,
  getEnrollmentStatusLabel,
  getTeacherStatusLabel,
  isMonthlySubscriptionExpired,
} from '../domain/academyLogic';
import { formatCairoArabicDate, getCairoDateTimeLabel } from '../domain/cairoTime';
import { AcademyState, StudentRecord } from '../types/academy';
import { RubElHizbOrnament } from './IslamicPatterns';

export type OfficialReportType =
  | 'students'
  | 'teachers'
  | 'attendance'
  | 'courses'
  | 'progress'
  | 'sessions_balance'
  | 'student_card';

const REPORT_TITLES: Record<OfficialReportType, string> = {
  students: 'التقرير الرسمي الأول: كشف الطلاب المسجلين',
  teachers: 'التقرير الرسمي الثاني: كشف المعلمين وتقارير الأداء',
  attendance: 'التقرير الرسمي الثالث: سجل الحضور والغياب',
  courses: 'التقرير الرسمي الرابع: كشف الدورات التعليمية المعتمدة',
  progress: 'التقرير الرسمي الخامس: تقرير تقدم الطلاب وتلاوتهم',
  sessions_balance: 'التقرير الرسمي السادس: الحصص المكتملة والمتبقية',
  student_card: 'بطاقة متابعة طالب رسمية',
};

export function PrintableReportModal({
  reportType,
  state,
  focusStudent,
  onClose,
}: {
  reportType: OfficialReportType;
  state: AcademyState;
  focusStudent?: StudentRecord | null;
  onClose: () => void;
}) {
  useEffect(() => {
    document.body.classList.add('printing-report');
    return () => {
      document.body.classList.remove('printing-report');
    };
  }, []);

  const printedAt = getCairoDateTimeLabel();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={REPORT_TITLES[reportType]}
      className="print-sheet-container fixed inset-0 z-50 bg-[#08241C]/75 backdrop-blur-sm overflow-y-auto p-4 sm:p-8 flex justify-center items-start"
    >
      <div className="print-sheet-card bg-white border border-[#E5DEC9] rounded-2xl max-w-5xl w-full shadow-2xl p-6 sm:p-10 space-y-6 my-4">
        {/* Toolbar (hidden on print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5DEC9]">
          <p className="text-xs text-[#4A5954]">
            نموذج طباعة رسمي — يمكنك الطباعة مباشرة أو اختيار «حفظ كملف PDF» من نافذة الطباعة.
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / حفظ PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق معاينة التقرير"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#16231F] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>إغلاق</span>
            </button>
          </div>
        </div>

        {/* Official Academy Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#0E3B2E]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0E3B2E] text-[#D4B46A] flex items-center justify-center shrink-0">
              <RubElHizbOrnament className="w-6 h-6" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                {state.settings.academyName}
              </p>
              <p className="text-xs text-[#936E2A]">{state.settings.tagline}</p>
            </div>
          </div>
          <div className="text-xs text-[#4A5954] space-y-0.5 sm:text-left tabular-nums">
            <p className="font-semibold text-[#0E3B2E] text-sm">{REPORT_TITLES[reportType]}</p>
            <p>تاريخ الإصدار: {printedAt}</p>
          </div>
        </header>

        {/* Report Body */}
        {reportType === 'students' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">الاسم</th>
                  <th className="py-2.5 px-2">البريد الإلكتروني</th>
                  <th className="py-2.5 px-2">التواصل</th>
                  <th className="py-2.5 px-2">الدورة</th>
                  <th className="py-2.5 px-2">المعلم المسؤول</th>
                  <th className="py-2.5 px-2">الحالة</th>
                  <th className="py-2.5 px-2">تاريخ التسجيل</th>
                  <th className="py-2.5 px-2">المكتملة / المتبقية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.students.map((st) => {
                  const course = state.courses.find((c) => c.id === st.courseId);
                  const teacher = state.teachers.find((t) => t.uid === st.teacherId);
                  const remaining = computeRemainingSessions(st, course);
                  return (
                    <tr key={st.id}>
                      <td className="py-2.5 px-2 font-semibold text-[#16231F]">{st.name}</td>
                      <td className="py-2.5 px-2 tabular-nums" dir="ltr">
                        {st.email || '—'}
                      </td>
                      <td className="py-2.5 px-2 tabular-nums" dir="ltr">
                        {st.phone || '—'}
                      </td>
                      <td className="py-2.5 px-2">{course?.title || '—'}</td>
                      <td className="py-2.5 px-2">{teacher?.name || 'غير معين'}</td>
                      <td className="py-2.5 px-2">{getEnrollmentStatusLabel(st.status)}</td>
                      <td className="py-2.5 px-2 tabular-nums">{st.joinedAt}</td>
                      <td className="py-2.5 px-2 tabular-nums font-medium">
                        {remaining === null
                          ? `${st.completedSessions} (شهري)`
                          : `${st.completedSessions} / متبقي ${remaining}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'teachers' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">المعلم</th>
                  <th className="py-2.5 px-2">المؤهل والإجازة</th>
                  <th className="py-2.5 px-2">الخبرة</th>
                  <th className="py-2.5 px-2">الحالة</th>
                  <th className="py-2.5 px-2">الطلاب</th>
                  <th className="py-2.5 px-2">الحصص المكتملة</th>
                  <th className="py-2.5 px-2">نسبة الحضور</th>
                  <th className="py-2.5 px-2">ملاحظات التلاوة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.teachers.map((t) => {
                  const perf = computeTeacherPerformance(t.uid, state);
                  return (
                    <tr key={t.uid}>
                      <td className="py-2.5 px-2 font-semibold text-[#16231F]">
                        {t.name}
                        {t.phone && <span className="block text-[10px] text-[#4A5954]" dir="ltr">{t.phone}</span>}
                      </td>
                      <td className="py-2.5 px-2">
                        {t.qualification} — {t.ijazah}
                      </td>
                      <td className="py-2.5 px-2 tabular-nums">{t.experienceYears} سنوات</td>
                      <td className="py-2.5 px-2">{getTeacherStatusLabel(t.status)}</td>
                      <td className="py-2.5 px-2 tabular-nums">{perf.assignedStudentsCount}</td>
                      <td className="py-2.5 px-2 tabular-nums">{perf.completedSessionsCount}</td>
                      <td className="py-2.5 px-2 tabular-nums">{perf.attendanceRate}%</td>
                      <td className="py-2.5 px-2 tabular-nums">{perf.notesCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'attendance' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">التاريخ</th>
                  <th className="py-2.5 px-2">الطالب</th>
                  <th className="py-2.5 px-2">المعلم</th>
                  <th className="py-2.5 px-2">الدورة</th>
                  <th className="py-2.5 px-2">الحالة</th>
                  <th className="py-2.5 px-2">ملاحظة الحضور</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.attendance.map((att) => {
                  const teacher = state.teachers.find((t) => t.uid === att.teacherId);
                  return (
                    <tr key={att.id}>
                      <td className="py-2.5 px-2 tabular-nums">{att.dateLabel}</td>
                      <td className="py-2.5 px-2 font-semibold">{att.studentName}</td>
                      <td className="py-2.5 px-2">{att.teacherName || teacher?.name || '—'}</td>
                      <td className="py-2.5 px-2">{att.courseTitle}</td>
                      <td className="py-2.5 px-2 font-semibold text-[#0E3B2E]">
                        {getAttendanceStatusLabel(att.status)}
                      </td>
                      <td className="py-2.5 px-2 text-[#4A5954]">{att.note || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'courses' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">الدورة</th>
                  <th className="py-2.5 px-2">التصنيف</th>
                  <th className="py-2.5 px-2">السعر</th>
                  <th className="py-2.5 px-2">نظام الحصص</th>
                  <th className="py-2.5 px-2">الحالة</th>
                  <th className="py-2.5 px-2">عدد الطلاب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.courses.map((c) => {
                  const count = state.students.filter((s) => s.courseId === c.id).length;
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 px-2 font-semibold">{c.title}</td>
                      <td className="py-2.5 px-2">{c.category}</td>
                      <td className="py-2.5 px-2 tabular-nums">{c.priceEgp} جنيه مصري</td>
                      <td className="py-2.5 px-2">{c.sessionsSummary}</td>
                      <td className="py-2.5 px-2">{getCourseStatusLabel(c.status)}</td>
                      <td className="py-2.5 px-2 tabular-nums font-semibold">{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'progress' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">الطالب</th>
                  <th className="py-2.5 px-2">الدورة</th>
                  <th className="py-2.5 px-2">المعلم</th>
                  <th className="py-2.5 px-2">آخر ورد وملاحظة تلاوة</th>
                  <th className="py-2.5 px-2">عدد التقييمات</th>
                  <th className="py-2.5 px-2">الحصص المنجزة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.students.map((st) => {
                  const course = state.courses.find((c) => c.id === st.courseId);
                  const teacher = state.teachers.find((t) => t.uid === st.teacherId);
                  const notes = state.recitationNotes.filter((n) => n.studentId === st.uid);
                  const prog = state.studentProgress.find((p) => p.studentUid === st.uid);
                  return (
                    <tr key={st.id}>
                      <td className="py-2.5 px-2 font-semibold">{st.name}</td>
                      <td className="py-2.5 px-2">{course?.title || '—'}</td>
                      <td className="py-2.5 px-2">{teacher?.name || '—'}</td>
                      <td className="py-2.5 px-2">
                        {notes[0]?.surahAndAyah || prog?.lastSurah || 'لم يُسجل بعد'}
                        {notes[0]?.rating ? ` (${notes[0].rating})` : ''}
                      </td>
                      <td className="py-2.5 px-2 tabular-nums">{notes.length}</td>
                      <td className="py-2.5 px-2 tabular-nums font-semibold">
                        {st.completedSessions}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'sessions_balance' && (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#0E3B2E]">
                  <th className="py-2.5 px-2">الطالب</th>
                  <th className="py-2.5 px-2">الدورة</th>
                  <th className="py-2.5 px-2">المكتملة</th>
                  <th className="py-2.5 px-2">المعتمدة / الاشتراك</th>
                  <th className="py-2.5 px-2">المتبقية / الصلاحية</th>
                  <th className="py-2.5 px-2">ملاحظات التمديد الإداري</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {state.students.map((st) => {
                  const course = state.courses.find((c) => c.id === st.courseId);
                  const remaining = computeRemainingSessions(st, course);
                  const expired = isMonthlySubscriptionExpired(st, course);
                  return (
                    <tr key={st.id}>
                      <td className="py-2.5 px-2 font-semibold">{st.name}</td>
                      <td className="py-2.5 px-2">{course?.title || '—'}</td>
                      <td className="py-2.5 px-2 tabular-nums font-semibold">
                        {st.completedSessions}
                      </td>
                      <td className="py-2.5 px-2 tabular-nums">
                        {course?.billingType === 'monthly'
                          ? 'اشتراك شهري'
                          : `${st.totalPlannedSessions} حصة`}
                      </td>
                      <td className="py-2.5 px-2 tabular-nums">
                        {course?.billingType === 'monthly'
                          ? st.subscriptionEndDate
                            ? `${expired ? 'منتهي' : 'ساري'} حتى ${formatCairoArabicDate(
                                st.subscriptionEndDate
                              )}`
                            : 'غير محدد'
                          : `${remaining} حصة`}
                      </td>
                      <td className="py-2.5 px-2 text-[#4A5954]">
                        {st.extraSessionsGranted
                          ? `+${st.extraSessionsGranted} (${st.extraSessionsReason || 'تمديد إداري'})`
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'student_card' && focusStudent && (
          <div className="space-y-5 text-sm">
            {(() => {
              const course = state.courses.find((c) => c.id === focusStudent.courseId);
              const teacher = state.teachers.find((t) => t.uid === focusStudent.teacherId);
              const remaining = computeRemainingSessions(focusStudent, course);
              const att = state.attendance.filter((a) => a.studentId === focusStudent.uid);
              const notes = state.recitationNotes.filter((n) => n.studentId === focusStudent.uid);
              return (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl p-4 text-xs">
                    <div>
                      <span className="text-[#4A5954] block">الطالب</span>
                      <strong className="text-[#0E3B2E] text-sm">{focusStudent.name}</strong>
                    </div>
                    <div>
                      <span className="text-[#4A5954] block">الدورة</span>
                      <strong className="text-[#16231F]">{course?.title || '—'}</strong>
                    </div>
                    <div>
                      <span className="text-[#4A5954] block">المعلم المسؤول</span>
                      <strong className="text-[#16231F]">{teacher?.name || 'غير معين'}</strong>
                    </div>
                    <div>
                      <span className="text-[#4A5954] block">الرصيد</span>
                      <strong className="text-[#0E3B2E] tabular-nums">
                        {remaining === null
                          ? `مكتملة: ${focusStudent.completedSessions} (شهري حتى ${focusStudent.subscriptionEndDate || '—'})`
                          : `مكتملة ${focusStudent.completedSessions} · متبقية ${remaining}`}
                      </strong>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-[#0E3B2E]">سجل الحضور ({att.length})</h3>
                    <div className="divide-y divide-[#E5DEC9] border border-[#E5DEC9] rounded-xl px-4 text-xs">
                      {att.length === 0 ? (
                        <p className="py-3 text-[#4A5954]">لا توجد سجلات حضور مسجلة بعد.</p>
                      ) : (
                        att.map((a) => (
                          <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                            <span className="tabular-nums">{a.dateLabel}</span>
                            <span>{a.note || '—'}</span>
                            <strong>{getAttendanceStatusLabel(a.status)}</strong>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-[#0E3B2E]">ملاحظات التلاوة ({notes.length})</h3>
                    <div className="divide-y divide-[#E5DEC9] border border-[#E5DEC9] rounded-xl px-4 text-xs">
                      {notes.length === 0 ? (
                        <p className="py-3 text-[#4A5954]">لا توجد ملاحظات تلاوة بعد.</p>
                      ) : (
                        notes.map((n) => (
                          <div key={n.id} className="py-2 space-y-1">
                            <div className="flex justify-between font-semibold">
                              <span>{n.surahAndAyah}</span>
                              <span>{n.rating} · {n.dateLabel}</span>
                            </div>
                            <p className="text-[#4A5954]">{n.note}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        <footer className="pt-4 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A5954]">
          <span>صدر آليًا عن النظام الإداري لأكاديمية اقرأ ورتل</span>
          <span>{state.settings.contactEmail} · {state.settings.contactPhone}</span>
        </footer>
      </div>
    </div>
  );
}
