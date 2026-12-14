import {
  AcademyState,
  AttendanceStatus,
  ClassroomType,
  ClassSession,
  Course,
  CourseBillingType,
  CourseStatus,
  EnrollmentRequest,
  EnrollmentStatus,
  SessionStatus,
  StudentRecord,
  TeacherProfile,
} from '../types/academy';
import { getCairoDateISO, isCairoDateExpired } from './cairoTime';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function formatCoursePriceLabel(priceEgp: number, billingType: CourseBillingType): string {
  const safePrice = Math.max(0, Math.round(priceEgp));
  return billingType === 'monthly'
    ? `${safePrice} جنيه مصري شهريًا`
    : `${safePrice} جنيه مصري (السعر الإجمالي)`;
}

export function buildInternalClassroomLink(roomCode: string): string {
  return `?page=classroom&room=${encodeURIComponent(roomCode.trim())}`;
}

export function normalizeSessionStatus(raw: unknown): SessionStatus {
  if (raw === 'live' || raw === 'completed' || raw === 'cancelled' || raw === 'scheduled') {
    return raw;
  }
  return 'scheduled';
}

export function computeRemainingSessions(
  student: Pick<StudentRecord, 'completedSessions' | 'totalPlannedSessions'>,
  course?: Pick<Course, 'billingType' | 'totalSessions'>
): number | null {
  if (course?.billingType === 'monthly') return null;
  const total = student.totalPlannedSessions || course?.totalSessions || 10;
  return Math.max(0, total - (student.completedSessions || 0));
}

export function doesSessionCountAsAttended(status: AttendanceStatus): boolean {
  return status === 'present' || status === 'late';
}

export function canCreditSessionForStudent(params: {
  student?: Pick<StudentRecord, 'uid' | 'completedSessions' | 'totalPlannedSessions'>;
  course?: Pick<Course, 'billingType'>;
  creditedStudentUids?: string[];
  attendanceStatus: AttendanceStatus;
}): { allowed: boolean; alreadyCredited: boolean; capReached: boolean; reason?: string } {
  const { student, course, creditedStudentUids = [], attendanceStatus } = params;
  if (!student) {
    return {
      allowed: false,
      alreadyCredited: false,
      capReached: false,
      reason: 'تعذر العثور على ملف الطالب.',
    };
  }
  if (creditedStudentUids.includes(student.uid)) {
    return {
      allowed: false,
      alreadyCredited: true,
      capReached: false,
      reason: 'تم احتساب هذه الحصة وتسجيل حضور هذا الطالب مسبقًا.',
    };
  }
  if (
    doesSessionCountAsAttended(attendanceStatus) &&
    course?.billingType !== 'monthly' &&
    student.completedSessions >= student.totalPlannedSessions
  ) {
    return {
      allowed: false,
      alreadyCredited: false,
      capReached: true,
      reason: `أكمل الطالب رصيده المعتمد (${student.totalPlannedSessions} حصص). يلزم تعديل إداري مسجل لزيادة الحصص المعتمدة قبل احتساب حصة إضافية.`,
    };
  }
  return { allowed: true, alreadyCredited: false, capReached: false };
}

export function isMonthlySubscriptionExpired(
  student?: Pick<StudentRecord, 'subscriptionEndDate'>,
  course?: Pick<Course, 'billingType'>,
  todayCairoISO?: string
): boolean {
  if (course?.billingType !== 'monthly') return false;
  return isCairoDateExpired(student?.subscriptionEndDate, todayCairoISO);
}

export function isSessionForTeacherToday(
  session: Pick<ClassSession, 'sessionDate'>,
  todayCairoISO?: string
): boolean {
  const today = todayCairoISO || getCairoDateISO();
  return session.sessionDate === today;
}

