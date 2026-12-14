import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  QueryDocumentSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CANONICAL_COURSES, DEFAULT_ACADEMY_SETTINGS } from '../data/seedData';
import {
  buildInternalClassroomLink,
  canCreditSessionForStudent,
  doesSessionCountAsAttended,
  formatCoursePriceLabel,
  normalizeSessionStatus,
  sanitizeDocId,
} from '../domain/academyLogic';
import { addMonthsToCairoISO, getCairoDateISO } from '../domain/cairoTime';
import {
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  requireAuth,
  requireDb,
} from '../firebase';
import {
  AcademySettings,
  ActivityLogRecord,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  ClassroomRecord,
  ClassroomType,
  ClassSession,
  Course,
  EnrollmentRequest,
  RecitationNote,
  ScheduleRecord,
  SessionStatus,
  StudentProgressRecord,
  StudentRecord,
  TeacherProfile,
  UserRole,
} from '../types/academy';

export const OWNER_ADMIN_EMAIL = 'shazlyamgad34@gmail.com';

export function formatFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  const message = error instanceof Error ? error.message : '';

  if (
    code.includes('api-key-not-valid') ||
    message.includes('API_KEY_INVALID') ||
    code === 'auth/configuration-not-found'
  ) {
    return 'خدمة المصادقة غير مفعّلة بالكامل لمفتاح Firebase الحالي أو النطاق المحلي. يرجى تفعيل مزوّد البريد الإلكتروني وكلمة المرور من لوحة Firebase Console ومراجعة قيود مفتاح API.';
  }

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل حاليًا في إعدادات Firebase Authentication. يرجى تفعيله من لوحة Firebase Console أو استخدام الدخول بحساب Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/email-already-in-use':
      return 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول مباشرة.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة؛ يرجى اختيار كلمة مرور من 6 أحرف على الأقل.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/too-many-requests':
      return 'تم تجاوز عدد المحاولات المسموح بها مؤقتًا. يرجى المحاولة بعد قليل.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    case 'auth/unauthorized-domain':
      return 'هذا النطاق غير مضاف في قائمة النطاقات المصرح بها (Authorized Domains) في Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالشبكة. يرجى التحقق من اتصال الإنترنت والمحاولة مجددًا.';
    default:
      return message || 'حدث خطأ أثناء المصادقة.';
  }
}

function formatTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return getCairoDateISO(val.toDate());
  }
  if (typeof val === 'string' && val) {
    return val.slice(0, 10);
  }
  return getCairoDateISO();
}

function mapCourse(id: string, data: Record<string, unknown>): Course {
  const canonical = CANONICAL_COURSES.find((c) => c.id === id);
  const priceEgp = typeof data.priceEgp === 'number' ? data.priceEgp : canonical?.priceEgp ?? 250;
  const billingType =
    data.billingType === 'monthly' || data.billingType === 'package'
      ? data.billingType
      : canonical?.billingType ?? 'package';
  return {
    id,
    slug: (data.slug as Course['slug']) || canonical?.slug || 'noor-al-bayan',
    title: String(data.title || canonical?.title || ''),
    subtitle: String(data.subtitle || canonical?.subtitle || ''),
    category: (data.category as Course['category']) || canonical?.category || 'تأسيس',
    level: String(data.level || canonical?.level || ''),
    priceEgp,
    billingType,
    priceLabel: String(data.priceLabel || formatCoursePriceLabel(priceEgp, billingType)),
    sessionsSummary: String(data.sessionsSummary || canonical?.sessionsSummary || ''),
    totalSessions:
      data.totalSessions === null
        ? null
        : typeof data.totalSessions === 'number'
        ? data.totalSessions
        : canonical?.totalSessions ?? 10,
    sessionDurationMinutes:
      typeof data.sessionDurationMinutes === 'number'
        ? data.sessionDurationMinutes
        : canonical?.sessionDurationMinutes ?? 45,
    status: data.status === 'inactive' ? 'inactive' : 'active',
    imageUrl: String(data.imageUrl || canonical?.imageUrl || ''),
    description: String(data.description || canonical?.description || ''),
    outcomes: Array.isArray(data.outcomes)
      ? data.outcomes.map(String)
      : canonical?.outcomes ?? [],
    syllabus: Array.isArray(data.syllabus)
      ? (data.syllabus as Course['syllabus'])
      : canonical?.syllabus ?? [],
    enrollmentNotice: String(data.enrollmentNotice || canonical?.enrollmentNotice || ''),
  };
}

function mapTeacher(
  id: string,
  data: Record<string, unknown>,
  contact?: { email?: string; phone?: string } | null
): TeacherProfile {
  return {
    id,
    uid: String(data.uid || id),
    name: String(data.fullName || ''),
    email: contact?.email || '',
    phone: contact?.phone || '',
    title: String(data.title || `معلم ${data.preferredTrack || 'قرآن كريم'}`),
    qualification: String(data.qualification || ''),
    ijazah: String(data.ijazahDetails || ''),
    experienceYears: typeof data.experienceYears === 'number' ? data.experienceYears : 0,
    preferredTrack: String(data.preferredTrack || 'نور البيان'),
    specialties: Array.isArray(data.specialties) ? data.specialties.map(String) : [],
    bio: String(data.bio || data.qualification || ''),
    availableDays: Array.isArray(data.availableDays) ? data.availableDays.map(String) : [],
    recitationNote: typeof data.recitationNote === 'string' ? data.recitationNote : '',
    status: (data.status as TeacherProfile['status']) || 'pending',
    studentsCount: typeof data.studentsCount === 'number' ? data.studentsCount : 0,
    createdAtLabel: formatTimestamp(data.createdAt),
  };
}

function mapStudent(
  id: string,
  data: Record<string, unknown>,
  contact?: { email?: string; phone?: string } | null
): StudentRecord {
  return {
    id,
    uid: String(data.uid || id),
    name: String(data.fullName || ''),
    email: contact?.email || '',
    phone: contact?.phone || '',
    ageGroup: typeof data.ageGroup === 'string' ? data.ageGroup : '',
    currentLevel: typeof data.currentLevel === 'string' ? data.currentLevel : '',
    courseId: String(data.assignedCourseId || ''),
    teacherId: String(data.assignedTeacherId || ''),
    scheduleLabel: String(data.scheduleLabel || ''),
    completedSessions: typeof data.completedSessions === 'number' ? data.completedSessions : 0,
    totalPlannedSessions:
      typeof data.totalPlannedSessions === 'number' ? data.totalPlannedSessions : 10,
    extraSessionsGranted:
      typeof data.extraSessionsGranted === 'number' ? data.extraSessionsGranted : 0,
    extraSessionsReason:
      typeof data.extraSessionsReason === 'string' ? data.extraSessionsReason : '',
    subscriptionStartDate:
      typeof data.subscriptionStartDate === 'string' ? data.subscriptionStartDate : '',
    subscriptionEndDate:
      typeof data.subscriptionEndDate === 'string' ? data.subscriptionEndDate : '',
    status: (data.status as StudentRecord['status']) || 'pending',
    joinedAt: formatTimestamp(data.createdAt),
  };
}

function mapEnrollment(id: string, data: Record<string, unknown>): EnrollmentRequest {
  return {
    id,
    studentUid: String(data.studentUid || ''),
    studentName: String(data.studentName || ''),
    ageGroup: String(data.ageGroup || ''),
    currentLevel: String(data.currentLevel || ''),
    courseId: String(data.courseId || ''),
    courseTitle: String(data.courseTitle || ''),
    preferredTime: String(data.preferredTime || ''),
    notes: String(data.notes || ''),
    status: (data.status as EnrollmentRequest['status']) || 'pending',
    assignedTeacherId:
      typeof data.assignedTeacherId === 'string' ? data.assignedTeacherId : '',
    assignedTeacherName:
      typeof data.assignedTeacherName === 'string' ? data.assignedTeacherName : '',
    assignedSchedule:
      typeof data.assignedSchedule === 'string' ? data.assignedSchedule : '',
    assignedClassType:
      data.assignedClassType === 'group' ? 'group' : 'individual',
    reviewedNote: typeof data.reviewedNote === 'string' ? data.reviewedNote : '',
    createdAt: formatTimestamp(data.createdAt),
  };
}

