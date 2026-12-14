import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { INITIAL_ACADEMY_STATE } from '../data/seedData';
import {
  auth,
  firebaseConfigStatusMessage,
  isFirebaseConfigured,
} from '../firebase';
import {
  academyFirebaseService,
  formatFirebaseAuthError,
} from '../services/academyService';
import {
  AcademySettings,
  AcademyState,
  Announcement,
  AttendanceStatus,
  ClassroomRecord,
  ClassroomType,
  Course,
  PageRoute,
  RecitationNote,
  SessionStatus,
  StudentRecord,
  TeacherProfile,
  UserRole,
} from '../types/academy';

interface NavigateOptions {
  courseSlug?: string;
  roomCode?: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

interface AcademyContextValue {
  state: AcademyState;
  currentRoute: PageRoute;
  selectedCourseSlug: string;
  selectedRoomCode: string;
  isLoadingData: boolean;
  coursesInitializedInDb: boolean;
  firebaseConfigured: boolean;
  firebaseStatusMessage: string;
  globalError: string;
  navigate: (route: PageRoute, options?: NavigateOptions) => void;
  refreshData: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<ActionResult>;
  registerWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'teacher';
  }) => Promise<ActionResult>;
  signInWithGoogle: (preferredRole?: 'student' | 'teacher') => Promise<ActionResult>;
  resendVerificationEmail: () => Promise<ActionResult>;
  refreshVerificationStatus: () => Promise<ActionResult>;
  logout: () => Promise<void>;
  submitStudentEnrollment: (payload: {
    studentName: string;
    email: string;
    phone: string;
    ageGroup: string;
    currentLevel: string;
    courseId: string;
    preferredTime: string;
    notes: string;
  }) => Promise<ActionResult>;
  submitTeacherApplication: (payload: {
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    ijazahDetails: string;
    experienceYears: number;
    preferredTrack: string;
    recitationNote: string;
  }) => Promise<ActionResult>;
  toggleSessionPrep: (lessonId: string) => Promise<ActionResult>;
  setSessionStatus: (lessonId: string, status: SessionStatus) => Promise<ActionResult>;
  adminSeedCanonicalCourses: () => Promise<ActionResult>;
  adminApproveEnrollment: (
    requestId: string,
    teacherId: string,
    scheduleLabel: string,
    options?: {
      classType?: ClassroomType;
      sessionDate?: string;
      startTime?: string;
      durationMinutes?: number;
    }
  ) => Promise<ActionResult>;
  adminRejectEnrollment: (requestId: string, reason: string) => Promise<ActionResult>;
  adminApproveTeacher: (teacherUid: string) => Promise<ActionResult>;
  adminRejectTeacher: (teacherUid: string) => Promise<ActionResult>;
  adminToggleTeacherStatus: (
    teacherUid: string,
    currentStatus: TeacherProfile['status']
  ) => Promise<ActionResult>;
  adminUpdateCourse: (course: Course) => Promise<ActionResult>;
  adminCreateAnnouncement: (
    payload: Omit<Announcement, 'id' | 'publishedAt'>
  ) => Promise<ActionResult>;
  adminToggleAnnouncement: (announcementId: string, nextActive: boolean) => Promise<ActionResult>;
  adminUpdateSettings: (updates: Partial<AcademySettings>) => Promise<ActionResult>;
  adminCreateClassroomAndSession: (payload: {
    title: string;
    classType: ClassroomType;
    courseId: string;
    teacherUid: string;
    studentUids: string[];
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }) => Promise<ActionResult>;
  adminScheduleLesson: (payload: {
    classroomId: string;
    title: string;
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }) => Promise<ActionResult>;
  adminGrantExtraSessions: (payload: {
    studentUid: string;
    additionalSessions: number;
    reason: string;
  }) => Promise<ActionResult>;
  adminRenewMonthlySubscription: (studentUid: string, months?: number) => Promise<ActionResult>;
  teacherLogSessionOutcome: (payload: {
    sessionId: string;
    targetStudentUid?: string;
    attendanceStatus: AttendanceStatus;
    attendanceNote?: string;
    surahAndAyah: string;
    rating: RecitationNote['rating'];
    note: string;
    markLessonCompleted?: boolean;
  }) => Promise<ActionResult>;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

