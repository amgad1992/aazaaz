export type UserRole = 'visitor' | 'student' | 'teacher' | 'admin';

export type PageRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'course-detail'
  | 'teachers'
  | 'quran'
  | 'contact'
  | 'login'
  | 'register'
  | 'student-apply'
  | 'teacher-apply'
  | 'student-portal'
  | 'teacher-portal'
  | 'admin-portal'
  | 'classroom';

export type CourseBillingType = 'package' | 'monthly';
export type CourseStatus = 'active' | 'inactive';

export type EnrollmentStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'active'
  | 'completed'
  | 'suspended';

export interface CourseSyllabusUnit {
  number: string;
  title: string;
  summary: string;
}

export interface Course {
  id: string;
  slug: 'noor-al-bayan' | 'tuhfat-al-atfal' | 'tajweed-correction';
  title: string;
  subtitle: string;
  category: 'تأسيس' | 'متون التجويد' | 'تلاوة وتطبيق';
  level: string;
  priceEgp: number;
  billingType: CourseBillingType;
  priceLabel: string;
  sessionsSummary: string;
  totalSessions: number | null;
  sessionDurationMinutes: number;
  status: CourseStatus;
  imageUrl: string;
  description: string;
  outcomes: string[];
  syllabus: CourseSyllabusUnit[];
  enrollmentNotice: string;
}

export interface TeacherProfile {
  id: string;
  uid: string;
  name: string;
  email?: string;
  phone?: string;
  title: string;
  qualification: string;
  ijazah: string;
  experienceYears: number;
  preferredTrack: string;
  specialties: string[];
  bio: string;
  availableDays: string[];
  recitationNote?: string;
  status: 'pending' | 'active' | 'rejected' | 'suspended';
  studentsCount: number;
  createdAtLabel?: string;
}

export type ClassroomType = 'individual' | 'group';

export interface EnrollmentRequest {
  id: string;
  studentUid: string;
  studentName: string;
  email?: string;
  phone?: string;
  ageGroup: string;
  currentLevel: string;
  courseId: string;
  courseTitle: string;
  preferredTime: string;
  notes: string;
  status: EnrollmentStatus;
  assignedTeacherId?: string;
  assignedTeacherName?: string;
  assignedSchedule?: string;
  assignedClassType?: ClassroomType;
  reviewedNote?: string;
  createdAt: string;
}

export interface TeacherApplication {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  ijazahDetails: string;
  experienceYears: number;
  preferredTrack: string;
  recitationNote: string;
  status: 'pending' | 'active' | 'rejected' | 'suspended';
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  uid: string;
  name: string;
  email?: string;
  phone?: string;
  ageGroup?: string;
  currentLevel?: string;
  courseId: string;
  teacherId: string;
  scheduleLabel: string;
  completedSessions: number;
  totalPlannedSessions: number;
  extraSessionsGranted?: number;
  extraSessionsReason?: string;
  subscriptionStartDate?: string;
  subscriptionEndDate?: string;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'suspended';
  joinedAt: string;
}

export interface ClassroomRecord {
  id: string;
  title: string;
  classType: ClassroomType;
  enrollmentId: string;
  courseId: string;
  courseTitle: string;
  studentUid: string;
  studentName: string;
  studentUids: string[];
  studentNames: string[];
  teacherUid: string;
  teacherName: string;
  roomCode: string;
  roomUrl?: string;
  internalRoomPath: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
}

export type SessionStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';

export interface ClassSession {
  id: string;
  title: string;
  classroomId: string;
  classType: ClassroomType;
  enrollmentId?: string;
  studentId: string;
  studentName: string;
  studentUids: string[];
  studentNames: string[];
  teacherId: string;
  teacherName: string;
  courseId: string;
  courseTitle: string;
  sessionDate: string;
  startTime: string;
  durationMinutes: number;
  dayLabel: string;
  timeLabel: string;
  roomCode: string;
  roomUrl?: string;
  internalRoomPath: string;
  creditedStudentUids: string[];
  status: SessionStatus;
  prepChecklistDone: boolean;
}

export interface ScheduleRecord {
  id: string;
  enrollmentId?: string;
  studentUid: string;
  studentName?: string;
  teacherUid: string;
  teacherName?: string;
  courseId: string;
  courseTitle?: string;
  scheduleLabel: string;
  active: boolean;
}

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'excused';

export interface AttendanceRecord {
  id: string;
  lessonId: string;
  classroomId?: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName?: string;
  courseTitle: string;
  dateLabel: string;
  status: AttendanceStatus;
  note?: string;
}

export interface StudentProgressRecord {
  studentUid: string;
  teacherUid: string;
  courseId: string;
  completedSessions: number;
  totalPlannedSessions: number;
  extraSessionsGranted?: number;
  extraSessionsReason?: string;
  subscriptionStartDate?: string;
  subscriptionEndDate?: string;
  lastSurah?: string;
}

export interface RecitationNote {
  id: string;
  lessonId?: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  surahAndAyah: string;
  rating: 'ممتاز' | 'جيد جدًا' | 'يحتاج مراجعة';
  note: string;
  dateLabel: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'الجميع' | 'الطلاب' | 'المعلمون';
  publishedAt: string;
  active: boolean;
}

export interface AcademySettings {
  academyName: string;
  tagline: string;
  enrollmentOpen: boolean;
  teacherApplicationsOpen: boolean;
  reviewPolicyText: string;
  contactEmail: string;
  contactPhone: string;
  workingHours: string;
}

export interface ActivityLogRecord {
  id: string;
  actorUid: string;
  actorRole: 'student' | 'teacher' | 'admin';
  action: string;
  targetCollection: string;
  targetId: string;
  details?: string;
  createdAtLabel: string;
}

export interface AuthSession {
  uid: string | null;
  role: UserRole;
  name: string;
  email: string;
  emailVerified: boolean;
  authReady: boolean;
  linkedStudentId?: string;
  linkedTeacherId?: string;
}

export interface AcademyState {
  courses: Course[];
  teachers: TeacherProfile[];
  students: StudentRecord[];
  enrollmentRequests: EnrollmentRequest[];
  classrooms: ClassroomRecord[];
  schedules: ScheduleRecord[];
  sessions: ClassSession[];
  attendance: AttendanceRecord[];
  studentProgress: StudentProgressRecord[];
  recitationNotes: RecitationNote[];
  announcements: Announcement[];
  activityLogs: ActivityLogRecord[];
  settings: AcademySettings;
  auth: AuthSession;
}