function mapClassroom(id: string, data: Record<string, unknown>): ClassroomRecord {
  const roomCode = String(data.roomCode || '');
  const studentUid = String(data.studentUid || '');
  const studentName = String(data.studentName || '');
  const studentUids =
    Array.isArray(data.studentUids) && data.studentUids.length > 0
      ? data.studentUids.map(String)
      : studentUid
      ? [studentUid]
      : [];
  const studentNames =
    Array.isArray(data.studentNames) && data.studentNames.length > 0
      ? data.studentNames.map(String)
      : studentName
      ? [studentName]
      : [];

  return {
    id,
    title: String(data.title || `${String(data.courseTitle || 'فصل قرآني')} — ${studentNames.join('، ')}`),
    classType: data.classType === 'group' ? 'group' : 'individual',
    enrollmentId: String(data.enrollmentId || ''),
    courseId: String(data.courseId || ''),
    courseTitle: String(data.courseTitle || ''),
    studentUid,
    studentName,
    studentUids,
    studentNames,
    teacherUid: String(data.teacherUid || ''),
    teacherName: String(data.teacherName || ''),
    roomCode,
    roomUrl: typeof data.roomUrl === 'string' ? data.roomUrl : '',
    internalRoomPath: String(
      data.internalRoomPath || (roomCode ? buildInternalClassroomLink(roomCode) : '')
    ),
    status: normalizeSessionStatus(data.status),
  };
}

function mapLesson(id: string, data: Record<string, unknown>): ClassSession {
  const roomCode = String(data.roomCode || '');
  const studentId = String(data.studentUid || '');
  const studentName = String(data.studentName || '');
  const studentUids =
    Array.isArray(data.studentUids) && data.studentUids.length > 0
      ? data.studentUids.map(String)
      : studentId
      ? [studentId]
      : [];
  const studentNames =
    Array.isArray(data.studentNames) && data.studentNames.length > 0
      ? data.studentNames.map(String)
      : studentName
      ? [studentName]
      : [];

  return {
    id,
    title: String(data.title || `حصة ${String(data.courseTitle || '')}`),
    classroomId: String(data.classroomId || ''),
    classType: data.classType === 'group' ? 'group' : 'individual',
    enrollmentId: typeof data.enrollmentId === 'string' ? data.enrollmentId : undefined,
    studentId,
    studentName,
    studentUids,
    studentNames,
    teacherId: String(data.teacherUid || ''),
    teacherName: String(data.teacherName || ''),
    courseId: String(data.courseId || ''),
    courseTitle: String(data.courseTitle || ''),
    sessionDate: String(data.sessionDate || formatTimestamp(data.createdAt)),
    startTime: String(data.startTime || '19:00'),
    durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : 45,
    dayLabel: String(data.dayLabel || ''),
    timeLabel: String(data.timeLabel || ''),
    roomCode,
    roomUrl: typeof data.roomUrl === 'string' ? data.roomUrl : '',
    internalRoomPath: String(
      data.internalRoomPath || (roomCode ? buildInternalClassroomLink(roomCode) : '')
    ),
    creditedStudentUids: Array.isArray(data.creditedStudentUids)
      ? data.creditedStudentUids.map(String)
      : [],
    status: normalizeSessionStatus(data.status),
    prepChecklistDone: Boolean(data.prepChecklistDone),
  };
}

function mapAttendance(id: string, data: Record<string, unknown>): AttendanceRecord {
  return {
    id,
    lessonId: String(data.lessonId || ''),
    classroomId: typeof data.classroomId === 'string' ? data.classroomId : undefined,
    studentId: String(data.studentUid || ''),
    studentName: String(data.studentName || ''),
    teacherId: String(data.teacherUid || ''),
    teacherName: typeof data.teacherName === 'string' ? data.teacherName : '',
    courseTitle: String(data.courseTitle || ''),
    dateLabel: String(data.dateLabel || ''),
    status: (data.status as AttendanceStatus) || 'present',
    note: typeof data.note === 'string' ? data.note : '',
  };
}

function mapStudentProgress(id: string, data: Record<string, unknown>): StudentProgressRecord {
  return {
    studentUid: String(data.studentUid || id),
    teacherUid: String(data.teacherUid || ''),
    courseId: String(data.courseId || ''),
    completedSessions: typeof data.completedSessions === 'number' ? data.completedSessions : 0,
    totalPlannedSessions:
      typeof data.totalPlannedSessions === 'number' ? data.totalPlannedSessions : 10,
    extraSessionsGranted:
      typeof data.extraSessionsGranted === 'number' ? data.extraSessionsGranted : 0,
    extraSessionsReason:
      typeof data.extraSessionsReason === 'string' ? data.extraSessionsReason : '',
    subscriptionStartDate:
      typeof data.subscriptionStartDate === 'string' ? data.subscriptionStartDate : '',
    subscriptionEndDate:
      typeof data.subscriptionEndDate === 'string' ? data.subscriptionEndDate : '',
    lastSurah: typeof data.lastSurah === 'string' ? data.lastSurah : '',
  };
}

function mergeUniqueDocsById(
  docsA: QueryDocumentSnapshot[],
  docsB: QueryDocumentSnapshot[]
): QueryDocumentSnapshot[] {
  const seen = new Map<string, QueryDocumentSnapshot>();
  for (const d of docsA) seen.set(d.id, d);
  for (const d of docsB) {
    if (!seen.has(d.id)) seen.set(d.id, d);
  }
  return Array.from(seen.values());
}

async function fetchUserContactSafe(uid: string): Promise<{ email?: string; phone?: string } | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const db = requireDb();
    const snap = await getDoc(doc(db, 'users', sanitizeDocId(uid), 'private', 'contact'));
    if (snap.exists()) {
      const d = snap.data();
      return {
        email: typeof d.email === 'string' ? d.email : '',
        phone: typeof d.phone === 'string' ? d.phone : '',
      };
    }
  } catch {
    // Non-admin or missing doc
  }
  return null;
}

async function fetchTeacherContactSafe(uid: string): Promise<{ email?: string; phone?: string } | null> {
  if (!isFirebaseConfigured) return null;
  const cleanId = sanitizeDocId(uid);
  try {
    const db = requireDb();
    const snap = await getDoc(doc(db, 'teachers', cleanId, 'private', 'contact'));
    if (snap.exists()) {
      const d = snap.data();
      return {
        email: typeof d.email === 'string' ? d.email : '',
        phone: typeof d.phone === 'string' ? d.phone : '',
      };
    }
  } catch {
    // fallback below
  }
  return fetchUserContactSafe(cleanId);
}