export function validateStudentApplication(input: {
  studentName: string;
  email: string;
  phone: string;
  courseId: string;
  preferredTime: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.studentName.trim().length < 3 || input.studentName.trim().length > 120) {
    errors.studentName = 'يرجى إدخال الاسم الثلاثي أو الكامل بشكل صحيح (3 - 120 حرفًا).';
  }
  if (!validateEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (input.phone.trim().length < 8 || input.phone.trim().length > 32) {
    errors.phone = 'يرجى إدخال رقم هاتف صحيح للتواصل.';
  }
  if (!input.courseId) {
    errors.courseId = 'يرجى اختيار الدورة المطلوبة.';
  }
  if (input.preferredTime.trim().length < 2) {
    errors.preferredTime = 'يرجى تحديد الفترة الزمنية المناسبة.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateTeacherApplication(input: {
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  ijazahDetails: string;
  experienceYears: number;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 3 || input.fullName.trim().length > 120) {
    errors.fullName = 'يرجى إدخال الاسم الكامل (3 - 120 حرفًا).';
  }
  if (!validateEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (input.phone.trim().length < 8 || input.phone.trim().length > 32) {
    errors.phone = 'يرجى إدخال رقم هاتف صحيح.';
  }
  if (input.qualification.trim().length < 4 || input.qualification.trim().length > 200) {
    errors.qualification = 'يرجى كتابة المؤهل العلمي.';
  }
  if (input.ijazahDetails.trim().length < 4 || input.ijazahDetails.trim().length > 300) {
    errors.ijazahDetails = 'يرجى توضيح الإجازة أو الخبرة القرآنية.';
  }
  if (Number.isNaN(input.experienceYears) || input.experienceYears < 0 || input.experienceYears > 70) {
    errors.experienceYears = 'يرجى إدخال عدد سنوات خبرة صحيح (0 - 70).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactForm(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'يرجى إدخال الاسم.';
  }
  if (!validateEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (input.subject.trim().length < 3) {
    errors.subject = 'يرجى كتابة موضوع الرسالة.';
  }
  if (input.message.trim().length < 10) {
    errors.message = 'يرجى كتابة تفاصيل الاستفسار (10 أحرف على الأقل).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  pending: 'قيد المراجعة',
  approved: 'مقبول',
  rejected: 'مرفوض',
  active: 'نشط ومنتظم',
  completed: 'مكتمل',
  suspended: 'موقوف مؤقتًا',
};

export const TEACHER_STATUS_LABELS: Record<TeacherProfile['status'], string> = {
  pending: 'قيد المراجعة',
  active: 'نشط',
  rejected: 'مرفوض',
  suspended: 'موقوف مؤقتًا',
};

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  active: 'متاحة للتسجيل',
  inactive: 'موقوفة مؤقتًا',
};

export const CLASS_TYPE_LABELS: Record<ClassroomType, string> = {
  individual: 'فصل فردي',
  group: 'فصل جماعي',
};

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: 'مجدولة',
  live: 'مباشرة الآن',
  completed: 'مكتملة',
  cancelled: 'ملغاة',
};

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: 'حاضر',
  late: 'متأخر',
  absent: 'غائب',
  excused: 'معتذر',
};

export function getEnrollmentStatusLabel(status: EnrollmentStatus): string {
  return ENROLLMENT_STATUS_LABELS[status] || status;
}

export function getTeacherStatusLabel(status: TeacherProfile['status']): string {
  return TEACHER_STATUS_LABELS[status] || status;
}

export function getCourseStatusLabel(status: CourseStatus): string {
  return COURSE_STATUS_LABELS[status] || status;
}

export function getClassTypeLabel(type: ClassroomType): string {
  return CLASS_TYPE_LABELS[type] || type;
}

export function getSessionStatusLabel(status: SessionStatus): string {
  return SESSION_STATUS_LABELS[status] || status;
}

export function getAttendanceStatusLabel(status: AttendanceStatus): string {
  return ATTENDANCE_STATUS_LABELS[status] || status;
}

export function canStudentEnterClassroom(params: {
  enrollment?: EnrollmentRequest;
  student?: StudentRecord;
  session?: ClassSession;
}): boolean {
  const { enrollment, student, session } = params;
  if (!student || !session) return false;
  if (!student.teacherId) return false;
  if (student.status !== 'approved' && student.status !== 'active') return false;
  if (enrollment && enrollment.status !== 'approved' && enrollment.status !== 'active') {
    return false;
  }
  const isParticipant =
    session.studentId === student.uid || session.studentUids.includes(student.uid);
  if (!isParticipant) return false;
  return session.status !== 'cancelled';
}

export const STUDENT_JOURNEY_STEPS = [
  'زيارة الموقع',
  'إنشاء الحساب',
  'اختيار الدورة',
  'تقديم طلب الالتحاق',
  'انتظار موافقة الإدارة',
  'تعيين المعلم والجدول',
  'الاستعداد للحصة',
  'دخول الفصل',
  'متابعة التقدم',
] as const;

export const TEACHER_JOURNEY_STEPS = [
  'التقديم',
  'إدخال البيانات والمؤهلات',
  'انتظار موافقة الإدارة',
  'تفعيل الحساب',
  'الاطلاع على الطلاب',
  'الجدول',
  'الفصل المباشر',
  'تسجيل الحضور',
  'تسجيل ملاحظات التلاوة',
] as const;

export function getStudentJourneyStepIndex(params: {
  hasAccount: boolean;
  request?: EnrollmentRequest;
  student?: StudentRecord;
  sessions: ClassSession[];
  notesCount: number;
}): number {
  if (!params.hasAccount) return 0;
  if (!params.request && !params.student) return 2;
  if (params.request && params.request.status === 'pending') return 4;
  if (params.request && params.request.status === 'rejected') return 3;
  if (
    params.student &&
    (params.student.status === 'approved' ||
      params.student.status === 'active' ||
      params.student.status === 'completed')
  ) {
    const studentSessions = params.sessions.filter(
      (s) => s.studentId === params.student!.uid || s.studentUids.includes(params.student!.uid)
    );
    const hasCompletedOrNotes = params.student.completedSessions > 0 || params.notesCount > 0;
    const prepReady = studentSessions.some((s) => s.prepChecklistDone);
    const activeSession = studentSessions.some((s) => s.status === 'live');
    if (hasCompletedOrNotes) return 8;
    if (activeSession) return 7;
    if (prepReady) return 6;
    return 5;
  }
  return 4;
}

export function getTeacherJourneyStepIndex(params: {
  teacher?: TeacherProfile;
  sessionsCount: number;
  notesCount: number;
}): number {
  if (!params.teacher) return 0;
  if (params.teacher.status === 'pending' || params.teacher.status === 'rejected') {
    return 2;
  }
  if (params.teacher.status === 'active') {
    if (params.notesCount > 0) return 8;
    if (params.sessionsCount > 0) return 5;
    return 3;
  }
  return 2;
}

export function getCourseBySlug(courses: Course[], slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug || c.id === slug);
}