function parseRouteFromLocation(): {
  route: PageRoute;
  courseSlug: string;
  roomCode: string;
} {
  if (typeof window === 'undefined') {
    return { route: 'home', courseSlug: 'noor-al-bayan', roomCode: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const pageParam = params.get('page') as PageRoute | null;
  const courseParam = params.get('course') || 'noor-al-bayan';
  const roomParam = params.get('room') || '';
  const validRoutes: PageRoute[] = [
    'home',
    'about',
    'courses',
    'course-detail',
    'teachers',
    'quran',
    'contact',
    'login',
    'register',
    'student-apply',
    'teacher-apply',
    'student-portal',
    'teacher-portal',
    'admin-portal',
    'classroom',
  ];
  if (pageParam && validRoutes.includes(pageParam)) {
    return { route: pageParam, courseSlug: courseParam, roomCode: roomParam };
  }
  return { route: 'home', courseSlug: courseParam, roomCode: roomParam };
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AcademyState>(INITIAL_ACADEMY_STATE);
  const initialLoc = useMemo(() => parseRouteFromLocation(), []);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialLoc.route);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string>(initialLoc.courseSlug);
  const [selectedRoomCode, setSelectedRoomCode] = useState<string>(initialLoc.roomCode);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [coursesInitializedInDb, setCoursesInitializedInDb] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string>('');

  const pendingOnboardingRoleRef = useRef<'student' | 'teacher'>('student');
  const currentUserRef = useRef<User | null>(null);

  const syncFullState = useCallback(async (firebaseUser: User | null) => {
    setGlobalError('');
    if (!firebaseUser) {
      setState((prev) => ({
        ...INITIAL_ACADEMY_STATE,
        courses: prev.courses,
        teachers: prev.teachers,
        announcements: prev.announcements,
        settings: prev.settings,
        auth: {
          uid: null,
          role: 'visitor',
          name: 'زائر',
          email: '',
          emailVerified: false,
          authReady: true,
        },
      }));
      setIsLoadingData(true);
      try {
        const publicData = await academyFirebaseService.fetchPublicData();
        setCoursesInitializedInDb(publicData.coursesInitializedInDb);
        setState((prev) => ({
          ...prev,
          courses: publicData.courses,
          teachers: publicData.teachers,
          announcements: publicData.announcements,
          settings: publicData.settings,
        }));
      } catch (err) {
        setGlobalError(
          err instanceof Error ? err.message : 'تعذر مزامنة البيانات العامة من قاعدة البيانات.'
        );
      } finally {
        setIsLoadingData(false);
      }
      return;
    }

    setIsLoadingData(true);
    try {
      const [publicData, resolved] = await Promise.all([
        academyFirebaseService.fetchPublicData(),
        academyFirebaseService.resolveUserRole(firebaseUser),
      ]);
      let initialized = publicData.coursesInitializedInDb;
      const effectiveRole: UserRole = resolved.role;

      if (firebaseUser.emailVerified && (effectiveRole === 'student' || effectiveRole === 'teacher')) {
        await academyFirebaseService.ensureUserProfile({
          user: firebaseUser,
          role: effectiveRole === 'teacher' ? 'teacher' : pendingOnboardingRoleRef.current,
          fullName: resolved.name,
        });
      }

      if (effectiveRole === 'admin' && !initialized) {
        await academyFirebaseService.seedCanonicalCoursesAndSettings(firebaseUser.uid);
        const refreshedPublic = await academyFirebaseService.fetchPublicData();
        publicData.courses = refreshedPublic.courses;
        publicData.settings = refreshedPublic.settings;
        initialized = refreshedPublic.coursesInitializedInDb;
      }

      setCoursesInitializedInDb(initialized);

      const roleData = await academyFirebaseService.fetchRoleData(firebaseUser.uid, effectiveRole);

      const mergedTeachers =
        effectiveRole === 'admin' && roleData.teachers
          ? roleData.teachers
          : roleData.teachers && roleData.teachers.length > 0
          ? [
              ...roleData.teachers,
              ...publicData.teachers.filter((pt) => !roleData.teachers!.some((rt) => rt.uid === pt.uid)),
            ]
          : publicData.teachers;

      setState({
        courses: publicData.courses,
        teachers: mergedTeachers,
        students: roleData.students,
        enrollmentRequests: roleData.enrollmentRequests,
        classrooms: roleData.classrooms,
        schedules: roleData.schedules,
        sessions: roleData.sessions,
        attendance: roleData.attendance,
        studentProgress: roleData.studentProgress,
        recitationNotes: roleData.recitationNotes,
        announcements: roleData.announcements ?? publicData.announcements,
        activityLogs: roleData.activityLogs,
        settings: publicData.settings,
        auth: {
          uid: firebaseUser.uid,
          role: effectiveRole,
          name: resolved.name,
          email: firebaseUser.email || '',
          emailVerified: firebaseUser.emailVerified,
          authReady: true,
          linkedStudentId: roleData.students.find((s) => s.uid === firebaseUser.uid)?.id,
          linkedTeacherId: mergedTeachers.find((t) => t.uid === firebaseUser.uid)?.id,
        },
      });
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : 'تعذر مزامنة البيانات مع قاعدة البيانات.'
      );
      setState((prev) => ({
        ...prev,
        auth: { ...prev.auth, authReady: true },
      }));
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setState((prev) => ({
        ...prev,
        auth: { ...prev.auth, role: 'visitor', authReady: true },
      }));
      setIsLoadingData(false);
      return;
    }

    const activeAuth = auth;
    let resolvedOnce = false;
    const fallbackTimer = setTimeout(() => {
      if (!resolvedOnce && !activeAuth.currentUser) {
        setState((prev) => ({
          ...prev,
          auth: { ...prev.auth, authReady: true },
        }));
        setIsLoadingData(false);
      }
    }, 3000);

    const unsub = onAuthStateChanged(activeAuth, (firebaseUser) => {
      resolvedOnce = true;
      clearTimeout(fallbackTimer);
      currentUserRef.current = firebaseUser;
      void syncFullState(firebaseUser);
    });
    return () => {
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, [syncFullState]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromLocation();
      setCurrentRoute(parsed.route);
      setSelectedCourseSlug(parsed.courseSlug);
      setSelectedRoomCode(parsed.roomCode);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (route: PageRoute, options?: NavigateOptions) => {
    const nextSlug = options?.courseSlug || selectedCourseSlug;
    const nextRoom = options?.roomCode !== undefined ? options.roomCode : selectedRoomCode;
    if (options?.courseSlug) {
      setSelectedCourseSlug(options.courseSlug);
    }
    if (options?.roomCode !== undefined) {
      setSelectedRoomCode(options.roomCode);
    }
    setCurrentRoute(route);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (route === 'home') {
        url.searchParams.delete('page');
        url.searchParams.delete('course');
        url.searchParams.delete('room');
      } else {
        url.searchParams.set('page', route);
        if (route === 'course-detail' || route === 'student-apply') {
          url.searchParams.set('course', nextSlug);
        } else {
          url.searchParams.delete('course');
        }
        if (route === 'classroom' && nextRoom) {
          url.searchParams.set('room', nextRoom);
        } else {
          url.searchParams.delete('room');
        }
      }
      window.history.pushState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const refreshData = async () => {
    await syncFullState(auth?.currentUser || null);
  };

  const signInWithEmail = async (email: string, password: string): Promise<ActionResult> => {
    try {
      const user = await academyFirebaseService.signInEmail(email, password);
      await syncFullState(user);
      const resolved = await academyFirebaseService.resolveUserRole(user);
      if (resolved.role === 'admin') navigate('admin-portal');
      else if (resolved.role === 'teacher') navigate('teacher-portal');
      else navigate('student-portal');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  };

  const registerWithEmail = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'teacher';
  }): Promise<ActionResult> => {
    try {
      pendingOnboardingRoleRef.current = payload.role;
      const user = await academyFirebaseService.registerEmail(payload);
      await syncFullState(user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  };

  const signInWithGoogle = async (
    preferredRole: 'student' | 'teacher' = 'student'
  ): Promise<ActionResult> => {
    try {
      pendingOnboardingRoleRef.current = preferredRole;
      const user = await academyFirebaseService.signInGoogle();
      const resolved = await academyFirebaseService.resolveUserRole(user);
      if (resolved.role !== 'admin') {
        await academyFirebaseService.ensureUserProfile({
          user,
          role: preferredRole,
          fullName: user.displayName || undefined,
        });
      }
      await syncFullState(user);
      const finalResolved = await academyFirebaseService.resolveUserRole(user);
      if (finalResolved.role === 'admin') navigate('admin-portal');
      else if (finalResolved.role === 'teacher') navigate('teacher-portal');
      else navigate('student-portal');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  };

  const resendVerificationEmail = async (): Promise<ActionResult> => {
    try {
      await academyFirebaseService.resendVerificationEmail();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  };

  const refreshVerificationStatus = async (): Promise<ActionResult> => {
    try {
      const user = await academyFirebaseService.reloadCurrentUser();
      if (!user) return { ok: false, error: 'يرجى تسجيل الدخول أولًا.' };
      if (!user.emailVerified) {
        return {
          ok: false,
          error: 'لم يتم تأكيد البريد الإلكتروني بعد. يرجى فتح الرسالة في بريدك والضغط على رابط التفعيل.',
        };
      }
      await academyFirebaseService.ensureUserProfile({
        user,
        role: pendingOnboardingRoleRef.current,
        fullName: user.displayName || undefined,
      });
      await syncFullState(user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await academyFirebaseService.logout();
    }
    navigate('home');
  };

  const submitStudentEnrollment = async (payload: {
    studentName: string;
    email: string;
    phone: string;
    ageGroup: string;
    currentLevel: string;
    courseId: string;
    preferredTime: string;
    notes: string;
  }): Promise<ActionResult> => {
    const user = auth?.currentUser;
    if (!user) {
      return { ok: false, error: 'يرجى تسجيل الدخول أو إنشاء حساب أولًا قبل تقديم الطلب.' };
    }
    if (!user.emailVerified) {
      return { ok: false, error: 'يرجى تأكيد بريدك الإلكتروني أولًا لإرسال طلب الالتحاق.' };
    }
    const course = state.courses.find((c) => c.id === payload.courseId) || state.courses[0];
    if (course.status === 'inactive') {
      return { ok: false, error: 'التسجيل في هذه الدورة موقوف مؤقتًا حاليًا.' };
    }
    try {
      const id = await academyFirebaseService.submitStudentEnrollment({
        user,
        course,
        ...payload,
      });
      await syncFullState(user);
      return { ok: true, id };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'تعذر إرسال طلب الالتحاق.',
      };
    }
  };

  const submitTeacherApplication = async (payload: {
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    ijazahDetails: string;
    experienceYears: number;
    preferredTrack: string;
    recitationNote: string;
  }): Promise<ActionResult> => {
    const user = auth?.currentUser;
    if (!user) {
      return { ok: false, error: 'يرجى تسجيل الدخول أو إنشاء حساب معلم أولًا قبل تقديم الطلب.' };
    }
    if (!user.emailVerified) {
      return { ok: false, error: 'يرجى تأكيد بريدك الإلكتروني أولًا لإرسال طلب المعلم.' };
    }
    try {
      const id = await academyFirebaseService.submitTeacherApplication({
        user,
        ...payload,
      });
      await syncFullState(user);
      return { ok: true, id };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'تعذر إرسال طلب الانضمام.',
      };
    }
  };

  const toggleSessionPrep = async (lessonId: string): Promise<ActionResult> => {
    const sess = state.sessions.find((s) => s.id === lessonId);
    if (!sess) return { ok: false, error: 'الحصة غير موجودة.' };
    try {
      await academyFirebaseService.toggleSessionPrep(lessonId, sess.prepChecklistDone);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تحديث الجاهزية.' };
    }
  };

  const setSessionStatus = async (lessonId: string, status: SessionStatus): Promise<ActionResult> => {
    try {
      await academyFirebaseService.setSessionStatus(lessonId, status);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تحديث حالة الحصة.' };
    }
  };

  const adminSeedCanonicalCourses = async (): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.seedCanonicalCoursesAndSettings(adminUser.uid);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تهيئة الدورات.' };
    }
  };

  const adminApproveEnrollment = async (
    requestId: string,
    teacherId: string,
    scheduleLabel: string,
    options?: {
      classType?: ClassroomType;
      sessionDate?: string;
      startTime?: string;
      durationMinutes?: number;
    }
  ): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    const req = state.enrollmentRequests.find((r) => r.id === requestId);
    const teacher = state.teachers.find((t) => t.uid === teacherId || t.id === teacherId);
    const course = state.courses.find((c) => c.id === req?.courseId);
    if (!req || !teacher || !course) {
      return { ok: false, error: 'يرجى التأكد من وجود الطلب والمعلم النشط والدورة.' };
    }
    try {
      await academyFirebaseService.adminApproveEnrollment({
        adminUid: adminUser.uid,
        request: req,
        teacher,
        course,
        scheduleLabel,
        classType: options?.classType || 'individual',
        sessionDate: options?.sessionDate,
        startTime: options?.startTime,
        durationMinutes: options?.durationMinutes,
      });
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر اعتماد الطلب.' };
    }
  };

  const adminRejectEnrollment = async (requestId: string, reason: string): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminRejectEnrollment(adminUser.uid, requestId, reason);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر رفض الطلب.' };
    }
  };

  const adminApproveTeacher = async (teacherUid: string): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminSetTeacherStatus(adminUser.uid, teacherUid, 'active');
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تفعيل المعلم.' };
    }
  };

  const adminRejectTeacher = async (teacherUid: string): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminSetTeacherStatus(adminUser.uid, teacherUid, 'rejected');
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر رفض المعلم.' };
    }
  };

  const adminToggleTeacherStatus = async (
    teacherUid: string,
    currentStatus: TeacherProfile['status']
  ): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    const next = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await academyFirebaseService.adminSetTeacherStatus(adminUser.uid, teacherUid, next);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تحديث حالة المعلم.' };
    }
  };

  const adminUpdateCourse = async (course: Course): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminUpdateCourse(adminUser.uid, course);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تحديث الدورة.' };
    }
  };

  const adminCreateAnnouncement = async (
    payload: Omit<Announcement, 'id' | 'publishedAt'>
  ): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminCreateAnnouncement(adminUser.uid, payload);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر نشر الإعلان.' };
    }
  };

  const adminToggleAnnouncement = async (
    announcementId: string,
    nextActive: boolean
  ): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminToggleAnnouncement(
        adminUser.uid,
        announcementId,
        nextActive
      );
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تحديث الإعلان.' };
    }
  };

  const adminUpdateSettings = async (updates: Partial<AcademySettings>): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      const merged = { ...state.settings, ...updates };
      await academyFirebaseService.adminUpdateSettings(adminUser.uid, merged);
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر حفظ الإعدادات.' };
    }
  };

  const adminCreateClassroomAndSession = async (payload: {
    title: string;
    classType: ClassroomType;
    courseId: string;
    teacherUid: string;
    studentUids: string[];
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    const course = state.courses.find((c) => c.id === payload.courseId);
    const teacher = state.teachers.find((t) => t.uid === payload.teacherUid);
    const selectedStudents: StudentRecord[] = state.students.filter((st) =>
      payload.studentUids.includes(st.uid)
    );
    if (!course || !teacher || selectedStudents.length === 0) {
      return { ok: false, error: 'يرجى اختيار الدورة والمعلم وطالب واحد على الأقل.' };
    }
    try {
      const id = await academyFirebaseService.adminCreateClassroomAndSession({
        adminUid: adminUser.uid,
        title: payload.title,
        classType: payload.classType,
        course,
        teacher,
        students: selectedStudents,
        sessionDate: payload.sessionDate,
        startTime: payload.startTime,
        durationMinutes: payload.durationMinutes,
      });
      await refreshData();
      return { ok: true, id };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر إنشاء الفصل.' };
    }
  };

  const adminScheduleLesson = async (payload: {
    classroomId: string;
    title: string;
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    const classroom: ClassroomRecord | undefined = state.classrooms.find(
      (c) => c.id === payload.classroomId
    );
    if (!classroom) return { ok: false, error: 'الفصل غير موجود.' };
    try {
      const id = await academyFirebaseService.adminScheduleLesson({
        adminUid: adminUser.uid,
        classroom,
        title: payload.title,
        sessionDate: payload.sessionDate,
        startTime: payload.startTime,
        durationMinutes: payload.durationMinutes,
      });
      await refreshData();
      return { ok: true, id };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر جدولة الحصة.' };
    }
  };

  const adminGrantExtraSessions = async (payload: {
    studentUid: string;
    additionalSessions: number;
    reason: string;
  }): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminGrantExtraSessions({
        adminUid: adminUser.uid,
        ...payload,
      });
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تمديد الحصص.' };
    }
  };

  const adminRenewMonthlySubscription = async (
    studentUid: string,
    months: number = 1
  ): Promise<ActionResult> => {
    const adminUser = auth?.currentUser;
    if (!adminUser) return { ok: false, error: 'يرجى تسجيل الدخول كمدير.' };
    try {
      await academyFirebaseService.adminRenewMonthlySubscription({
        adminUid: adminUser.uid,
        studentUid,
        months,
      });
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر تجديد الاشتراك.' };
    }
  };

  const teacherLogSessionOutcome = async (payload: {
    sessionId: string;
    targetStudentUid?: string;
    attendanceStatus: AttendanceStatus;
    attendanceNote?: string;
    surahAndAyah: string;
    rating: RecitationNote['rating'];
    note: string;
    markLessonCompleted?: boolean;
  }): Promise<ActionResult> => {
    const teacherUser = auth?.currentUser;
    if (!teacherUser) return { ok: false, error: 'يرجى تسجيل الدخول كمعلم.' };
    const session = state.sessions.find((s) => s.id === payload.sessionId);
    if (!session) return { ok: false, error: 'الحصة المحددة غير موجودة.' };

    const targetUid = payload.targetStudentUid || session.studentId;
    const student = state.students.find((st) => st.uid === targetUid);
    const targetName =
      student?.name ||
      session.studentNames[session.studentUids.indexOf(targetUid)] ||
      session.studentName;
    const course = state.courses.find((c) => c.id === session.courseId);

    try {
      await academyFirebaseService.teacherLogSessionOutcome({
        teacherUid: teacherUser.uid,
        session,
        targetStudentUid: targetUid,
        targetStudentName: targetName,
        course,
        attendanceStatus: payload.attendanceStatus,
        attendanceNote: payload.attendanceNote || '',
        surahAndAyah: payload.surahAndAyah,
        rating: payload.rating,
        note: payload.note,
        markLessonCompleted: payload.markLessonCompleted ?? true,
      });
      await refreshData();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'تعذر حفظ الحضور والملاحظات.' };
    }
  };

  return (
    <AcademyContext.Provider
      value={{
        state,
        currentRoute,
        selectedCourseSlug,
        selectedRoomCode,
        isLoadingData,
        coursesInitializedInDb,
        firebaseConfigured: isFirebaseConfigured,
        firebaseStatusMessage: firebaseConfigStatusMessage,
        globalError,
        navigate,
        refreshData,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        resendVerificationEmail,
        refreshVerificationStatus,
        logout,
        submitStudentEnrollment,
        submitTeacherApplication,
        toggleSessionPrep,
        setSessionStatus,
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
        teacherLogSessionOutcome,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error('useAcademy must be used inside AcademyProvider');
  }
  return ctx;
}
