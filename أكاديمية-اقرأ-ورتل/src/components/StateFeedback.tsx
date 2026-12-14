import React from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import { RubElHizbOrnament } from './IslamicPatterns';

export function LoadingState({ message = 'جارٍ تحميل البيانات...' }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-16 px-6 bg-white border border-[#E5DEC9] rounded-xl text-center"
    >
      <Loader2 className="w-7 h-7 text-[#0E3B2E] animate-spin mb-3" />
      <p className="text-sm text-[#4A5954] font-medium">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 bg-[#F2ECE0]/60 border border-[#E5DEC9] rounded-xl text-center">
      <div className="w-12 h-12 rounded-full bg-white border border-[#E5DEC9] flex items-center justify-center mb-4 text-[#0E3B2E]">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="font-editorial text-xl font-bold text-[#16231F] mb-2">{title}</h3>
      <p className="text-sm text-[#4A5954] max-w-md mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function StatusAlert({
  type,
  title,
  message,
}: {
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}) {
  const styles =
    type === 'success'
      ? 'bg-[#E8F3EE] border-[#0E3B2E]/25 text-[#0E3B2E]'
      : type === 'error'
      ? 'bg-[#FDF0F0] border-[#9B2C2C]/30 text-[#7A1E1E]'
      : 'bg-[#F8F1E1] border-[#B68D40]/35 text-[#6D4E18]';

  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div role="alert" className={`flex items-start gap-3 p-4 rounded-xl border ${styles}`}>
      {type === 'info' ? (
        <RubElHizbOrnament className="w-5 h-5 shrink-0 mt-0.5 text-[#936E2A]" />
      ) : (
        <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      )}
      <div className="text-sm leading-relaxed">
        <p className="font-semibold mb-0.5">{title}</p>
        <p className="opacity-90">{message}</p>
      </div>
    </div>
  );
}
