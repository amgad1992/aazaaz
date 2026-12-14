import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Mic,
  MicOff,
  PhoneOff,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { buildInternalClassroomLink, getClassTypeLabel } from '../domain/academyLogic';
import { ClassSession } from '../types/academy';
import { RubElHizbOrnament } from './IslamicPatterns';

export function ClassroomPreviewModal({
  session,
  viewerRole,
  onOpenQuran,
  onClose,
}: {
  session: ClassSession;
  viewerRole: 'student' | 'teacher' | 'admin';
  onOpenQuran?: () => void;
  onClose: () => void;
}) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');

  const handleCopyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${buildInternalClassroomLink(
      session.roomCode
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="القاعة التعليمية المباشرة"
      className="fixed inset-0 z-50 bg-[#08241C]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF7F0] border border-[#B68D40]/50 rounded-2xl max-w-4xl w-full overflow-hidden shadow-xl">
        {/* Top Classroom Bar */}
        <div className="bg-[#0E3B2E] text-[#FAF7F0] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RubElHizbOrnament className="w-6 h-6 text-[#D4B46A]" />
            <div>
              <h2 className="font-editorial text-xl font-bold">
                {session.title} · {session.courseTitle}
              </h2>
              <p className="text-xs text-[#FAF7F0]/80 tabular-nums">
                {getClassTypeLabel(session.classType)} ·{' '}
                {viewerRole === 'student'
                  ? `المعلم: ${session.teacherName}`
                  : `الطلاب: ${session.studentNames.join('، ')}`}{' '}
                · {session.sessionDate} ({session.startTime} القاهرة · {session.durationMinutes} د)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="tabular-nums text-[#D4B46A] font-medium px-2">
              مدة الجلسة: {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#145340] text-[#FAF7F0] rounded-lg hover:bg-[#196650] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ رابط القاعة'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#9B2C2C] text-white rounded-lg hover:bg-[#7A1E1E] transition-colors cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              <span>مغادرة القاعة</span>
            </button>
          </div>
        </div>

        {/* Classroom Stage */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[#08241C] text-[#FAF7F0] rounded-xl p-6 min-h-[230px] flex flex-col justify-between islamic-lattice-dark border border-[#145340]">
              <div className="flex items-center justify-between text-xs text-[#D4B46A]">
                <span>غرفة {session.roomCode}</span>
                <span>{getClassTypeLabel(session.classType)}</span>
              </div>
              <div className="text-center space-y-2 py-4">
                <p className="font-editorial text-2xl font-bold">{session.teacherName}</p>
                <p className="text-xs text-[#FAF7F0]/80 flex items-center justify-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#D4B46A]" />
                  <span>المشاركون: {session.studentNames.join('، ')}</span>
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-[#FAF7F0]/70">
                <span>قاعة التلاوة والإقراء — أكاديمية اقرأ ورتل</span>
                {onOpenQuran && (
                  <button
                    type="button"
                    onClick={onOpenQuran}
                    className="underline text-[#D4B46A] hover:text-white cursor-pointer"
                  >
                    فتح المصحف
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E5DEC9] rounded-xl p-6 min-h-[230px] flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#4A5954]">
                <span>إعدادات الصوت والصورة داخل القاعة</span>
                <span>{camOn ? 'الكاميرا مفعّلة' : 'الكاميرا مغلقة'}</span>
              </div>
              <div className="text-center space-y-2 py-4">
                <BookOpen className="w-8 h-8 text-[#0E3B2E] mx-auto" />
                <p className="font-semibold text-sm text-[#16231F]">
                  {micOn ? 'الميكروفون جاهز للتلاوة' : 'الميكروفون مكتوم'}
                </p>
                <p className="text-xs text-[#4A5954]">
                  رابط القاعة الداخلي:{' '}
                  <span dir="ltr" className="font-mono text-[#0E3B2E]">
                    {buildInternalClassroomLink(session.roomCode)}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                    micOn
                      ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                      : 'bg-[#F2ECE0] text-[#16231F] border-[#E5DEC9]'
                  }`}
                >
                  {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  <span>{micOn ? 'كتم الصوت' : 'تشغيل الصوت'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                    camOn
                      ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                      : 'bg-[#F2ECE0] text-[#16231F] border-[#E5DEC9]'
                  }`}
                >
                  {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  <span>{camOn ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
