import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  ClipboardCheck,
  Copy,
  Eye,
  FileCheck,
  GraduationCap,
  Loader2,
  LogOut,
  Megaphone,
  Plus,
  Printer,
  Save,
  Settings,
  ShieldAlert,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  buildInternalClassroomLink,
  computeAcademyMetrics,
  computeRemainingSessions,
  computeTeacherPerformance,
  getAttendanceStatusLabel,
  getClassTypeLabel,
  getCourseStatusLabel,
  getEnrollmentStatusLabel,
  getSessionStatusLabel,
  getTeacherStatusLabel,
  isMonthlySubscriptionExpired,
} from '../../domain/academyLogic';
import { getCairoDateISO } from '../../domain/cairoTime';
import {
  ClassroomType,
  CourseStatus,
  SessionStatus,
  StudentRecord,
  TeacherProfile,
} from '../../types/academy';
import { EmptyState, StatusAlert } from '../../components/StateFeedback';
import { OfficialReportType, PrintableReportModal } from '../../components/PrintableReportModal';
import {
  CreateClassroomModal,
  StudentDetailsModal,
  TeacherDetailsModal,
} from '../../components/admin/AdminModals';

type AdminTab =
  | 'requests'
  | 'students'
  | 'teachers'
  | 'courses'
  | 'rooms'
  | 'schedules'
  | 'attendance'
  | 'reports'
  | 'announcements'
  | 'logs'
  | 'settings';

