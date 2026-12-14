import test from 'node:test';
import assert from 'node:assert/strict';
import { CANONICAL_COURSES, INITIAL_ACADEMY_STATE } from '../data/seedData';
import {
  buildInternalClassroomLink,
  canCreditSessionForStudent,
  canStudentEnterClassroom,
  computeAcademyMetrics,
  computeRemainingSessions,
  computeTeacherPerformance,
  formatCoursePriceLabel,
  getEnrollmentStatusLabel,
  getStudentJourneyStepIndex,
  getTeacherJourneyStepIndex,
  isMonthlySubscriptionExpired,
  isSessionForTeacherToday,
  normalizeSessionStatus,
  sanitizeDocId,
  validateStudentApplication,
  validateTeacherApplication,
} from './academyLogic';
import { addMonthsToCairoISO, getCairoDateISO, isCairoDateExpired } from './cairoTime';

test('canonical courses pricing matches specification (250 EGP each) and no fake users seeded', () => {
  assert.equal(CANONICAL_COURSES.length, 3);
  for (const course of CANONICAL_COURSES) {
    assert.equal(course.priceEgp, 250);
    assert.equal(course.status, 'active');
  }
  const noor = CANONICAL_COURSES.find((c) => c.slug === 'noor-al-bayan');
  const tuhfa = CANONICAL_COURSES.find((c) => c.slug === 'tuhfat-al-atfal');
  const tajweed = CANONICAL_COURSES.find((c) => c.slug === 'tajweed-correction');

  assert.equal(noor?.totalSessions, 10);
  assert.equal(noor?.billingType, 'package');
  assert.equal(tuhfa?.totalSessions, 10);
  assert.equal(tuhfa?.billingType, 'package');
  assert.equal(tajweed?.billingType, 'monthly');

  assert.equal(INITIAL_ACADEMY_STATE.students.length, 0);
  assert.equal(INITIAL_ACADEMY_STATE.teachers.length, 0);
  assert.equal(INITIAL_ACADEMY_STATE.enrollmentRequests.length, 0);
});

test('formatCoursePriceLabel and internal classroom link builders work properly', () => {
  assert.equal(formatCoursePriceLabel(300, 'package'), '300 جنيه مصري (السعر الإجمالي)');
  assert.equal(formatCoursePriceLabel(350, 'monthly'), '350 جنيه مصري شهريًا');
  assert.equal(buildInternalClassroomLink('IQRA-101'), '?page=classroom&room=IQRA-101');
  assert.equal(normalizeSessionStatus('upcoming'), 'scheduled');
  assert.equal(normalizeSessionStatus('live'), 'live');
});

