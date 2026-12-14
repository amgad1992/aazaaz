import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Lock,
  Mic,
  MicOff,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  buildInternalClassroomLink,
  getClassTypeLabel,
  getSessionStatusLabel,
} from '../../domain/academyLogic';
import { RubElHizbOrnament } from '../../components/IslamicPatterns';
import { EmptyState, StatusAlert } from '../../components/StateFeedback';

export function ClassroomPage() {
  const { state, selectedRoomCode, navigate, setSessionStatus } = useAcademy();
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!state.auth.uid || !state.auth.emailVerified) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-5">
        <EmptyState
          title="القاعة الداخلية مخصصة للمنتسبين فقط"
          description="يرجى تسجيل الدخول بحسابك المفعل (طالب أو معلم أو إدارة) للدخول إلى القاعة المخصصة لك."
          actionLabel="تسجيل الدخول"
          onAction={() => navigate('login')}
        />
      </div>
    );
  }

  const session =
    state.sessions.find((s) => s.roomCode === selectedRoomCode) ||
    state.sessions.find((s) => {
      const rm = state.classrooms.find((c) => c.roomCode === selectedRoomCode);
      return rm && s.classroomId === rm.id;
    });

  const classroom = state.classrooms.find((c) => c.roomCode === selectedRoomCode);

  if (!session && !classroom) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-5">
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-8 text-center space-y-4">
          <Lock className="w-9 h-9 text-[#936E2A] mx-auto" />
          <h1 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            تعذر الوصول إلى القاعة المطلوبة
          </h1>
          <p className="text-sm text-[#4A5954]">
            تأكد من صحة رابط القاعة ({selectedRoomCode || 'غير محدد'}) أو أنك مشارك مسجل في هذا
            الفصل.
          </p>
          <button
            type="button"
            onClick={() =>
              navigate(
                state.auth.role === 'admin'
                  ? 'admin-portal'
                  : state.auth.role === 'teacher'
                  ? 'teacher-portal'
                  : 'student-portal'
              )
            }
            className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
          >
            العودة إلى البوابة
          </button>
        </div>
      </div>
    );
  }

  const roomTitle = session?.title || classroom?.title || 'القاعة التعليمية';
  const courseTitle = session?.courseTitle || classroom?.courseTitle || '';
  const teacherName = session?.teacherName || classroom?.teacherName || '';
  const studentNames = session?.studentNames || classroom?.studentNames || [];
  const classType = session?.classType || classroom?.classType || 'individual';
  const roomCode = session?.roomCode || classroom?.roomCode || selectedRoomCode;
  const status = session?.status || classroom?.status || 'scheduled';

  const uid = state.auth.uid;
  const studentUids = session?.studentUids || classroom?.studentUids || [];
  const teacherId = session?.teacherId || classroom?.teacherUid || '';
  const isAuthorized =
    state.auth.role === 'admin' ||
    teacherId === uid ||
    studentUids.includes(uid) ||
    session?.studentId === uid;

  if (!isAuthorized) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <StatusAlert
          type="error"
          title="صلاحية دخول غير متاحة"
          message="هذه القاعة مخصصة للطلاب المسكنين بها ومعلم الفصل فقط."
        />
      </div>
    );
  }

  const handleCopy = async () => {
    const fullUrl = `${window.location.origin}${window.location.pathname}${buildInternalClassroomLink(
      roomCode
    )}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            navigate(
              state.auth.role === 'admin'
                ? 'admin-portal'
                : state.auth.role === 'teacher'
                ? 'teacher-portal'
                : 'student-portal'
            )
          }
          className="inline-flex items-center gap-2 text-sm text-[#4A5954] hover:text-[#0E3B2E] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى البوابة</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-xs font-medium rounded-lg hover:bg-[#F2ECE0] cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم نسخ رابط القاعة' : 'نسخ رابط القاعة للمشاركة'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('quran')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-xs font-medium rounded-lg hover:bg-[#145340] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>فتح المصحف للتلاوة</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-[#0E3B2E] text-[#FAF7F0] px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RubElHizbOrnament className="w-7 h-7 text-[#D4B46A]" />
            <div>
              <p className="text-xs text-[#D4B46A]">
                {courseTitle} · {getClassTypeLabel(classType)} · غرفة {roomCode}
              </p>
              <h1 className="font-editorial text-2xl font-bold">{roomTitle}</h1>
            </div>
          </div>
          <span className="px-3 py-1 bg-[#145340] text-[#D4B46A] text-xs font-semibold rounded-lg">
            {getSessionStatusLabel(status)}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl">
              <span className="text-[#4A5954] block mb-1">المعلم المسؤول</span>
              <strong className="text-sm text-[#0E3B2E]">{teacherName}</strong>
            </div>
            <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl">
              <span className="text-[#4A5954] block mb-1">المشاركون ({studentNames.length})</span>
              <strong className="text-sm text-[#16231F]">{studentNames.join('، ')}</strong>
            </div>
            <div className="p-4 bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl">
              <span className="text-[#4A5954] block mb-1">الموعد بتوقيت القاهرة</span>
              <strong className="text-sm text-[#16231F] tabular-nums inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#936E2A]" />
                <span>
                  {session
                    ? `${session.sessionDate} · ${session.startTime} (${session.durationMinutes} دقيقة)`
                    : 'حسب الجدول المعتمد'}
                </span>
              </strong>
            </div>
          </div>

          <div className="bg-[#08241C] text-[#FAF7F0] rounded-2xl p-8 islamic-lattice-dark border border-[#145340] text-center space-y-4">
            <Users className="w-10 h-10 text-[#D4B46A] mx-auto" />
            <h2 className="font-editorial text-2xl font-bold">منصة القاعة الداخلية جاهزة للانعقاد</h2>
            <p className="text-xs text-[#FAF7F0]/75 max-w-lg mx-auto leading-relaxed">
              تأكّد من جودة الصوت وتجهيز المصحف. عند بدء التلاوة يمكن للمعلم تفعيل حالة «مباشرة الآن»
              وتوثيق الحضور وملاحظات التجويد بعد انتهاء الحصة.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMicOn((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                  micOn
                    ? 'bg-[#145340] text-[#FAF7F0] border-[#D4B46A]/40'
                    : 'bg-white text-[#16231F] border-white'
                }`}
              >
                {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                <span>{micOn ? 'الميكروفون نشط' : 'الميكروفون مكتوم'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCamOn((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                  camOn
                    ? 'bg-[#145340] text-[#FAF7F0] border-[#D4B46A]/40'
                    : 'bg-white text-[#16231F] border-white'
                }`}
              >
                {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                <span>{camOn ? 'الكاميرا مفعلة' : 'الكاميرا مغلقة'}</span>
              </button>
              {session && (state.auth.role === 'teacher' || state.auth.role === 'admin') && status !== 'live' && (
                <button
                  type="button"
                  onClick={() => void setSessionStatus(session.id, 'live')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#B68D40] text-[#08241C] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>تفعيل القاعة كـ «مباشرة الآن»</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