export function computeTeacherPerformance(teacherUid: string, state: AcademyState) {
  const assignedStudents = state.students.filter((s) => s.teacherId === teacherUid);
  const teacherSessions = state.sessions.filter((s) => s.teacherId === teacherUid);
  const completedSessionsCount = teacherSessions.filter((s) => s.status === 'completed').length;
  const scheduledSessionsCount = teacherSessions.filter(
    (s) => s.status === 'scheduled' || s.status === 'live'
  ).length;
  const teacherAtt = state.attendance.filter((a) => a.teacherId === teacherUid);
  const presentCount = teacherAtt.filter((a) => a.status === 'present').length;
  const lateCount = teacherAtt.filter((a) => a.status === 'late').length;
  const absentCount = teacherAtt.filter((a) => a.status === 'absent').length;
  const excusedCount = teacherAtt.filter((a) => a.status === 'excused').length;
  const notesCount = state.recitationNotes.filter((n) => n.teacherId === teacherUid).length;
  const attendanceRate =
    teacherAtt.length > 0
      ? Math.round(((presentCount + lateCount) / teacherAtt.length) * 100)
      : 0;

  return {
    assignedStudentsCount: assignedStudents.length,
    totalSessionsCount: teacherSessions.length,
    completedSessionsCount,
    scheduledSessionsCount,
    presentCount,
    lateCount,
    absentCount,
    excusedCount,
    notesCount,
    attendanceRate,
  };
}

export function computeAcademyMetrics(state: AcademyState) {
  const pendingEnrollmentCount = state.enrollmentRequests.filter(
    (r) => r.status === 'pending'
  ).length;
  const pendingTeacherCount = state.teachers.filter((t) => t.status === 'pending').length;
  const activeTeachersCount = state.teachers.filter((t) => t.status === 'active').length;
  const upcomingSessionsCount = state.sessions.filter(
    (s) => s.status === 'scheduled' || s.status === 'live'
  ).length;
  const presentOrLateAttendance = state.attendance.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const attendanceRate =
    state.attendance.length > 0
      ? Math.round((presentOrLateAttendance / state.attendance.length) * 100)
      : 0;

  return {
    totalStudents: state.students.length,
    activeTeachersCount,
    pendingRequestsTotal: pendingEnrollmentCount + pendingTeacherCount,
    pendingEnrollmentCount,
    pendingTeacherCount,
    upcomingSessionsCount,
    attendanceRate,
  };
}