test('Cairo timezone helpers calculate dates and monthly subscription expirations accurately', () => {
  const cairoToday = getCairoDateISO(new Date('2026-12-14T22:30:00Z'));
  // 22:30 UTC is 00:30 next day in Africa/Cairo (UTC+2)
  assert.equal(cairoToday, '2026-12-15');
  assert.equal(addMonthsToCairoISO('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonthsToCairoISO('2026-12-14', 1), '2027-01-14');
  assert.equal(isCairoDateExpired('2026-12-10', '2026-12-14'), true);
  assert.equal(isCairoDateExpired('2026-12-20', '2026-12-14'), false);

  const tajweedCourse = CANONICAL_COURSES.find((c) => c.slug === 'tajweed-correction');
  assert.equal(
    isMonthlySubscriptionExpired({ subscriptionEndDate: '2026-12-10' }, tajweedCourse, '2026-12-14'),
    true
  );
});

test('sanitizeDocId enforces safe Firestore rule IDs', () => {
  assert.match(sanitizeDocId('uid.123/abc:def'), /^[a-zA-Z0-9_-]+$/);
});

test('validateStudentApplication catches invalid fields', () => {
  const invalid = validateStudentApplication({
    studentName: 'أ',
    email: 'not-an-email',
    phone: '123',
    courseId: '',
    preferredTime: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.studentName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.courseId);

  const valid = validateStudentApplication({
    studentName: 'عبد الله محمد',
    email: 'abdullah@example.com',
    phone: '01012345678',
    courseId: 'course-noor',
    preferredTime: 'مساءً',
  });
  assert.equal(valid.valid, true);
});

test('validateTeacherApplication enforces qualifications and ijazah', () => {
  const invalid = validateTeacherApplication({
    fullName: 'محمد',
    email: 'bad',
    phone: '12345',
    qualification: 'أ',
    ijazahDetails: 'لا',
    experienceYears: -1,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.qualification);
  assert.ok(invalid.errors.ijazahDetails);
});

test('canStudentEnterClassroom supports both individual and group classes while denying pending students', () => {
  const pendingReq = {
    id: 'enr-1',
    studentUid: 'stu-1',
    studentName: 'أحمد علي',
    ageGroup: 'بالغون',
    currentLevel: 'مبتدئ',
    courseId: 'course-noor',
    courseTitle: 'نور البيان',
    preferredTime: 'مساءً',
    notes: '',
    status: 'pending' as const,
    createdAt: '2026-12-14',
  };
  const pendingStudent = {
    id: 'stu-1',
    uid: 'stu-1',
    name: 'أحمد علي',
    courseId: 'course-noor',
    teacherId: '',
    scheduleLabel: '',
    completedSessions: 0,
    totalPlannedSessions: 10,
    status: 'pending' as const,
    joinedAt: '2026-12-14',
  };
  const groupSession = {
    id: 'les-1',
    title: 'حلقة نور البيان الجماعية',
    classroomId: 'cls-1',
    classType: 'group' as const,
    studentId: 'stu-2',
    studentName: 'طارق محمود',
    studentUids: ['stu-2', 'stu-1'],
    studentNames: ['طارق محمود', 'أحمد علي'],
    teacherId: 'teach-1',
    teacherName: 'معلم مجاز',
    courseId: 'course-noor',
    courseTitle: 'نور البيان',
    sessionDate: '2026-12-14',
    startTime: '19:00',
    durationMinutes: 45,
    dayLabel: '2026-12-14',
    timeLabel: '19:00',
    roomCode: 'IQRA-101',
    internalRoomPath: '?page=classroom&room=IQRA-101',
    creditedStudentUids: [],
    status: 'scheduled' as const,
    prepChecklistDone: false,
  };

  assert.equal(
    canStudentEnterClassroom({ enrollment: pendingReq, student: pendingStudent, session: groupSession }),
    false
  );

  assert.equal(
    canStudentEnterClassroom({
      enrollment: { ...pendingReq, status: 'approved', assignedTeacherId: 'teach-1' },
      student: { ...pendingStudent, status: 'active', teacherId: 'teach-1' },
      session: groupSession,
    }),
    true
  );

  assert.equal(isSessionForTeacherToday(groupSession, '2026-12-14'), true);
  assert.equal(isSessionForTeacherToday(groupSession, '2026-12-15'), false);
});

test('canCreditSessionForStudent prevents duplicate crediting and enforces 10-session package ceiling unless extended', () => {
  const noorCourse = CANONICAL_COURSES.find((c) => c.slug === 'noor-al-bayan');
  const tajweedCourse = CANONICAL_COURSES.find((c) => c.slug === 'tajweed-correction');

  assert.equal(
    computeRemainingSessions({ completedSessions: 4, totalPlannedSessions: 10 }, noorCourse),
    6
  );
  assert.equal(
    computeRemainingSessions({ completedSessions: 4, totalPlannedSessions: 10 }, tajweedCourse),
    null
  );

  // Already credited in this lesson -> blocked
  const dup = canCreditSessionForStudent({
    student: { uid: 's1', completedSessions: 2, totalPlannedSessions: 10 },
    course: noorCourse,
    creditedStudentUids: ['s1'],
    attendanceStatus: 'present',
  });
  assert.equal(dup.allowed, false);
  assert.equal(dup.alreadyCredited, true);

  // Reached 10/10 package limit -> blocked for present/late until Admin raises totalPlannedSessions
  const capHit = canCreditSessionForStudent({
    student: { uid: 's1', completedSessions: 10, totalPlannedSessions: 10 },
    course: noorCourse,
    creditedStudentUids: [],
    attendanceStatus: 'late',
  });
  assert.equal(capHit.allowed, false);
  assert.equal(capHit.capReached, true);

  // Admin increased allowance to 12 -> allowed
  const extended = canCreditSessionForStudent({
    student: { uid: 's1', completedSessions: 10, totalPlannedSessions: 12 },
    course: noorCourse,
    creditedStudentUids: [],
    attendanceStatus: 'present',
  });
  assert.equal(extended.allowed, true);
});

test('journey step helpers track student and teacher onboarding statuses', () => {
  const stepPending = getStudentJourneyStepIndex({
    hasAccount: true,
    request: {
      id: 'enr-1',
      studentUid: 'stu-1',
      studentName: 'سالم',
      ageGroup: 'ناشئة',
      currentLevel: 'مبتدئ',
      courseId: 'course-noor',
      courseTitle: 'نور البيان',
      preferredTime: 'عصرًا',
      notes: '',
      status: 'pending',
      createdAt: '2026-12-14',
    },
    sessions: [],
    notesCount: 0,
  });
  assert.equal(stepPending, 4);

  const stepActiveTeacher = getTeacherJourneyStepIndex({
    teacher: {
      id: 't1',
      uid: 't1',
      name: 'الشيخ خالد',
      title: 'معلم',
      qualification: 'بكالوريوس',
      ijazah: 'حفص',
      experienceYears: 5,
      preferredTrack: 'نور البيان',
      specialties: ['نور البيان'],
      bio: 'خبرة',
      availableDays: ['السبت'],
      status: 'active',
      studentsCount: 1,
    },
    sessionsCount: 2,
    notesCount: 1,
  });
  assert.equal(stepActiveTeacher, 8);
  assert.equal(getEnrollmentStatusLabel('pending'), 'قيد المراجعة');
});

test('computeAcademyMetrics and computeTeacherPerformance include late attendance cleanly', () => {
  const sampleState = {
    ...INITIAL_ACADEMY_STATE,
    teachers: [
      {
        id: 't1',
        uid: 't1',
        name: 'معلم',
        title: 'معلم',
        qualification: 'إجازة',
        ijazah: 'حفص',
        experienceYears: 4,
        preferredTrack: 'نور البيان',
        specialties: ['نور البيان'],
        bio: 'نبذة',
        availableDays: ['السبت'],
        status: 'active' as const,
        studentsCount: 1,
      },
      {
        id: 't2',
        uid: 't2',
        name: 'معلم منتظر',
        title: 'معلم',
        qualification: 'إجازة',
        ijazah: 'حفص',
        experienceYears: 2,
        preferredTrack: 'تحفة الأطفال',
        specialties: ['تحفة الأطفال'],
        bio: 'نبذة',
        availableDays: ['الأحد'],
        status: 'pending' as const,
        studentsCount: 0,
      },
    ],
    attendance: [
      {
        id: 'a1',
        lessonId: 'l1',
        studentId: 's1',
        studentName: 'طالب',
        teacherId: 't1',
        courseTitle: 'نور البيان',
        dateLabel: '2026-12-14',
        status: 'late' as const,
        note: 'تأخر 5 دقائق',
      },
      {
        id: 'a2',
        lessonId: 'l2',
        studentId: 's1',
        studentName: 'طالب',
        teacherId: 't1',
        courseTitle: 'نور البيان',
        dateLabel: '2026-12-15',
        status: 'absent' as const,
      },
    ],
  };

  const metrics = computeAcademyMetrics(sampleState);
  assert.equal(metrics.activeTeachersCount, 1);
  assert.equal(metrics.pendingTeacherCount, 1);
  assert.equal(metrics.attendanceRate, 50);

  const perf = computeTeacherPerformance('t1', sampleState);
  assert.equal(perf.lateCount, 1);
  assert.equal(perf.absentCount, 1);
  assert.equal(perf.attendanceRate, 50);
});

test('legacy Firebase project is completely disconnected and Phase 4 API contracts are preserved', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const appletConfigRaw = fs.readFileSync(
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    'utf-8'
  );
  const parsed = JSON.parse(appletConfigRaw) as { projectId?: string; apiKey?: string };
  assert.notEqual(parsed.projectId, 'netguard-ai-e6dab');
  assert.equal(parsed.projectId, '');
  assert.equal(parsed.apiKey, '');

  const { isFirebaseConfigured, LEGACY_DISCONNECTED_PROJECT_ID, requireDb, requireAuth } =
    await import('../firebase');
  assert.equal(LEGACY_DISCONNECTED_PROJECT_ID, 'netguard-ai-e6dab');
  assert.equal(isFirebaseConfigured, false);
  assert.throws(() => requireDb());
  assert.throws(() => requireAuth());

  const { PLANNED_VIDEO_API_ENDPOINTS } = await import('../types/futureContracts');
  assert.equal(PLANNED_VIDEO_API_ENDPOINTS.createRoom, 'POST /api/video/create-room');
  assert.equal(PLANNED_VIDEO_API_ENDPOINTS.joinToken, 'POST /api/video/join-token');
  assert.equal(PLANNED_VIDEO_API_ENDPOINTS.endRoom, 'POST /api/video/end-room');
  assert.equal(PLANNED_VIDEO_API_ENDPOINTS.health, 'GET /api/video/health');
});