async function writeActivityLog(params: {
  actorUid: string;
  actorRole: 'student' | 'teacher' | 'admin';
  action: string;
  targetCollection: string;
  targetId: string;
  details?: string;
}): Promise<void> {
  if (!isFirebaseConfigured) return;
  const logId = sanitizeDocId(`log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  try {
    const db = requireDb();
    await setDoc(doc(db, 'activity_logs', logId), {
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: params.action.slice(0, 120),
      targetCollection: params.targetCollection.slice(0, 80),
      targetId: sanitizeDocId(params.targetId),
      details: (params.details || '').slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err);
  }
}

export const academyFirebaseService = {
  async signInEmail(email: string, password: string): Promise<User> {
    const auth = requireAuth();
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  },

  async registerEmail(params: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'teacher';
  }): Promise<User> {
    const auth = requireAuth();
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    await updateProfile(cred.user, { displayName: params.name.trim() });
    await sendEmailVerification(cred.user);
    return cred.user;
  },

  async signInGoogle(): Promise<User> {
    const auth = requireAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  },

  async resendVerificationEmail(): Promise<void> {
    const auth = requireAuth();
    if (!auth.currentUser) throw new Error('لا يوجد مستخدم مسجل حاليًا.');
    await sendEmailVerification(auth.currentUser);
  },

  async reloadCurrentUser(): Promise<User | null> {
    const auth = requireAuth();
    if (!auth.currentUser) return null;
    await reload(auth.currentUser);
    return auth.currentUser;
  },

  async logout(): Promise<void> {
    const auth = requireAuth();
    await signOut(auth);
  },

  async ensureUserProfile(params: {
    user: User;
    role: 'student' | 'teacher';
    fullName?: string;
    phone?: string;
  }): Promise<void> {
    const { user, role, fullName, phone } = params;
    if (!user.emailVerified) return;

    const db = requireDb();
    const uid = sanitizeDocId(user.uid);
    const displayName = (fullName || user.displayName || user.email?.split('@')[0] || 'مستخدم جديد')
      .trim()
      .slice(0, 120);

    const userRef = doc(db, 'users', uid);
    try {
      const existingUser = await getDoc(userRef);
      if (!existingUser.exists()) {
        await setDoc(userRef, {
          uid,
          fullName: displayName.length >= 2 ? displayName : 'مستخدم الأكاديمية',
          role,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const contactRef = doc(db, 'users', uid, 'private', 'contact');
      const existingContact = await getDoc(contactRef);
      const nextPhone = phone?.trim()
        ? phone.trim().slice(0, 32)
        : existingContact.exists()
        ? String(existingContact.data().phone || '').slice(0, 32)
        : '';

      await setDoc(
        contactRef,
        {
          uid,
          email: (user.email || '').slice(0, 160),
          phone: nextPhone,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  },

  async resolveUserRole(user: User): Promise<{ role: UserRole; name: string }> {
    const db = requireDb();
    const uid = sanitizeDocId(user.uid);
    const emailLower = (user.email || '').toLowerCase();

    if (user.emailVerified && emailLower === OWNER_ADMIN_EMAIL) {
      try {
        const adminRef = doc(db, 'admins', uid);
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid,
            email: user.email || OWNER_ADMIN_EMAIL,
            grantedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Admin bootstrap doc check:', err);
      }
      return { role: 'admin', name: user.displayName || 'مدير الأكاديمية' };
    }

    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        return { role: 'admin', name: user.displayName || 'مدير الأكاديمية' };
      }
    } catch {
      // Non-admin user
    }

    try {
      const userSnap = await getDoc(doc(db, 'users', uid));
      if (userSnap.exists()) {
        const data = userSnap.data();
        const role = data.role === 'teacher' ? 'teacher' : 'student';
        return { role, name: String(data.fullName || user.displayName || 'مستخدم') };
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    try {
      const teacherSnap = await getDoc(doc(db, 'teachers', uid));
      if (teacherSnap.exists()) {
        const data = teacherSnap.data();
        return { role: 'teacher', name: String(data.fullName || user.displayName || 'معلم') };
      }
    } catch {
      // Ignore if not teacher
    }

    try {
      const studentSnap = await getDoc(doc(db, 'students', uid));
      if (studentSnap.exists()) {
        const data = studentSnap.data();
        return { role: 'student', name: String(data.fullName || user.displayName || 'طالب') };
      }
    } catch {
      // Ignore if not student
    }

    return {
      role: 'student',
      name: user.displayName || user.email?.split('@')[0] || 'مستخدم',
    };
  },

  async fetchPublicData(): Promise<{
    courses: Course[];
    coursesInitializedInDb: boolean;
    teachers: TeacherProfile[];
    announcements: Announcement[];
    settings: AcademySettings;
  }> {
    if (!isFirebaseConfigured) {
      return {
        courses: CANONICAL_COURSES,
        coursesInitializedInDb: false,
        teachers: [],
        announcements: [],
        settings: DEFAULT_ACADEMY_SETTINGS,
      };
    }

    const db = requireDb();
    const auth = requireAuth();
    const isVerifiedUser = Boolean(auth.currentUser?.emailVerified);

    const queryWithTimeout = <T,>(promise: Promise<T>, ms = 4000): Promise<T | null> =>
      Promise.race([
        promise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
      ]);

    const [coursesSnap, teachersSnap, announcementsSnap, settingsSnap] = await Promise.all([
      queryWithTimeout(getDocs(query(collection(db, 'courses'), limit(20)))).catch((error) => {
        handleFirestoreError(error, OperationType.LIST, 'courses');
      }),
      isVerifiedUser
        ? queryWithTimeout(
            getDocs(query(collection(db, 'teachers'), where('status', '==', 'active'), limit(50)))
          ).catch((error) => {
            handleFirestoreError(error, OperationType.LIST, 'teachers');
          })
        : Promise.resolve(null),
      queryWithTimeout(
        getDocs(query(collection(db, 'announcements'), where('active', '==', true), limit(20)))
      ).catch((error) => {
        handleFirestoreError(error, OperationType.LIST, 'announcements');
      }),
      queryWithTimeout(getDoc(doc(db, 'academy_settings', 'general'))).catch((error) => {
        handleFirestoreError(error, OperationType.GET, 'academy_settings/general');
      }),
    ]);

    let courses: Course[] = CANONICAL_COURSES;
    let coursesInitializedInDb = false;
    if (coursesSnap && !coursesSnap.empty) {
      coursesInitializedInDb = true;
      const dbCourses = new Map<string, Course>();
      coursesSnap.forEach((docSnap) => {
        dbCourses.set(docSnap.id, mapCourse(docSnap.id, docSnap.data()));
      });
      courses = CANONICAL_COURSES.map((canon) => dbCourses.get(canon.id) || canon);
    }

    const teachers: TeacherProfile[] = teachersSnap
      ? teachersSnap.docs.map((d) => mapTeacher(d.id, d.data()))
      : [];

    const announcements: Announcement[] = announcementsSnap
      ? announcementsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            body: String(data.body || ''),
            audience: (data.audience as Announcement['audience']) || 'الجميع',
            publishedAt: String(data.publishedAt || formatTimestamp(data.createdAt)),
            active: Boolean(data.active),
          };
        })
      : [];

    let settings: AcademySettings = DEFAULT_ACADEMY_SETTINGS;
    if (settingsSnap && settingsSnap.exists()) {
      const d = settingsSnap.data();
      settings = {
        academyName: String(d.academyName || DEFAULT_ACADEMY_SETTINGS.academyName),
        tagline: String(d.tagline || DEFAULT_ACADEMY_SETTINGS.tagline),
        enrollmentOpen:
          typeof d.enrollmentOpen === 'boolean'
            ? d.enrollmentOpen
            : DEFAULT_ACADEMY_SETTINGS.enrollmentOpen,
        teacherApplicationsOpen:
          typeof d.teacherApplicationsOpen === 'boolean'
            ? d.teacherApplicationsOpen
            : DEFAULT_ACADEMY_SETTINGS.teacherApplicationsOpen,
        reviewPolicyText: String(d.reviewPolicyText || DEFAULT_ACADEMY_SETTINGS.reviewPolicyText),
        contactEmail: String(d.contactEmail || DEFAULT_ACADEMY_SETTINGS.contactEmail),
        contactPhone: String(d.contactPhone || DEFAULT_ACADEMY_SETTINGS.contactPhone),
        workingHours: String(d.workingHours || DEFAULT_ACADEMY_SETTINGS.workingHours),
      };
    }

    return { courses, coursesInitializedInDb, teachers, announcements, settings };
  },

  async fetchRoleData(uidRaw: string, role: UserRole): Promise<{
    students: StudentRecord[];
    teachers?: TeacherProfile[];
    enrollmentRequests: EnrollmentRequest[];
    classrooms: ClassroomRecord[];
    schedules: ScheduleRecord[];
    sessions: ClassSession[];
    attendance: AttendanceRecord[];
    studentProgress: StudentProgressRecord[];
    recitationNotes: RecitationNote[];
    announcements?: Announcement[];
    activityLogs: ActivityLogRecord[];
  }> {
    const db = requireDb();
    const uid = sanitizeDocId(uidRaw);

    if (role === 'admin') {
      try {
        const [
          studentsSnap,
          teachersSnap,
          enrollSnap,
          classroomsSnap,
          schedulesSnap,
          lessonsSnap,
          attSnap,
          progressSnap,
          notesSnap,
          annSnap,
          logsSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, 'students'), limit(150))),
          getDocs(query(collection(db, 'teachers'), limit(100))),
          getDocs(query(collection(db, 'enrollments'), limit(150))),
          getDocs(query(collection(db, 'classrooms'), limit(150))),
          getDocs(query(collection(db, 'schedules'), limit(150))),
          getDocs(query(collection(db, 'lessons'), limit(200))),
          getDocs(query(collection(db, 'attendance'), limit(200))),
          getDocs(query(collection(db, 'student_progress'), limit(150))),
          getDocs(query(collection(db, 'recitation_notes'), limit(200))),
          getDocs(query(collection(db, 'announcements'), limit(50))),
          getDocs(query(collection(db, 'activity_logs'), limit(80))),
        ]);

        const [studentContacts, teacherContacts] = await Promise.all([
          Promise.all(studentsSnap.docs.map((d) => fetchUserContactSafe(d.id))),
          Promise.all(teachersSnap.docs.map((d) => fetchTeacherContactSafe(d.id))),
        ]);

        return {
          students: studentsSnap.docs.map((d, idx) =>
            mapStudent(d.id, d.data(), studentContacts[idx])
          ),
          teachers: teachersSnap.docs.map((d, idx) =>
            mapTeacher(d.id, d.data(), teacherContacts[idx])
          ),
          enrollmentRequests: enrollSnap.docs.map((d) => mapEnrollment(d.id, d.data())),
          classrooms: classroomsSnap.docs.map((d) => mapClassroom(d.id, d.data())),
          schedules: schedulesSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              enrollmentId: typeof x.enrollmentId === 'string' ? x.enrollmentId : undefined,
              studentUid: String(x.studentUid || ''),
              studentName: String(x.studentName || ''),
              teacherUid: String(x.teacherUid || ''),
              teacherName: String(x.teacherName || ''),
              courseId: String(x.courseId || ''),
              courseTitle: String(x.courseTitle || ''),
              scheduleLabel: String(x.scheduleLabel || ''),
              active: Boolean(x.active),
            };
          }),
          sessions: lessonsSnap.docs.map((d) => mapLesson(d.id, d.data())),
          attendance: attSnap.docs.map((d) => mapAttendance(d.id, d.data())),
          studentProgress: progressSnap.docs.map((d) => mapStudentProgress(d.id, d.data())),
          recitationNotes: notesSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              lessonId: typeof x.lessonId === 'string' ? x.lessonId : undefined,
              studentId: String(x.studentUid || ''),
              studentName: String(x.studentName || ''),
              teacherId: String(x.teacherUid || ''),
              teacherName: String(x.teacherName || ''),
              surahAndAyah: String(x.surahAndAyah || ''),
              rating: (x.rating as RecitationNote['rating']) || 'ممتاز',
              note: String(x.note || ''),
              dateLabel: String(x.dateLabel || ''),
            };
          }),
          announcements: annSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              title: String(x.title || ''),
              body: String(x.body || ''),
              audience: (x.audience as Announcement['audience']) || 'الجميع',
              publishedAt: String(x.publishedAt || formatTimestamp(x.createdAt)),
              active: Boolean(x.active),
            };
          }),
          activityLogs: logsSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                actorUid: String(x.actorUid || ''),
                actorRole: (x.actorRole as ActivityLogRecord['actorRole']) || 'admin',
                action: String(x.action || ''),
                targetCollection: String(x.targetCollection || ''),
                targetId: String(x.targetId || ''),
                details: typeof x.details === 'string' ? x.details : '',
                createdAtLabel: formatTimestamp(x.createdAt),
              };
            })
            .reverse(),
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
      }
    }

    if (role === 'teacher') {
      try {
        const [
          selfTeacherSnap,
          studentsSnap,
          enrollSnap,
          classroomsSnap,
          schedulesSnap,
          lessonsSnap,
          attSnap,
          progressSnap,
          notesSnap,
        ] = await Promise.all([
          getDoc(doc(db, 'teachers', uid)),
          getDocs(query(collection(db, 'students'), where('assignedTeacherId', '==', uid), limit(100))),
          getDocs(query(collection(db, 'enrollments'), where('assignedTeacherId', '==', uid), limit(100))),
          getDocs(query(collection(db, 'classrooms'), where('teacherUid', '==', uid), limit(100))),
          getDocs(query(collection(db, 'schedules'), where('teacherUid', '==', uid), limit(100))),
          getDocs(query(collection(db, 'lessons'), where('teacherUid', '==', uid), limit(150))),
          getDocs(query(collection(db, 'attendance'), where('teacherUid', '==', uid), limit(150))),
          getDocs(query(collection(db, 'student_progress'), where('teacherUid', '==', uid), limit(100))),
          getDocs(query(collection(db, 'recitation_notes'), where('teacherUid', '==', uid), limit(150))),
        ]);

        const extraSelf = selfTeacherSnap.exists()
          ? [mapTeacher(selfTeacherSnap.id, selfTeacherSnap.data())]
          : [];

        return {
          students: studentsSnap.docs.map((d) => mapStudent(d.id, d.data())),
          teachers: extraSelf,
          enrollmentRequests: enrollSnap.docs.map((d) => mapEnrollment(d.id, d.data())),
          classrooms: classroomsSnap.docs.map((d) => mapClassroom(d.id, d.data())),
          schedules: schedulesSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              enrollmentId: typeof x.enrollmentId === 'string' ? x.enrollmentId : undefined,
              studentUid: String(x.studentUid || ''),
              studentName: String(x.studentName || ''),
              teacherUid: String(x.teacherUid || ''),
              teacherName: String(x.teacherName || ''),
              courseId: String(x.courseId || ''),
              courseTitle: String(x.courseTitle || ''),
              scheduleLabel: String(x.scheduleLabel || ''),
              active: Boolean(x.active),
            };
          }),
          sessions: lessonsSnap.docs.map((d) => mapLesson(d.id, d.data())),
          attendance: attSnap.docs.map((d) => mapAttendance(d.id, d.data())),
          studentProgress: progressSnap.docs.map((d) => mapStudentProgress(d.id, d.data())),
          recitationNotes: notesSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              lessonId: typeof x.lessonId === 'string' ? x.lessonId : undefined,
              studentId: String(x.studentUid || ''),
              studentName: String(x.studentName || ''),
              teacherId: String(x.teacherUid || ''),
              teacherName: String(x.teacherName || ''),
              surahAndAyah: String(x.surahAndAyah || ''),
              rating: (x.rating as RecitationNote['rating']) || 'ممتاز',
              note: String(x.note || ''),
              dateLabel: String(x.dateLabel || ''),
            };
          }),
          activityLogs: [],
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'teacher-portal');
      }
    }

    // Student role: dual-query array-contains + legacy single studentUid for classrooms & lessons
    try {
      const [
        studentSnap,
        enrollSnap,
        classroomsArrSnap,
        classroomsLegacySnap,
        schedulesSnap,
        lessonsArrSnap,
        lessonsLegacySnap,
        attSnap,
        progressSnap,
        notesSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'students', uid)),
        getDocs(query(collection(db, 'enrollments'), where('studentUid', '==', uid), limit(50))),
        getDocs(query(collection(db, 'classrooms'), where('studentUids', 'array-contains', uid), limit(50))),
        getDocs(query(collection(db, 'classrooms'), where('studentUid', '==', uid), limit(50))),
        getDocs(query(collection(db, 'schedules'), where('studentUid', '==', uid), limit(50))),
        getDocs(query(collection(db, 'lessons'), where('studentUids', 'array-contains', uid), limit(50))),
        getDocs(query(collection(db, 'lessons'), where('studentUid', '==', uid), limit(50))),
        getDocs(query(collection(db, 'attendance'), where('studentUid', '==', uid), limit(50))),
        getDoc(doc(db, 'student_progress', uid)),
        getDocs(query(collection(db, 'recitation_notes'), where('studentUid', '==', uid), limit(50))),
      ]);

      const mergedClassrooms = mergeUniqueDocsById(
        classroomsArrSnap.docs,
        classroomsLegacySnap.docs
      );
      const mergedLessons = mergeUniqueDocsById(lessonsArrSnap.docs, lessonsLegacySnap.docs);

      return {
        students: studentSnap.exists() ? [mapStudent(studentSnap.id, studentSnap.data())] : [],
        enrollmentRequests: enrollSnap.docs.map((d) => mapEnrollment(d.id, d.data())),
        classrooms: mergedClassrooms.map((d) => mapClassroom(d.id, d.data())),
        schedules: schedulesSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            enrollmentId: typeof x.enrollmentId === 'string' ? x.enrollmentId : undefined,
            studentUid: String(x.studentUid || ''),
            studentName: String(x.studentName || ''),
            teacherUid: String(x.teacherUid || ''),
            teacherName: String(x.teacherName || ''),
            courseId: String(x.courseId || ''),
            courseTitle: String(x.courseTitle || ''),
            scheduleLabel: String(x.scheduleLabel || ''),
            active: Boolean(x.active),
          };
        }),
        sessions: mergedLessons.map((d) => mapLesson(d.id, d.data())),
        attendance: attSnap.docs.map((d) => mapAttendance(d.id, d.data())),
        studentProgress: progressSnap.exists()
          ? [mapStudentProgress(uid, progressSnap.data())]
          : [],
        recitationNotes: notesSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            lessonId: typeof x.lessonId === 'string' ? x.lessonId : undefined,
            studentId: String(x.studentUid || ''),
            studentName: String(x.studentName || ''),
            teacherId: String(x.teacherUid || ''),
            teacherName: String(x.teacherName || ''),
            surahAndAyah: String(x.surahAndAyah || ''),
            rating: (x.rating as RecitationNote['rating']) || 'ممتاز',
            note: String(x.note || ''),
            dateLabel: String(x.dateLabel || ''),
          };
        }),
        activityLogs: [],
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'student-portal');
    }
  },

  async seedCanonicalCoursesAndSettings(adminUid: string): Promise<void> {
    const db = requireDb();
    const batch = writeBatch(db);
    for (const course of CANONICAL_COURSES) {
      const courseRef = doc(db, 'courses', course.id);
      batch.set(courseRef, {
        id: course.id,
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        category: course.category,
        level: course.level,
        priceEgp: course.priceEgp,
        billingType: course.billingType,
        priceLabel: course.priceLabel,
        sessionsSummary: course.sessionsSummary,
        totalSessions: course.totalSessions,
        sessionDurationMinutes: course.sessionDurationMinutes,
        status: course.status,
        imageUrl: course.imageUrl,
        description: course.description,
        enrollmentNotice: course.enrollmentNotice,
        outcomes: course.outcomes,
        syllabus: course.syllabus,
        updatedAt: serverTimestamp(),
      });
    }

    const settingsRef = doc(db, 'academy_settings', 'general');
    const existingSettings = await getDoc(settingsRef);
    if (!existingSettings.exists()) {
      batch.set(settingsRef, {
        ...DEFAULT_ACADEMY_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
      await writeActivityLog({
        actorUid: adminUid,
        actorRole: 'admin',
        action: 'تهيئة الدورات الرسمية والإعدادات',
        targetCollection: 'courses',
        targetId: 'canonical_seed',
        details: 'نور البيان، تحفة الأطفال، تصحيح التجويد (250 EGP)',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'courses');
    }
  },

  async submitStudentEnrollment(params: {
    user: User;
    course: Course;
    studentName: string;
    email: string;
    phone: string;
    ageGroup: string;
    currentLevel: string;
    preferredTime: string;
    notes: string;
  }): Promise<string> {
    const db = requireDb();
    const { user, course } = params;
    const uid = sanitizeDocId(user.uid);
    const enrollmentId = sanitizeDocId(`enr_${uid}_${course.id}_${Date.now()}`);

    await this.ensureUserProfile({
      user,
      role: 'student',
      fullName: params.studentName,
      phone: params.phone,
    });

    const courseSnap = await getDoc(doc(db, 'courses', course.id));
    if (!courseSnap.exists()) {
      throw new Error(
        'لم تُفعّل الدورات الرسمية في قاعدة البيانات بعد. يرجى من مدير الأكاديمية تسجيل الدخول مرة واحدة لتهيئة الدورات الرسمية.'
      );
    }
    if (courseSnap.data()?.status === 'inactive') {
      throw new Error('التسجيل في هذه الدورة موقوف مؤقتًا من قِبل الإدارة.');
    }

    const studentRef = doc(db, 'students', uid);
    const existingStudent = await getDoc(studentRef);
    const plannedCount = course.billingType === 'monthly' ? 0 : course.totalSessions ?? 10;

    if (!existingStudent.exists()) {
      try {
        await setDoc(studentRef, {
          uid,
          fullName: params.studentName.trim().slice(0, 120),
          ageGroup: params.ageGroup.slice(0, 60),
          currentLevel: params.currentLevel.slice(0, 160),
          assignedCourseId: course.id,
          assignedTeacherId: '',
          scheduleLabel: '',
          completedSessions: 0,
          totalPlannedSessions: plannedCount,
          extraSessionsGranted: 0,
          extraSessionsReason: '',
          subscriptionStartDate: '',
          subscriptionEndDate: '',
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `students/${uid}`);
      }
    }

    try {
      await setDoc(doc(db, 'enrollments', enrollmentId), {
        studentUid: uid,
        studentName: params.studentName.trim().slice(0, 120),
        courseId: course.id,
        courseTitle: course.title.slice(0, 120),
        ageGroup: params.ageGroup.slice(0, 60),
        currentLevel: params.currentLevel.slice(0, 160),
        preferredTime: params.preferredTime.slice(0, 120),
        notes: params.notes.trim().slice(0, 600),
        status: 'pending',
        assignedTeacherId: '',
        assignedTeacherName: '',
        assignedSchedule: '',
        reviewedNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `enrollments/${enrollmentId}`);
    }

    await writeActivityLog({
      actorUid: uid,
      actorRole: 'student',
      action: 'تقديم طلب التحاق طالب',
      targetCollection: 'enrollments',
      targetId: enrollmentId,
      details: `${params.studentName} - ${course.title}`,
    });

    return enrollmentId;
  },

  async submitTeacherApplication(params: {
    user: User;
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    ijazahDetails: string;
    experienceYears: number;
    preferredTrack: string;
    recitationNote: string;
  }): Promise<string> {
    const db = requireDb();
    const { user } = params;
    const uid = sanitizeDocId(user.uid);

    await this.ensureUserProfile({
      user,
      role: 'teacher',
      fullName: params.fullName,
      phone: params.phone,
    });

    try {
      await setDoc(
        doc(db, 'teachers', uid, 'private', 'contact'),
        {
          uid,
          email: (params.email || user.email || '').slice(0, 160),
          phone: params.phone.trim().slice(0, 32),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(doc(db, 'teachers', uid), {
        uid,
        fullName: params.fullName.trim().slice(0, 120),
        title: `معلم ${params.preferredTrack}`.slice(0, 160),
        qualification: params.qualification.trim().slice(0, 200),
        ijazahDetails: params.ijazahDetails.trim().slice(0, 300),
        experienceYears: Math.max(0, Math.min(70, Math.round(params.experienceYears))),
        preferredTrack: params.preferredTrack.slice(0, 120),
        specialties: [params.preferredTrack],
        bio: params.qualification.trim().slice(0, 500),
        availableDays: ['السبت', 'الاثنين', 'الأربعاء'],
        recitationNote: params.recitationNote.trim().slice(0, 500),
        status: 'pending',
        studentsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `teachers/${uid}`);
    }

    await writeActivityLog({
      actorUid: uid,
      actorRole: 'teacher',
      action: 'تقديم طلب انضمام معلم',
      targetCollection: 'teachers',
      targetId: uid,
      details: `${params.fullName} - ${params.preferredTrack}`,
    });

    return uid;
  },

  async toggleSessionPrep(lessonId: string, currentVal: boolean): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(lessonId);
    try {
      await updateDoc(doc(db, 'lessons', cleanId), {
        prepChecklistDone: !currentVal,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `lessons/${cleanId}`);
    }
  },

  async setSessionStatus(lessonId: string, status: SessionStatus): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(lessonId);
    try {
      await updateDoc(doc(db, 'lessons', cleanId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `lessons/${cleanId}`);
    }
  },

  async adminApproveEnrollment(params: {
    adminUid: string;
    request: EnrollmentRequest;
    teacher: TeacherProfile;
    course: Course;
    scheduleLabel: string;
    classType: ClassroomType;
    sessionDate?: string;
    startTime?: string;
    durationMinutes?: number;
  }): Promise<void> {
    const db = requireDb();
    const {
      adminUid,
      request,
      teacher,
      course,
      scheduleLabel,
      classType,
      sessionDate,
      startTime,
      durationMinutes,
    } = params;
    const classroomId = sanitizeDocId(`cls_${request.id}`);
    const scheduleId = sanitizeDocId(`sch_${request.id}`);
    const lessonId = sanitizeDocId(`les_${request.id}_1`);
    const roomCode = `IQRA-${course.slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    const internalRoomPath = buildInternalClassroomLink(roomCode);
    const todayCairo = getCairoDateISO();
    const effectiveDate = sessionDate?.trim() || todayCairo;
    const effectiveStart = startTime?.trim() || '19:00';
    const effectiveDuration = durationMinutes || course.sessionDurationMinutes || 45;

    const studentRef = doc(db, 'students', request.studentUid);
    const existingStudent = await getDoc(studentRef);
    const completedSessions = existingStudent.exists()
      ? Number(existingStudent.data().completedSessions || 0)
      : 0;

    const isMonthly = course.billingType === 'monthly';
    const plannedSessions = isMonthly ? 0 : course.totalSessions ?? 10;
    const subStart = isMonthly ? todayCairo : '';
    const subEnd = isMonthly ? addMonthsToCairoISO(todayCairo, 1) : '';

    const batch = writeBatch(db);

    batch.update(doc(db, 'enrollments', request.id), {
      status: 'approved',
      assignedTeacherId: teacher.uid,
      assignedTeacherName: teacher.name,
      assignedSchedule: scheduleLabel.slice(0, 160),
      assignedClassType: classType,
      reviewedNote: `تم القبول وتعيين ${teacher.name} (${classType === 'group' ? 'فصل جماعي' : 'فصل فردي'}) في الموعد: ${scheduleLabel}`.slice(0, 400),
      updatedAt: serverTimestamp(),
    });

    if (existingStudent.exists()) {
      batch.update(studentRef, {
        assignedCourseId: course.id,
        assignedTeacherId: teacher.uid,
        scheduleLabel: scheduleLabel.slice(0, 160),
        totalPlannedSessions: plannedSessions,
        subscriptionStartDate: subStart,
        subscriptionEndDate: subEnd,
        status: 'active',
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(studentRef, {
        uid: request.studentUid,
        fullName: request.studentName.slice(0, 120),
        ageGroup: (request.ageGroup || '').slice(0, 60),
        currentLevel: (request.currentLevel || '').slice(0, 160),
        assignedCourseId: course.id,
        assignedTeacherId: teacher.uid,
        scheduleLabel: scheduleLabel.slice(0, 160),
        completedSessions: 0,
        totalPlannedSessions: plannedSessions,
        extraSessionsGranted: 0,
        extraSessionsReason: '',
        subscriptionStartDate: subStart,
        subscriptionEndDate: subEnd,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'schedules', scheduleId), {
      enrollmentId: request.id,
      studentUid: request.studentUid,
      studentName: request.studentName.slice(0, 120),
      teacherUid: teacher.uid,
      teacherName: teacher.name.slice(0, 120),
      courseId: course.id,
      courseTitle: course.title.slice(0, 120),
      scheduleLabel: scheduleLabel.slice(0, 160),
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const roomTitle =
      classType === 'group'
        ? `فصل جماعي: ${course.title} (${request.studentName})`
        : `فصل فردي: ${course.title} (${request.studentName})`;

    batch.set(doc(db, 'classrooms', classroomId), {
      title: roomTitle.slice(0, 160),
      classType,
      enrollmentId: request.id,
      courseId: course.id,
      courseTitle: course.title.slice(0, 120),
      studentUid: request.studentUid,
      studentName: request.studentName.slice(0, 120),
      studentUids: [request.studentUid],
      studentNames: [request.studentName.slice(0, 120)],
      teacherUid: teacher.uid,
      teacherName: teacher.name.slice(0, 120),
      roomCode,
      roomUrl: '',
      internalRoomPath,
      status: 'scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'student_progress', request.studentUid), {
      studentUid: request.studentUid,
      teacherUid: teacher.uid,
      courseId: course.id,
      completedSessions,
      totalPlannedSessions: plannedSessions,
      extraSessionsGranted: 0,
      extraSessionsReason: '',
      subscriptionStartDate: subStart,
      subscriptionEndDate: subEnd,
      lastSurah: '',
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'teachers', teacher.uid), {
      studentsCount: (teacher.studentsCount || 0) + 1,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      const [dayPart, timePart] = scheduleLabel.split('·').map((s) => s.trim());
      await setDoc(doc(db, 'lessons', lessonId), {
        title: `الحصة الافتتاحية — ${course.title}`.slice(0, 160),
        classroomId,
        classType,
        enrollmentId: request.id,
        courseId: course.id,
        courseTitle: course.title.slice(0, 120),
        studentUid: request.studentUid,
        studentName: request.studentName.slice(0, 120),
        studentUids: [request.studentUid],
        studentNames: [request.studentName.slice(0, 120)],
        teacherUid: teacher.uid,
        teacherName: teacher.name.slice(0, 120),
        sessionDate: effectiveDate,
        startTime: effectiveStart,
        durationMinutes: effectiveDuration,
        dayLabel: (dayPart || effectiveDate).slice(0, 120),
        timeLabel: (timePart || `${effectiveStart} (القاهرة)`).slice(0, 120),
        roomCode,
        internalRoomPath,
        creditedStudentUids: [],
        prepChecklistDone: false,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `enrollments/${request.id}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'اعتماد طالب وتسكينه مع معلم',
      targetCollection: 'enrollments',
      targetId: request.id,
      details: `${request.studentName} -> ${teacher.name} (${classType === 'group' ? 'جماعي' : 'فردي'})`,
    });
  },

  async adminCreateClassroomAndSession(params: {
    adminUid: string;
    title: string;
    classType: ClassroomType;
    course: Course;
    teacher: TeacherProfile;
    students: StudentRecord[];
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }): Promise<string> {
    const db = requireDb();
    const {
      adminUid,
      title,
      classType,
      course,
      teacher,
      students,
      sessionDate,
      startTime,
      durationMinutes,
    } = params;
    if (students.length === 0) {
      throw new Error('يرجى اختيار طالب واحد على الأقل للفصل.');
    }

    const classroomId = sanitizeDocId(`cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const lessonId = sanitizeDocId(`les_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const roomCode = `IQRA-${classType === 'group' ? 'GRP' : 'IND'}-${Math.floor(100 + Math.random() * 899)}`;
    const internalRoomPath = buildInternalClassroomLink(roomCode);

    const primaryStudent = students[0];
    const studentUids = students.map((s) => s.uid);
    const studentNames = students.map((s) => s.name.slice(0, 120));
    const displayNames =
      studentNames.length > 2
        ? `${studentNames.slice(0, 2).join('، ')} وآخرون (${studentNames.length})`
        : studentNames.join('، ');

    try {
      await setDoc(doc(db, 'classrooms', classroomId), {
        title: title.trim().slice(0, 160),
        classType,
        enrollmentId: '',
        courseId: course.id,
        courseTitle: course.title.slice(0, 120),
        studentUid: primaryStudent.uid,
        studentName: displayNames.slice(0, 120),
        studentUids,
        studentNames,
        teacherUid: teacher.uid,
        teacherName: teacher.name.slice(0, 120),
        roomCode,
        roomUrl: '',
        internalRoomPath,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'lessons', lessonId), {
        title: title.trim().slice(0, 160),
        classroomId,
        classType,
        enrollmentId: '',
        courseId: course.id,
        courseTitle: course.title.slice(0, 120),
        studentUid: primaryStudent.uid,
        studentName: displayNames.slice(0, 120),
        studentUids,
        studentNames,
        teacherUid: teacher.uid,
        teacherName: teacher.name.slice(0, 120),
        sessionDate,
        startTime,
        durationMinutes: Math.max(15, Math.min(180, Math.round(durationMinutes))),
        dayLabel: sessionDate,
        timeLabel: `${startTime} (القاهرة)`,
        roomCode,
        internalRoomPath,
        creditedStudentUids: [],
        prepChecklistDone: false,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `classrooms/${classroomId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: classType === 'group' ? 'إنشاء فصل جماعي وجدولة حصة' : 'إنشاء فصل فردي وجدولة حصة',
      targetCollection: 'classrooms',
      targetId: classroomId,
      details: `${title} · ${teacher.name} · ${studentNames.length} طالب`,
    });

    return classroomId;
  },

  async adminScheduleLesson(params: {
    adminUid: string;
    classroom: ClassroomRecord;
    title: string;
    sessionDate: string;
    startTime: string;
    durationMinutes: number;
  }): Promise<string> {
    const db = requireDb();
    const { adminUid, classroom, title, sessionDate, startTime, durationMinutes } = params;
    const lessonId = sanitizeDocId(`les_${classroom.id}_${Date.now()}`);
    const internalRoomPath =
      classroom.internalRoomPath || buildInternalClassroomLink(classroom.roomCode);

    try {
      await setDoc(doc(db, 'lessons', lessonId), {
        title: title.trim().slice(0, 160),
        classroomId: classroom.id,
        classType: classroom.classType,
        enrollmentId: classroom.enrollmentId || '',
        courseId: classroom.courseId,
        courseTitle: classroom.courseTitle.slice(0, 120),
        studentUid: classroom.studentUid,
        studentName: classroom.studentName.slice(0, 120),
        studentUids: classroom.studentUids,
        studentNames: classroom.studentNames,
        teacherUid: classroom.teacherUid,
        teacherName: classroom.teacherName.slice(0, 120),
        sessionDate,
        startTime,
        durationMinutes: Math.max(15, Math.min(180, Math.round(durationMinutes))),
        dayLabel: sessionDate,
        timeLabel: `${startTime} (القاهرة)`,
        roomCode: classroom.roomCode,
        internalRoomPath,
        creditedStudentUids: [],
        prepChecklistDone: false,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `lessons/${lessonId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'جدولة حصة جديدة في فصل قائم',
      targetCollection: 'lessons',
      targetId: lessonId,
      details: `${title} (${sessionDate} · ${startTime})`,
    });

    return lessonId;
  },

  async adminGrantExtraSessions(params: {
    adminUid: string;
    studentUid: string;
    additionalSessions: number;
    reason: string;
  }): Promise<void> {
    const db = requireDb();
    const cleanUid = sanitizeDocId(params.studentUid);
    const addCount = Math.max(1, Math.min(50, Math.round(params.additionalSessions)));
    const reasonText = params.reason.trim();
    if (reasonText.length < 3) {
      throw new Error('يرجى كتابة السبب الإداري لزيادة الحصص المعتمدة.');
    }

    const studentRef = doc(db, 'students', cleanUid);
    const progressRef = doc(db, 'student_progress', cleanUid);

    let studentName = cleanUid;
    try {
      await runTransaction(db, async (tx) => {
        const stSnap = await tx.get(studentRef);
        const prSnap = await tx.get(progressRef);
        if (!stSnap.exists()) {
          throw new Error('ملف الطالب غير موجود في قاعدة البيانات.');
        }
        const stData = stSnap.data();
        studentName = String(stData.fullName || cleanUid);
        const curPlanned = Number(stData.totalPlannedSessions || 10);
        const curExtra = Number(stData.extraSessionsGranted || 0);
        const nextPlanned = curPlanned + addCount;
        const nextExtra = curExtra + addCount;

        tx.update(studentRef, {
          totalPlannedSessions: nextPlanned,
          extraSessionsGranted: nextExtra,
          extraSessionsReason: reasonText.slice(0, 300),
          status: stData.status === 'completed' ? 'active' : stData.status,
          updatedAt: serverTimestamp(),
        });

        if (prSnap.exists()) {
          tx.update(progressRef, {
            totalPlannedSessions: nextPlanned,
            extraSessionsGranted: nextExtra,
            extraSessionsReason: reasonText.slice(0, 300),
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `students/${cleanUid}`);
    }

    await writeActivityLog({
      actorUid: params.adminUid,
      actorRole: 'admin',
      action: 'تمديد الحصص المعتمدة لطالب',
      targetCollection: 'students',
      targetId: cleanUid,
      details: `${studentName}: +${addCount} حصة (${reasonText})`,
    });
  },

  async adminRenewMonthlySubscription(params: {
    adminUid: string;
    studentUid: string;
    months?: number;
  }): Promise<string> {
    const db = requireDb();
    const cleanUid = sanitizeDocId(params.studentUid);
    const months = params.months || 1;
    const todayCairo = getCairoDateISO();
    const studentRef = doc(db, 'students', cleanUid);
    const progressRef = doc(db, 'student_progress', cleanUid);

    let studentName = cleanUid;
    let newEndDate = addMonthsToCairoISO(todayCairo, months);

    try {
      await runTransaction(db, async (tx) => {
        const stSnap = await tx.get(studentRef);
        const prSnap = await tx.get(progressRef);
        if (!stSnap.exists()) {
          throw new Error('ملف الطالب غير موجود في قاعدة البيانات.');
        }
        const stData = stSnap.data();
        studentName = String(stData.fullName || cleanUid);
        const existingEnd =
          typeof stData.subscriptionEndDate === 'string' ? stData.subscriptionEndDate : '';
        const baseStart = existingEnd && existingEnd >= todayCairo ? existingEnd : todayCairo;
        newEndDate = addMonthsToCairoISO(baseStart, months);
        const nextStart =
          typeof stData.subscriptionStartDate === 'string' && stData.subscriptionStartDate
            ? stData.subscriptionStartDate
            : todayCairo;

        tx.update(studentRef, {
          subscriptionStartDate: nextStart,
          subscriptionEndDate: newEndDate,
          status: 'active',
          updatedAt: serverTimestamp(),
        });

        if (prSnap.exists()) {
          tx.update(progressRef, {
            subscriptionStartDate: nextStart,
            subscriptionEndDate: newEndDate,
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `students/${cleanUid}`);
    }

    await writeActivityLog({
      actorUid: params.adminUid,
      actorRole: 'admin',
      action: 'تجديد اشتراك تصحيح التجويد الشهري',
      targetCollection: 'students',
      targetId: cleanUid,
      details: `${studentName} -> ساري حتى ${newEndDate}`,
    });

    return newEndDate;
  },

  async adminRejectEnrollment(adminUid: string, requestId: string, reason: string): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(requestId);
    try {
      await updateDoc(doc(db, 'enrollments', cleanId), {
        status: 'rejected',
        reviewedNote: (reason.trim() || 'يرجى التواصل مع الإدارة لاستكمال البيانات.').slice(0, 400),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enrollments/${cleanId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'رفض طلب التحاق طالب',
      targetCollection: 'enrollments',
      targetId: cleanId,
      details: reason,
    });
  },

  async adminSetTeacherStatus(
    adminUid: string,
    teacherUid: string,
    status: TeacherProfile['status']
  ): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(teacherUid);
    try {
      await updateDoc(doc(db, 'teachers', cleanId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teachers/${cleanId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: `تحديث حالة معلم إلى ${status}`,
      targetCollection: 'teachers',
      targetId: cleanId,
    });
  },

  async adminUpdateCourse(adminUid: string, course: Course): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(course.id);
    const nextPriceLabel = formatCoursePriceLabel(course.priceEgp, course.billingType);
    const normalizedTotalSessions =
      course.billingType === 'monthly'
        ? null
        : Math.max(1, Math.min(200, Math.round(course.totalSessions ?? 10)));

    try {
      await setDoc(doc(db, 'courses', cleanId), {
        id: cleanId,
        slug: course.slug,
        title: course.title.slice(0, 120),
        subtitle: course.subtitle.slice(0, 240),
        category: course.category.slice(0, 60),
        level: course.level.slice(0, 100),
        priceEgp: Math.max(0, Math.min(100000, Math.round(course.priceEgp))),
        billingType: course.billingType,
        priceLabel: nextPriceLabel.slice(0, 120),
        sessionsSummary: course.sessionsSummary.slice(0, 120),
        totalSessions: normalizedTotalSessions,
        sessionDurationMinutes: Math.max(
          15,
          Math.min(180, Math.round(course.sessionDurationMinutes || 45))
        ),
        status: course.status === 'inactive' ? 'inactive' : 'active',
        imageUrl: course.imageUrl.slice(0, 300),
        description: course.description.slice(0, 1000),
        enrollmentNotice: course.enrollmentNotice.slice(0, 400),
        outcomes: course.outcomes,
        syllabus: course.syllabus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `courses/${cleanId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'تعديل بيانات أو حالة دورة',
      targetCollection: 'courses',
      targetId: cleanId,
      details: `${course.title}: ${course.priceEgp} EGP · ${course.status}`,
    });
  },

  async adminCreateAnnouncement(
    adminUid: string,
    payload: Omit<Announcement, 'id' | 'publishedAt'>
  ): Promise<void> {
    const db = requireDb();
    const annId = sanitizeDocId(`ann_${Date.now()}`);
    const today = getCairoDateISO();
    try {
      await setDoc(doc(db, 'announcements', annId), {
        title: payload.title.trim().slice(0, 180),
        body: payload.body.trim().slice(0, 1000),
        audience: payload.audience,
        active: payload.active,
        publishedAt: today,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `announcements/${annId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'نشر إعلان أكاديمي',
      targetCollection: 'announcements',
      targetId: annId,
      details: payload.title,
    });
  },

  async adminToggleAnnouncement(adminUid: string, id: string, nextActive: boolean): Promise<void> {
    const db = requireDb();
    const cleanId = sanitizeDocId(id);
    try {
      await updateDoc(doc(db, 'announcements', cleanId), {
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `announcements/${cleanId}`);
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: nextActive ? 'تفعيل إعلان' : 'إخفاء إعلان',
      targetCollection: 'announcements',
      targetId: cleanId,
    });
  },

  async adminUpdateSettings(adminUid: string, nextSettings: AcademySettings): Promise<void> {
    const db = requireDb();
    try {
      await setDoc(doc(db, 'academy_settings', 'general'), {
        academyName: nextSettings.academyName.slice(0, 120),
        tagline: nextSettings.tagline.slice(0, 260),
        enrollmentOpen: nextSettings.enrollmentOpen,
        teacherApplicationsOpen: nextSettings.teacherApplicationsOpen,
        reviewPolicyText: nextSettings.reviewPolicyText.slice(0, 500),
        contactEmail: nextSettings.contactEmail.slice(0, 160),
        contactPhone: nextSettings.contactPhone.slice(0, 40),
        workingHours: nextSettings.workingHours.slice(0, 160),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'academy_settings/general');
    }

    await writeActivityLog({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'تحديث إعدادات الأكاديمية',
      targetCollection: 'academy_settings',
      targetId: 'general',
    });
  },

  async teacherLogSessionOutcome(params: {
    teacherUid: string;
    session: ClassSession;
    targetStudentUid: string;
    targetStudentName: string;
    course?: Course;
    attendanceStatus: AttendanceStatus;
    attendanceNote: string;
    surahAndAyah: string;
    rating: RecitationNote['rating'];
    note: string;
    markLessonCompleted?: boolean;
  }): Promise<void> {
    const {
      teacherUid,
      session,
      targetStudentUid,
      targetStudentName,
      course,
      attendanceStatus,
      attendanceNote,
      surahAndAyah,
      rating,
      note,
      markLessonCompleted = true,
    } = params;

    const db = requireDb();
    const cleanLessonId = sanitizeDocId(session.id);
    const cleanStudentUid = sanitizeDocId(targetStudentUid);
    const todayCairo = getCairoDateISO();
    const attId = sanitizeDocId(`att_${cleanLessonId}_${cleanStudentUid}`);
    const noteId = sanitizeDocId(`note_${cleanLessonId}_${cleanStudentUid}_${Date.now()}`);

    const lessonRef = doc(db, 'lessons', cleanLessonId);
    const studentRef = doc(db, 'students', cleanStudentUid);
    const progressRef = doc(db, 'student_progress', cleanStudentUid);
    const attRef = doc(db, 'attendance', attId);
    const noteRef = doc(db, 'recitation_notes', noteId);

    try {
      await runTransaction(db, async (tx) => {
        // 1. All Reads First
        const [lessonSnap, studentSnap, progressSnap, attSnap] = await Promise.all([
          tx.get(lessonRef),
          tx.get(studentRef),
          tx.get(progressRef),
          tx.get(attRef),
        ]);

        if (!lessonSnap.exists()) {
          throw new Error('الحصة المحددة غير موجودة في قاعدة البيانات.');
        }

        const lessonData = lessonSnap.data();
        const existingCredited: string[] = Array.isArray(lessonData.creditedStudentUids)
          ? lessonData.creditedStudentUids.map(String)
          : [];

        if (attSnap.exists() || existingCredited.includes(cleanStudentUid)) {
          throw new Error('تم تسجيل حضور هذا الطالب واحتساب هذه الحصة مسبقًا ولا يمكن تكرارها.');
        }

        if (!studentSnap.exists()) {
          throw new Error('تعذر العثور على ملف الطالب المرتبط بهذه الحصة.');
        }

        const stData = studentSnap.data();
        const prevCompleted = Number(stData.completedSessions || 0);
        const totalPlanned = Number(stData.totalPlannedSessions ?? 10);

        const guard = canCreditSessionForStudent({
          student: {
            uid: cleanStudentUid,
            completedSessions: prevCompleted,
            totalPlannedSessions: totalPlanned,
          },
          course: course ? { billingType: course.billingType } : undefined,
          creditedStudentUids: existingCredited,
          attendanceStatus,
        });

        if (!guard.allowed) {
          throw new Error(guard.reason || 'لا يمكن احتساب الحصة لهذا الطالب.');
        }

        const countAsCompleted = doesSessionCountAsAttended(attendanceStatus);
        const nextCompleted = countAsCompleted ? prevCompleted + 1 : prevCompleted;
        const isPackage = course?.billingType !== 'monthly' && totalPlanned > 0;
        const nextStudentStatus =
          isPackage && nextCompleted >= totalPlanned
            ? 'completed'
            : (stData.status as StudentRecord['status']) || 'active';

        const nextCreditedList = [...existingCredited, cleanStudentUid];
        const nextLessonStatus: SessionStatus = markLessonCompleted
          ? 'completed'
          : normalizeSessionStatus(lessonData.status);

        // 2. All Writes After Reads
        tx.set(attRef, {
          lessonId: cleanLessonId,
          classroomId: session.classroomId,
          studentUid: cleanStudentUid,
          studentName: targetStudentName.slice(0, 120),
          teacherUid,
          teacherName: session.teacherName.slice(0, 120),
          courseTitle: session.courseTitle.slice(0, 120),
          dateLabel: todayCairo,
          status: attendanceStatus,
          note: attendanceNote.trim().slice(0, 400),
          createdAt: serverTimestamp(),
        });

        tx.set(noteRef, {
          lessonId: cleanLessonId,
          studentUid: cleanStudentUid,
          studentName: targetStudentName.slice(0, 120),
          teacherUid,
          teacherName: session.teacherName.slice(0, 120),
          surahAndAyah: (surahAndAyah.trim() || 'مراجعة عامة').slice(0, 160),
          rating,
          note: (note.trim() || 'تم إتمام الحصة بنجاح.').slice(0, 600),
          dateLabel: todayCairo,
          createdAt: serverTimestamp(),
        });

        tx.update(lessonRef, {
          status: nextLessonStatus,
          creditedStudentUids: nextCreditedList,
          updatedAt: serverTimestamp(),
        });

        const prevProgressData = progressSnap.exists() ? progressSnap.data() : {};
        tx.set(progressRef, {
          studentUid: cleanStudentUid,
          teacherUid,
          courseId: session.courseId,
          completedSessions: nextCompleted,
          totalPlannedSessions: totalPlanned,
          extraSessionsGranted:
            typeof prevProgressData.extraSessionsGranted === 'number'
              ? prevProgressData.extraSessionsGranted
              : Number(stData.extraSessionsGranted || 0),
          extraSessionsReason: String(
            prevProgressData.extraSessionsReason ?? stData.extraSessionsReason ?? ''
          ).slice(0, 300),
          subscriptionStartDate: String(
            prevProgressData.subscriptionStartDate ?? stData.subscriptionStartDate ?? ''
          ).slice(0, 20),
          subscriptionEndDate: String(
            prevProgressData.subscriptionEndDate ?? stData.subscriptionEndDate ?? ''
          ).slice(0, 20),
          lastSurah: (surahAndAyah.trim() || 'مراجعة عامة').slice(0, 160),
          updatedAt: serverTimestamp(),
        });

        tx.update(studentRef, {
          completedSessions: nextCompleted,
          status: nextStudentStatus,
          updatedAt: serverTimestamp(),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `lessons/${cleanLessonId}`);
    }

    await writeActivityLog({
      actorUid: teacherUid,
      actorRole: 'teacher',
      action: 'تسجيل حضور وملاحظة تلاوة',
      targetCollection: 'attendance',
      targetId: attId,
      details: `${targetStudentName} (${attendanceStatus})`,
    });
  },
};