export function AdminPortal() {
  const {
    state,
    coursesInitializedInDb,
    logout,
    navigate,
    adminSeedCanonicalCourses,
    adminApproveEnrollment,
    adminRejectEnrollment,
    adminApproveTeacher,
    adminRejectTeacher,
    adminToggleTeacherStatus,
    adminUpdateCourse,
    adminCreateAnnouncement,
    adminToggleAnnouncement,
    adminUpdateSettings,
    adminCreateClassroomAndSession,
    adminScheduleLesson,
    adminGrantExtraSessions,
    adminRenewMonthlySubscription,
    setSessionStatus,
  } = useAcademy();

  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState<string>('all');
  const [studentStatusFilter, setStudentStatusFilter] = useState<string>('all');
  const [studentTeacherFilter, setStudentTeacherFilter] = useState<string>('all');
  const [attendanceFilter, setAttendanceFilter] = useState<string>('all');

  const [assignTeacherMap, setAssignTeacherMap] = useState<Record<string, string>>({});
  const [assignScheduleMap, setAssignScheduleMap] = useState<Record<string, string>>({});
  const [assignClassTypeMap, setAssignClassTypeMap] = useState<Record<string, ClassroomType>>({});
  const [assignDateMap, setAssignDateMap] = useState<Record<string, string>>({});
  const [assignTimeMap, setAssignTimeMap] = useState<Record<string, string>>({});

  // Course editing drafts
  const [coursePriceDrafts, setCoursePriceDrafts] = useState<Record<string, number>>({});
  const [courseSummaryDrafts, setCourseSummaryDrafts] = useState<Record<string, string>>({});
  const [courseSessionsDrafts, setCourseSessionsDrafts] = useState<Record<string, number>>({});
  const [courseSubtitleDrafts, setCourseSubtitleDrafts] = useState<Record<string, string>>({});
  const [courseDescDrafts, setCourseDescDrafts] = useState<Record<string, string>>({});
  const [courseStatusDrafts, setCourseStatusDrafts] = useState<Record<string, CourseStatus>>({});

  // Schedule new lesson form
  const [schedClassroomId, setSchedClassroomId] = useState<string>('');
  const [schedTitle, setSchedTitle] = useState<string>('حصة متابعة وتطبيق');
  const [schedDate, setSchedDate] = useState<string>(getCairoDateISO());
  const [schedTime, setSchedTime] = useState<string>('19:00');
  const [schedDuration, setSchedDuration] = useState<number>(45);

  // Modals
  const [selectedStudentUid, setSelectedStudentUid] = useState<string | null>(null);
  const [selectedTeacherUid, setSelectedTeacherUid] = useState<string | null>(null);
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
  const [activeReportType, setActiveReportType] = useState<OfficialReportType | null>(null);
  const [reportFocusStudent, setReportFocusStudent] = useState<StudentRecord | null>(null);

  const [settingsDraft, setSettingsDraft] = useState(state.settings);
  const [busyAction, setBusyAction] = useState(false);
  const [adminToast, setAdminToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(
    null
  );

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annAudience, setAnnAudience] = useState<'الجميع' | 'الطلاب' | 'المعلمون'>('الجميع');

  useEffect(() => {
    setSettingsDraft(state.settings);
  }, [state.settings]);

  useEffect(() => {
    if (!schedClassroomId && state.classrooms.length > 0) {
      setSchedClassroomId(state.classrooms[0].id);
    }
  }, [state.classrooms, schedClassroomId]);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setAdminToast({ type, msg });
    setTimeout(() => setAdminToast(null), 4000);
  };

  const copyRoomLink = async (roomCode: string) => {
    const link = `${window.location.origin}${window.location.pathname}${buildInternalClassroomLink(roomCode)}`;
    try {
      await navigator.clipboard.writeText(link);
      notify(`تم نسخ رابط الغرفة (${roomCode}) للمشاركة.`);
    } catch {
      notify(`رابط القاعة: ${buildInternalClassroomLink(roomCode)}`);
    }
  };

  if (!state.auth.uid || !state.auth.emailVerified || state.auth.role !== 'admin') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 space-y-4 text-center">
          <ShieldAlert className="w-10 h-10 text-[#9B2C2C] mx-auto" />
          <h1 className="font-editorial text-3xl font-bold text-[#0E3B2E]">
            منطقة إدارية مقيدة الصلاحية
          </h1>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            لا تملك صلاحية الإدارة لهذا الحساب. تُمنح صلاحية مدير الأكاديمية حصريًا لحساب مالك
            المشروع المعتمد أو عبر قاعدة البيانات ولا يمكن تفعيلها من المتصفح.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
            >
              تسجيل الدخول بحساب آخر
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const metrics = computeAcademyMetrics(state);
  const activeTeachers = state.teachers.filter((t) => t.status === 'active');
  const pendingTeacherApps = state.teachers.filter((t) => t.status === 'pending');

  const selectedStudent = selectedStudentUid
    ? state.students.find((s) => s.uid === selectedStudentUid) || null
    : null;
  const selectedTeacher = selectedTeacherUid
    ? state.teachers.find((t) => t.uid === selectedTeacherUid) || null
    : null;

  const filteredStudents = state.students.filter((st) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      st.name.toLowerCase().includes(q) ||
      (st.email || '').toLowerCase().includes(q) ||
      (st.phone || '').toLowerCase().includes(q);
    const matchesCourse = studentCourseFilter === 'all' || st.courseId === studentCourseFilter;
    const matchesStatus = studentStatusFilter === 'all' || st.status === studentStatusFilter;
    const matchesTeacher = studentTeacherFilter === 'all' || st.teacherId === studentTeacherFilter;
    return matchesSearch && matchesCourse && matchesStatus && matchesTeacher;
  });

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'requests', label: 'طلبات الانضمام', icon: FileCheck },
    { id: 'students', label: 'الطلاب', icon: Users },
    { id: 'teachers', label: 'المعلمون', icon: GraduationCap },
    { id: 'courses', label: 'الدورات والأسعار', icon: BookOpen },
    { id: 'rooms', label: 'الفصول المباشرة', icon: Video },
    { id: 'schedules', label: 'الجداول والحصص', icon: Calendar },
    { id: 'attendance', label: 'الحضور والغياب', icon: ClipboardCheck },
    { id: 'reports', label: 'التقارير الرسمية', icon: BarChart3 },
    { id: 'announcements', label: 'الإعلانات', icon: Megaphone },
    { id: 'logs', label: 'سجل النشاط', icon: Activity },
    { id: 'settings', label: 'إعدادات الأكاديمية', icon: Settings },
  ];

  const handleApproveReq = async (reqId: string, defaultPreferred: string) => {
    const teacherId = assignTeacherMap[reqId] || activeTeachers[0]?.uid;
    const schedule = assignScheduleMap[reqId] || `السبت والاثنين · ${defaultPreferred}`;
    const classType = assignClassTypeMap[reqId] || 'individual';
    const sessionDate = assignDateMap[reqId] || getCairoDateISO();
    const startTime = assignTimeMap[reqId] || '19:00';
    if (!teacherId) {
      notify('يرجى اعتماد وتفعيل معلم واحد على الأقل قبل تسكين الطالب.', 'error');
      return;
    }
    setBusyAction(true);
    const res = await adminApproveEnrollment(reqId, teacherId, schedule, {
      classType,
      sessionDate,
      startTime,
    });
    setBusyAction(false);
    if (!res.ok) notify(res.error || 'تعذر اعتماد الطلب.', 'error');
    else notify('تم قبول الطالب وتعيين المعلم وإنشاء الفصل والجدول بنجاح.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium text-[#936E2A]">لوحة إدارة الأكاديمية · التشغيل المتكامل</p>
          <h1 className="font-editorial text-3xl font-bold text-[#0E3B2E]">
            الإشراف والتشغيل الأكاديمي
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!coursesInitializedInDb && (
            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setBusyAction(true);
                const res = await adminSeedCanonicalCourses();
                setBusyAction(false);
                if (res.ok) notify('تمت تهيئة الدورات الثلاث الرسمية في Firestore.');
                else notify(res.error || 'تعذرت التهيئة.', 'error');
              }}
              className="px-4 py-2 bg-[#B68D40] text-[#08241C] text-xs font-semibold rounded-lg cursor-pointer"
            >
              تهيئة الدورات الرسمية في القاعدة
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2ECE0] text-[#16231F] text-sm font-medium rounded-lg hover:bg-[#E5DEC9] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
          <p className="text-xs text-[#4A5954] mb-1">إجمالي الطلاب</p>
          <p className="font-editorial text-3xl font-bold text-[#0E3B2E] tabular-nums">
            {metrics.totalStudents}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
          <p className="text-xs text-[#4A5954] mb-1">المعلمون النشطون</p>
          <p className="font-editorial text-3xl font-bold text-[#0E3B2E] tabular-nums">
            {metrics.activeTeachersCount}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
          <p className="text-xs text-[#4A5954] mb-1">طلبات قيد المراجعة</p>
          <p className="font-editorial text-3xl font-bold text-[#936E2A] tabular-nums">
            {metrics.pendingRequestsTotal}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
          <p className="text-xs text-[#4A5954] mb-1">نسبة الحضور المسجلة</p>
          <p className="font-editorial text-3xl font-bold text-[#0E3B2E] tabular-nums">
            {metrics.attendanceRate}%
          </p>
        </div>
      </div>

      {adminToast && (
        <StatusAlert
          type={adminToast.type}
          title={adminToast.type === 'success' ? 'تحديث إداري' : 'تنبيه'}
          message={adminToast.msg}
        />
      )}

      {/* Sidebar + Main Content Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#E5DEC9] rounded-2xl p-3">
          <nav aria-label="أقسام الإدارة" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-right cursor-pointer ${
                    isActive
                      ? 'bg-[#0E3B2E] text-[#FAF7F0]'
                      : 'text-[#4A5954] hover:bg-[#FAF7F0] hover:text-[#0E3B2E]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'requests' && metrics.pendingRequestsTotal > 0 && (
                    <span className="text-xs tabular-nums opacity-90">
                      ({metrics.pendingRequestsTotal})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 bg-white border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* 1. REQUESTS */}
          {activeTab === 'requests' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  طلبات التحاق الطلاب ({state.enrollmentRequests.length})
                </h2>
                {state.enrollmentRequests.length === 0 ? (
                  <EmptyState
                    title="لا توجد طلبات التحاق"
                    description="ستظهر هنا طلبات الطلاب الجدد فور تقديمها."
                  />
                ) : (
                  <div className="space-y-4">
                    {state.enrollmentRequests.map((req) => {
                      const course = state.courses.find((c) => c.id === req.courseId);
                      return (
                        <div
                          key={req.id}
                          className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-base text-[#0E3B2E]">
                                {req.studentName}
                              </h3>
                              <p className="text-xs text-[#4A5954] mt-0.5 tabular-nums">
                                {course?.title || req.courseTitle} · {req.ageGroup} ·{' '}
                                {req.preferredTime} · {req.createdAt}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-semibold ${
                                req.status === 'approved' || req.status === 'active'
                                  ? 'text-[#0E3B2E]'
                                  : req.status === 'rejected'
                                  ? 'text-[#9B2C2C]'
                                  : 'text-[#936E2A]'
                              }`}
                            >
                              الحالة: {getEnrollmentStatusLabel(req.status)}
                            </span>
                          </div>

                          {req.notes && (
                            <p className="text-xs text-[#4A5954]">ملاحظة الطالب: {req.notes}</p>
                          )}

                          {req.status === 'pending' ? (
                            <div className="pt-3 border-t border-[#E5DEC9] grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                              <div className="md:col-span-3">
                                <label
                                  htmlFor={`teacher-${req.id}`}
                                  className="block text-xs text-[#4A5954] mb-1"
                                >
                                  تعيين المعلم
                                </label>
                                <select
                                  id={`teacher-${req.id}`}
                                  value={assignTeacherMap[req.id] || activeTeachers[0]?.uid || ''}
                                  onChange={(e) =>
                                    setAssignTeacherMap((m) => ({ ...m, [req.id]: e.target.value }))
                                  }
                                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                                >
                                  {activeTeachers.length === 0 ? (
                                    <option value="">لا يوجد معلم نشط بعد</option>
                                  ) : (
                                    activeTeachers.map((t) => (
                                      <option key={t.uid} value={t.uid}>
                                        {t.name}
                                      </option>
                                    ))
                                  )}
                                </select>
                              </div>
                              <div className="md:col-span-2">
                                <label
                                  htmlFor={`ctype-${req.id}`}
                                  className="block text-xs text-[#4A5954] mb-1"
                                >
                                  نوع الفصل
                                </label>
                                <select
                                  id={`ctype-${req.id}`}
                                  value={assignClassTypeMap[req.id] || 'individual'}
                                  onChange={(e) =>
                                    setAssignClassTypeMap((m) => ({
                                      ...m,
                                      [req.id]: e.target.value as ClassroomType,
                                    }))
                                  }
                                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                                >
                                  <option value="individual">فردي</option>
                                  <option value="group">جماعي</option>
                                </select>
                              </div>
                              <div className="md:col-span-3">
                                <label
                                  htmlFor={`schedule-${req.id}`}
                                  className="block text-xs text-[#4A5954] mb-1"
                                >
                                  الجدول الأسبوعي
                                </label>
                                <input
                                  id={`schedule-${req.id}`}
                                  type="text"
                                  value={
                                    assignScheduleMap[req.id] ??
                                    `السبت والاثنين · ${req.preferredTime}`
                                  }
                                  onChange={(e) =>
                                    setAssignScheduleMap((m) => ({
                                      ...m,
                                      [req.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label
                                  htmlFor={`date-${req.id}`}
                                  className="block text-xs text-[#4A5954] mb-1"
                                >
                                  تاريخ أول حصة
                                </label>
                                <input
                                  id={`date-${req.id}`}
                                  type="date"
                                  value={assignDateMap[req.id] || getCairoDateISO()}
                                  onChange={(e) =>
                                    setAssignDateMap((m) => ({ ...m, [req.id]: e.target.value }))
                                  }
                                  className="w-full px-2 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                                />
                              </div>
                              <div className="md:col-span-2 flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => void handleApproveReq(req.id, req.preferredTime)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] disabled:opacity-60 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>اعتماد</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  aria-label={`رفض طلب ${req.studentName}`}
                                  onClick={async () => {
                                    setBusyAction(true);
                                    const res = await adminRejectEnrollment(
                                      req.id,
                                      'غير متاح في الموعد المطلوب حاليًا.'
                                    );
                                    setBusyAction(false);
                                    if (res.ok) notify('تم رفض الطلب.');
                                    else notify(res.error || 'تعذر الرفض.', 'error');
                                  }}
                                  className="py-2 px-2.5 bg-white border border-[#E5DEC9] text-[#9B2C2C] text-xs font-medium rounded-lg hover:bg-[#FDF0F0] cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            req.reviewedNote && (
                              <p className="text-xs text-[#0E3B2E]">{req.reviewedNote}</p>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-[#E5DEC9] space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  طلبات انضمام المعلمين ({pendingTeacherApps.length})
                </h2>
                {pendingTeacherApps.length === 0 ? (
                  <p className="text-xs text-[#4A5954]">لا توجد طلبات معلمين قيد المراجعة حاليًا.</p>
                ) : (
                  pendingTeacherApps.map((app) => (
                    <div
                      key={app.uid}
                      className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-sm text-[#0E3B2E]">{app.name}</p>
                        <p className="text-xs text-[#4A5954]">
                          {app.qualification} · {app.ijazah} · خبرة {app.experienceYears} سنوات
                        </p>
                        <p className="text-xs text-[#936E2A]">
                          المسار: {app.preferredTrack} · الحالة: {getTeacherStatusLabel(app.status)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedTeacherUid(app.uid)}
                          className="px-3 py-2 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg cursor-pointer"
                        >
                          تفاصيل
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={async () => {
                            setBusyAction(true);
                            const res = await adminApproveTeacher(app.uid);
                            setBusyAction(false);
                            if (res.ok) notify('تم قبول المعلم وتفعيل حسابه في الهيئة التعليمية.');
                            else notify(res.error || 'تعذر التفعيل.', 'error');
                          }}
                          className="px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                        >
                          تفعيل المعلم
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={async () => {
                            setBusyAction(true);
                            const res = await adminRejectTeacher(app.uid);
                            setBusyAction(false);
                            if (res.ok) notify('تم رفض طلب الانضمام.');
                            else notify(res.error || 'تعذر الرفض.', 'error');
                          }}
                          className="px-3 py-2 bg-white border border-[#E5DEC9] text-[#9B2C2C] text-xs font-medium rounded-lg cursor-pointer"
                        >
                          رفض
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">إدارة الطلاب</h2>
                <button
                  type="button"
                  onClick={() => {
                    setReportFocusStudent(null);
                    setActiveReportType('students');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة كشف الطلاب</span>
                </button>
              </div>

              {/* Search & Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="search"
                  placeholder="بحث بالاسم أو البريد أو الهاتف..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3.5 py-2 text-xs bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
                />
                <select
                  aria-label="تصفية حسب الدورة"
                  value={studentCourseFilter}
                  onChange={(e) => setStudentCourseFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
                >
                  <option value="all">كل الدورات</option>
                  {state.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="تصفية حسب المعلم"
                  value={studentTeacherFilter}
                  onChange={(e) => setStudentTeacherFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
                >
                  <option value="all">كل المعلمين</option>
                  {state.teachers.map((t) => (
                    <option key={t.uid} value={t.uid}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="تصفية حسب الحالة"
                  value={studentStatusFilter}
                  onChange={(e) => setStudentStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
                >
                  <option value="all">كل الحالات</option>
                  <option value="active">نشط ومنتظم</option>
                  <option value="pending">قيد المراجعة</option>
                  <option value="completed">مكتمل</option>
                  <option value="suspended">موقوف</option>
                </select>
              </div>

              {filteredStudents.length === 0 ? (
                <EmptyState
                  title="لا توجد نتائج مطابقة"
                  description="عند إنشاء حسابات الطلاب وتقديم الطلبات أو تعديل الفلاتر ستظهر سجلات الطلاب هنا."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5DEC9] text-[#4A5954]">
                        <th className="py-3 px-2 font-medium">الاسم</th>
                        <th className="py-3 px-2 font-medium">البريد والتواصل</th>
                        <th className="py-3 px-2 font-medium">الدورة</th>
                        <th className="py-3 px-2 font-medium">المعلم المسؤول</th>
                        <th className="py-3 px-2 font-medium">الحالة</th>
                        <th className="py-3 px-2 font-medium">التسجيل</th>
                        <th className="py-3 px-2 font-medium">المكتملة</th>
                        <th className="py-3 px-2 font-medium">المتبقية / الاشتراك</th>
                        <th className="py-3 px-2 font-medium">إجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DEC9]">
                      {filteredStudents.map((st) => {
                        const c = state.courses.find((x) => x.id === st.courseId);
                        const t = state.teachers.find((x) => x.uid === st.teacherId);
                        const remaining = computeRemainingSessions(st, c);
                        const expired = isMonthlySubscriptionExpired(st, c);
                        return (
                          <tr key={st.id} className="hover:bg-[#FAF7F0]">
                            <td className="py-3 px-2 font-semibold text-[#16231F]">{st.name}</td>
                            <td className="py-3 px-2 text-[#4A5954] tabular-nums" dir="ltr">
                              <span className="block">{st.email || '—'}</span>
                              <span className="block text-[11px]">{st.phone || ''}</span>
                            </td>
                            <td className="py-3 px-2 text-[#4A5954]">{c?.title || '—'}</td>
                            <td className="py-3 px-2 text-[#4A5954]">{t?.name || 'غير معين'}</td>
                            <td className="py-3 px-2">
                              <span className="font-medium text-[#0E3B2E]">
                                {getEnrollmentStatusLabel(st.status)}
                              </span>
                            </td>
                            <td className="py-3 px-2 tabular-nums text-[#4A5954]">{st.joinedAt}</td>
                            <td className="py-3 px-2 tabular-nums font-semibold text-[#0E3B2E]">
                              {st.completedSessions}
                            </td>
                            <td className="py-3 px-2 tabular-nums">
                              {c?.billingType === 'monthly' ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-medium ${
                                    expired ? 'text-[#9B2C2C]' : 'text-[#0E3B2E]'
                                  }`}
                                >
                                  {expired && <AlertTriangle className="w-3 h-3" />}
                                  <span>
                                    {st.subscriptionEndDate
                                      ? `${expired ? 'منتهي' : 'حتى'} ${st.subscriptionEndDate}`
                                      : 'شهري'}
                                  </span>
                                </span>
                              ) : (
                                <span className="font-semibold text-[#936E2A]">
                                  {remaining} من {st.totalPlannedSessions}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-2">
                              <button
                                type="button"
                                onClick={() => setSelectedStudentUid(st.uid)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#E5DEC9] text-[#0E3B2E] rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>التفاصيل</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. TEACHERS */}
          {activeTab === 'teachers' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">إدارة المعلمين</h2>
                <button
                  type="button"
                  onClick={() => {
                    setReportFocusStudent(null);
                    setActiveReportType('teachers');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة كشف المعلمين والأداء</span>
                </button>
              </div>
              {state.teachers.length === 0 ? (
                <EmptyState
                  title="لا يوجد معلمون بعد"
                  description="تظهر هنا ملفات المعلمين فور تقديم طلب الانضمام من بوابة المعلمين."
                />
              ) : (
                <div className="space-y-3">
                  {state.teachers.map((t) => {
                    const perf = computeTeacherPerformance(t.uid, state);
                    return (
                      <div
                        key={t.uid}
                        className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="font-semibold text-sm text-[#0E3B2E]">{t.name}</p>
                          <p className="text-xs text-[#4A5954]">
                            {t.qualification} · خبرة {t.experienceYears} سنوات ·{' '}
                            <strong>{getTeacherStatusLabel(t.status)}</strong>
                          </p>
                          <p className="text-xs text-[#936E2A] tabular-nums">
                            الطلاب المسندون: {perf.assignedStudentsCount} · الحصص المكتملة:{' '}
                            {perf.completedSessionsCount} · نسبة الحضور: {perf.attendanceRate}%
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedTeacherUid(t.uid)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E5DEC9] text-xs font-medium text-[#0E3B2E] rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>الملف والأداء والجدول</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={async () => {
                              setBusyAction(true);
                              const res = await adminToggleTeacherStatus(t.uid, t.status);
                              setBusyAction(false);
                              if (res.ok) notify('تم تحديث حالة المعلم.');
                              else notify(res.error || 'تعذر التحديث.', 'error');
                            }}
                            className="px-3.5 py-2 bg-white border border-[#E5DEC9] text-xs font-medium text-[#16231F] rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                          >
                            {t.status === 'active' ? 'إيقاف مؤقت' : 'تفعيل'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. COURSES (Editable Description, Price, Sessions Count, Status) */}
          {activeTab === 'courses' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  إدارة الدورات المعتمدة والأسعار
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setReportFocusStudent(null);
                    setActiveReportType('courses');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة كشف الدورات</span>
                </button>
              </div>
              <div className="space-y-5">
                {state.courses.map((c) => {
                  const count = state.students.filter((s) => s.courseId === c.id).length;
                  const priceVal = coursePriceDrafts[c.id] ?? c.priceEgp;
                  const summaryVal = courseSummaryDrafts[c.id] ?? c.sessionsSummary;
                  const sessionsVal = courseSessionsDrafts[c.id] ?? c.totalSessions ?? 10;
                  const subtitleVal = courseSubtitleDrafts[c.id] ?? c.subtitle;
                  const descVal = courseDescDrafts[c.id] ?? c.description;
                  const statusVal = courseStatusDrafts[c.id] ?? c.status;

                  return (
                    <div
                      key={c.id}
                      className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="font-editorial text-xl font-bold text-[#0E3B2E]">
                            {c.title}
                          </h3>
                          <p className="text-xs text-[#4A5954] mt-0.5">
                            {c.priceLabel} · <strong>{getCourseStatusLabel(statusVal)}</strong>
                          </p>
                        </div>
                        <span className="text-xs text-[#16231F] tabular-nums">
                          الطلاب المسجلون: <strong className="text-[#0E3B2E]">{count}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`price-${c.id}`}
                            className="block text-xs text-[#4A5954] mb-1"
                          >
                            السعر (جنيه مصري)
                          </label>
                          <input
                            id={`price-${c.id}`}
                            type="number"
                            min={0}
                            max={100000}
                            value={priceVal}
                            onChange={(e) =>
                              setCoursePriceDrafts((p) => ({
                                ...p,
                                [c.id]: Number(e.target.value),
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                          />
                        </div>

                        {c.billingType === 'package' && (
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`sess-${c.id}`}
                              className="block text-xs text-[#4A5954] mb-1"
                            >
                              عدد الحصص
                            </label>
                            <input
                              id={`sess-${c.id}`}
                              type="number"
                              min={1}
                              max={200}
                              value={sessionsVal}
                              onChange={(e) =>
                                setCourseSessionsDrafts((s) => ({
                                  ...s,
                                  [c.id]: Number(e.target.value),
                                }))
                              }
                              className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                            />
                          </div>
                        )}

                        <div className={c.billingType === 'package' ? 'sm:col-span-4' : 'sm:col-span-6'}>
                          <label
                            htmlFor={`sum-${c.id}`}
                            className="block text-xs text-[#4A5954] mb-1"
                          >
                            ملخص الحصص / الاشتراك
                          </label>
                          <input
                            id={`sum-${c.id}`}
                            type="text"
                            value={summaryVal}
                            onChange={(e) =>
                              setCourseSummaryDrafts((s) => ({
                                ...s,
                                [c.id]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`status-${c.id}`}
                            className="block text-xs text-[#4A5954] mb-1"
                          >
                            حالة الدورة
                          </label>
                          <select
                            id={`status-${c.id}`}
                            value={statusVal}
                            onChange={(e) =>
                              setCourseStatusDrafts((s) => ({
                                ...s,
                                [c.id]: e.target.value as CourseStatus,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                          >
                            <option value="active">متاحة للتسجيل</option>
                            <option value="inactive">موقوفة مؤقتًا</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label
                            htmlFor={`sub-${c.id}`}
                            className="block text-xs text-[#4A5954] mb-1"
                          >
                            العنوان الفرعي للدورة
                          </label>
                          <input
                            id={`sub-${c.id}`}
                            type="text"
                            value={subtitleVal}
                            onChange={(e) =>
                              setCourseSubtitleDrafts((s) => ({ ...s, [c.id]: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`desc-${c.id}`}
                            className="block text-xs text-[#4A5954] mb-1"
                          >
                            وصف الدورة
                          </label>
                          <textarea
                            id={`desc-${c.id}`}
                            rows={2}
                            value={descVal}
                            onChange={(e) =>
                              setCourseDescDrafts((s) => ({ ...s, [c.id]: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={async () => {
                            setBusyAction(true);
                            const res = await adminUpdateCourse({
                              ...c,
                              priceEgp: priceVal,
                              sessionsSummary: summaryVal,
                              totalSessions: c.billingType === 'monthly' ? null : sessionsVal,
                              subtitle: subtitleVal,
                              description: descVal,
                              status: statusVal,
                            });
                            setBusyAction(false);
                            if (res.ok) notify(`تم تحديث بيانات وحالة دورة «${c.title}».`);
                            else notify(res.error || 'تعذر حفظ التعديل.', 'error');
                          }}
                          className="inline-flex items-center gap-1.5 py-2 px-5 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>حفظ التعديلات</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. CLASSROOMS (Individual & Group + Internal Room Links) */}
          {activeTab === 'rooms' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  إدارة الفصول الفردية والجماعية
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateRoomModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء فصل فردي أو جماعي</span>
                </button>
              </div>

              {state.sessions.length === 0 ? (
                <EmptyState
                  title="لا توجد فصول منشأة بعد"
                  description="أنشئ فصلًا فرديًا أو جماعيًا مباشرة أو اعتمد طلب التحاق طالب."
                />
              ) : (
                <div className="space-y-3">
                  {state.sessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#0E3B2E]">{s.title}</span>
                          <span className="text-[11px] font-semibold text-[#936E2A]">
                            ({getClassTypeLabel(s.classType)})
                          </span>
                        </div>
                        <p className="text-xs text-[#4A5954]">
                          {s.courseTitle} · المعلم: {s.teacherName} · الطلاب: {s.studentNames.join('، ')}
                        </p>
                        <p className="text-xs text-[#4A5954] tabular-nums">
                          {s.sessionDate} · {s.startTime} (القاهرة) · {s.durationMinutes} دقيقة · غرفة{' '}
                          {s.roomCode}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void copyRoomLink(s.roomCode)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-xs rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ الرابط</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('classroom', { roomCode: s.roomCode })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0E3B2E] text-[#FAF7F0] text-xs rounded-lg hover:bg-[#145340] cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>فتح القاعة</span>
                        </button>
                        <select
                          aria-label={`حالة حصة ${s.title}`}
                          value={s.status}
                          onChange={async (e) => {
                            const next = e.target.value as SessionStatus;
                            const res = await setSessionStatus(s.id, next);
                            if (res.ok) notify(`تم تحديث حالة الحصة إلى ${getSessionStatusLabel(next)}`);
                            else notify(res.error || 'تعذر التحديث', 'error');
                          }}
                          className="px-2.5 py-1.5 bg-white border border-[#E5DEC9] text-xs rounded-lg"
                        >
                          <option value="scheduled">مجدولة</option>
                          <option value="live">مباشرة الآن</option>
                          <option value="completed">مكتملة</option>
                          <option value="cancelled">ملغاة</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. SCHEDULES */}
          {activeTab === 'schedules' && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                الجدول العام وجدولة حصص جديدة
              </h2>

              {state.classrooms.length > 0 && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!schedClassroomId) return;
                    setBusyAction(true);
                    const res = await adminScheduleLesson({
                      classroomId: schedClassroomId,
                      title: schedTitle,
                      sessionDate: schedDate,
                      startTime: schedTime,
                      durationMinutes: schedDuration,
                    });
                    setBusyAction(false);
                    if (res.ok) notify('تمت جدولة الحصة الجديدة بنجاح بتوقيت القاهرة.');
                    else notify(res.error || 'تعذر جدولة الحصة.', 'error');
                  }}
                  className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-3 text-xs"
                >
                  <p className="font-semibold text-[#0E3B2E]">إضافة حصة مجدولة لفصل قائم</p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-4">
                      <label htmlFor="sch-room" className="block text-[#4A5954] mb-1">
                        الفصل
                      </label>
                      <select
                        id="sch-room"
                        value={schedClassroomId}
                        onChange={(e) => setSchedClassroomId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E5DEC9] rounded-lg"
                      >
                        {state.classrooms.map((rm) => (
                          <option key={rm.id} value={rm.id}>
                            {rm.title} ({rm.roomCode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor="sch-title" className="block text-[#4A5954] mb-1">
                        عنوان الحصة
                      </label>
                      <input
                        id="sch-title"
                        type="text"
                        value={schedTitle}
                        onChange={(e) => setSchedTitle(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="sch-date" className="block text-[#4A5954] mb-1">
                        التاريخ (القاهرة)
                      </label>
                      <input
                        id="sch-date"
                        type="date"
                        value={schedDate}
                        onChange={(e) => setSchedDate(e.target.value)}
                        className="w-full px-2 py-2 bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label htmlFor="sch-time" className="block text-[#4A5954] mb-1">
                        الوقت
                      </label>
                      <input
                        id="sch-time"
                        type="time"
                        value={schedTime}
                        onChange={(e) => setSchedTime(e.target.value)}
                        className="w-full px-2 py-2 bg-white border border-[#E5DEC9] rounded-lg tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="w-full py-2 px-3 bg-[#0E3B2E] text-[#FAF7F0] font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                      >
                        إضافة للجدول
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {state.sessions.length === 0 ? (
                <EmptyState
                  title="الجدول فارغ حاليًا"
                  description="تُضاف المواعيد إلى الجدول العام عند تسكين الطلاب أو إنشاء فصول."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5DEC9] text-[#4A5954]">
                        <th className="py-3 px-2 font-medium">التاريخ والوقت (القاهرة)</th>
                        <th className="py-3 px-2 font-medium">الحصة والنوع</th>
                        <th className="py-3 px-2 font-medium">المعلم</th>
                        <th className="py-3 px-2 font-medium">الطلاب</th>
                        <th className="py-3 px-2 font-medium">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DEC9]">
                      {state.sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-2 tabular-nums">
                            {s.sessionDate} · {s.startTime} ({s.durationMinutes} د)
                          </td>
                          <td className="py-3 px-2">
                            <span className="font-semibold text-[#0E3B2E]">{s.title}</span>
                            <span className="block text-[11px] text-[#4A5954]">
                              {s.courseTitle} · {getClassTypeLabel(s.classType)}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-[#4A5954]">{s.teacherName}</td>
                          <td className="py-3 px-2 text-[#4A5954]">{s.studentNames.join('، ')}</td>
                          <td className="py-3 px-2 font-medium text-[#0E3B2E]">
                            {getSessionStatusLabel(s.status)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 7. ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">سجل الحضور والغياب</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex gap-1 bg-[#F2ECE0] p-1 rounded-lg">
                    {[
                      { id: 'all', label: 'الكل' },
                      { id: 'present', label: 'حاضر' },
                      { id: 'late', label: 'متأخر' },
                      { id: 'excused', label: 'معتذر' },
                      { id: 'absent', label: 'غائب' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAttendanceFilter(f.id)}
                        className={`px-3 py-1.5 text-xs rounded-md cursor-pointer ${
                          attendanceFilter === f.id
                            ? 'bg-[#0E3B2E] text-[#FAF7F0]'
                            : 'text-[#4A5954]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReportFocusStudent(null);
                      setActiveReportType('attendance');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>طباعة السجل</span>
                  </button>
                </div>
              </div>
              {state.attendance.length === 0 ? (
                <p className="text-sm text-[#4A5954]">لم يُسجل حضور في قاعدة البيانات بعد.</p>
              ) : (
                <div className="divide-y divide-[#E5DEC9]">
                  {state.attendance
                    .filter((a) => attendanceFilter === 'all' || a.status === attendanceFilter)
                    .map((att) => (
                      <div key={att.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <div>
                          <p className="font-medium text-[#16231F]">{att.studentName}</p>
                          <p className="text-xs text-[#4A5954] tabular-nums">
                            {att.courseTitle} · {att.teacherName || 'المعلم'} · {att.dateLabel}
                          </p>
                          {att.note && <p className="text-xs text-[#936E2A] mt-0.5">{att.note}</p>}
                        </div>
                        <span className="text-xs font-semibold text-[#0E3B2E]">
                          {getAttendanceStatusLabel(att.status)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 8. 6 OFFICIAL PRINTABLE REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                  التقارير الستة الرسمية القابلة للطباعة (PDF)
                </h2>
                <p className="text-xs text-[#4A5954] mt-1">
                  اختر أي تقرير لعرضه بتنسيق الطباعة الرسمي وحفظه كملف PDF أو طباعته مباشرة.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    type: 'students' as OfficialReportType,
                    title: '١. كشف الطلاب',
                    desc: 'الأسماء وبيانات التواصل والدورات والمعلمين والحصص.',
                    count: `${state.students.length} طالب`,
                  },
                  {
                    type: 'teachers' as OfficialReportType,
                    title: '٢. كشف المعلمين والأداء',
                    desc: 'المؤهلات، الإجازات، الطلاب المسندون، ونسب الحضور.',
                    count: `${state.teachers.length} معلم`,
                  },
                  {
                    type: 'attendance' as OfficialReportType,
                    title: '٣. تقرير الحضور والغياب',
                    desc: 'سجل الحضور والتأخير والغياب والاعتذار مع الملاحظات.',
                    count: `${state.attendance.length} سجل`,
                  },
                  {
                    type: 'courses' as OfficialReportType,
                    title: '٤. تقرير الدورات المعتمدة',
                    desc: 'الدورات الثلاث، الأسعار الحالية، الحالة، والملتحقين.',
                    count: `${state.courses.length} دورات`,
                  },
                  {
                    type: 'progress' as OfficialReportType,
                    title: '٥. تقرير تقدم الطلاب',
                    desc: 'آخر ورد قرآني وتقييمات وملاحظات المعلمين لكل طالب.',
                    count: `${state.recitationNotes.length} تقييم`,
                  },
                  {
                    type: 'sessions_balance' as OfficialReportType,
                    title: '٦. الحصص المكتملة والمتبقية',
                    desc: 'أرصدة الباقات والتمديدات الإدارية واشتراكات التجويد.',
                    count: `${state.sessions.length} حصة`,
                  },
                ].map((rep) => (
                  <div
                    key={rep.type}
                    className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-editorial text-lg font-bold text-[#0E3B2E]">
                          {rep.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-[#936E2A] tabular-nums">
                          {rep.count}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A5954] leading-relaxed">{rep.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReportFocusStudent(null);
                        setActiveReportType(rep.type);
                      }}
                      className="inline-flex items-center justify-center gap-2 py-2 px-4 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>معاينة وطباعة / PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">إدارة الإعلانات</h2>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!annTitle.trim() || !annBody.trim()) return;
                  setBusyAction(true);
                  const res = await adminCreateAnnouncement({
                    title: annTitle.trim(),
                    body: annBody.trim(),
                    audience: annAudience,
                    active: true,
                  });
                  setBusyAction(false);
                  if (res.ok) {
                    setAnnTitle('');
                    setAnnBody('');
                    notify('تم نشر الإعلان في قاعدة البيانات.');
                  } else {
                    notify(res.error || 'تعذر نشر الإعلان.', 'error');
                  }
                }}
                className="p-5 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl space-y-3"
              >
                <input
                  type="text"
                  placeholder="عنوان الإعلان"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5DEC9] rounded-lg"
                />
                <textarea
                  rows={2}
                  placeholder="نص الإعلان..."
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5DEC9] rounded-lg"
                />
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={annAudience}
                    onChange={(e) =>
                      setAnnAudience(e.target.value as 'الجميع' | 'الطلاب' | 'المعلمون')
                    }
                    className="px-3 py-2 text-xs bg-white border border-[#E5DEC9] rounded-lg"
                  >
                    <option value="الجميع">الجميع</option>
                    <option value="الطلاب">الطلاب فقط</option>
                    <option value="المعلمون">المعلمون فقط</option>
                  </select>
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg cursor-pointer"
                  >
                    نشر الإعلان
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {state.announcements.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 border border-[#E5DEC9] rounded-xl flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#0E3B2E]">{a.title}</p>
                      <p className="text-xs text-[#4A5954] mt-1">{a.body}</p>
                      <p className="text-[11px] text-[#936E2A] mt-1 tabular-nums">
                        الفئة: {a.audience} · {a.publishedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void adminToggleAnnouncement(a.id, !a.active)}
                      className="px-3 py-1.5 text-xs border border-[#E5DEC9] rounded-lg cursor-pointer shrink-0"
                    >
                      {a.active ? 'إخفاء' : 'تفعيل'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. ACTIVITY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                سجل النشاط الأكاديمي
              </h2>
              {state.activityLogs.length === 0 ? (
                <p className="text-sm text-[#4A5954]">لا توجد سجلات نشاط مسجلة بعد.</p>
              ) : (
                <div className="divide-y divide-[#E5DEC9]">
                  {state.activityLogs.map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#0E3B2E]">{log.action}</p>
                        <p className="text-[#4A5954]">
                          {log.details || log.targetId} · ({log.targetCollection})
                        </p>
                      </div>
                      <span className="text-[#936E2A] tabular-nums">{log.createdAtLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                إعدادات الأكاديمية
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#16231F] mb-1">
                    اسم الأكاديمية
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.academyName}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, academyName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16231F] mb-1">
                    نص سياسة القبول
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.reviewPolicyText}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, reviewPolicyText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg"
                  />
                </div>
                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.enrollmentOpen}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, enrollmentOpen: e.target.checked }))
                      }
                      className="accent-[#0E3B2E]"
                    />
                    <span>فتح باب تقديم الطلاب</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.teacherApplicationsOpen}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          teacherApplicationsOpen: e.target.checked,
                        }))
                      }
                      className="accent-[#0E3B2E]"
                    />
                    <span>فتح باب تقديم المعلمين</span>
                  </label>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={async () => {
                      setBusyAction(true);
                      const res = await adminUpdateSettings(settingsDraft);
                      setBusyAction(false);
                      if (res.ok) notify('تم حفظ إعدادات الأكاديمية في Firestore.');
                      else notify(res.error || 'تعذر حفظ الإعدادات.', 'error');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
                  >
                    {busyAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>حفظ الإعدادات</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <StudentDetailsModal
          student={selectedStudent}
          state={state}
          busy={busyAction}
          onGrantExtra={async (studentUid, additionalSessions, reason) => {
            setBusyAction(true);
            const res = await adminGrantExtraSessions({
              studentUid,
              additionalSessions,
              reason,
            });
            setBusyAction(false);
            if (res.ok) notify(`تم تمديد الحصص المعتمدة (+${additionalSessions}) وتسجيل السبب.`);
            else notify(res.error || 'تعذر التمديد.', 'error');
          }}
          onRenewMonthly={async (studentUid) => {
            setBusyAction(true);
            const res = await adminRenewMonthlySubscription(studentUid, 1);
            setBusyAction(false);
            if (res.ok) notify('تم تجديد الاشتراك الشهري لدورة تصحيح التجويد لمدة شهر.');
            else notify(res.error || 'تعذر التجديد.', 'error');
          }}
          onPrintStudent={() => {
            setReportFocusStudent(selectedStudent);
            setActiveReportType('student_card');
          }}
          onClose={() => setSelectedStudentUid(null)}
        />
      )}

      {/* Teacher Details Modal */}
      {selectedTeacher && (
        <TeacherDetailsModal
          teacher={selectedTeacher}
          state={state}
          busy={busyAction}
          onSetStatus={async (teacherUid, status: TeacherProfile['status']) => {
            setBusyAction(true);
            const res =
              status === 'active'
                ? await adminApproveTeacher(teacherUid)
                : status === 'rejected'
                ? await adminRejectTeacher(teacherUid)
                : await adminToggleTeacherStatus(teacherUid, 'active');
            setBusyAction(false);
            if (res.ok) notify('تم تحديث حالة المعلم بنجاح.');
            else notify(res.error || 'تعذر تحديث الحالة.', 'error');
          }}
          onClose={() => setSelectedTeacherUid(null)}
        />
      )}

      {/* Create Individual / Group Classroom Modal */}
      {showCreateRoomModal && (
        <CreateClassroomModal
          state={state}
          busy={busyAction}
          onCreate={async (payload) => {
            setBusyAction(true);
            const res = await adminCreateClassroomAndSession(payload);
            setBusyAction(false);
            if (res.ok) {
              setShowCreateRoomModal(false);
              notify('تم إنشاء الفصل وجدولة الحصة مع رابط القاعة الداخلية بنجاح.');
            } else {
              notify(res.error || 'تعذر إنشاء الفصل.', 'error');
            }
          }}
          onClose={() => setShowCreateRoomModal(false)}
        />
      )}

      {/* Official Printable Report Sheet Modal */}
      {activeReportType && (
        <PrintableReportModal
          reportType={activeReportType}
          state={state}
          focusStudent={reportFocusStudent}
          onClose={() => setActiveReportType(null)}
        />
      )}
    </div>
  );
}
