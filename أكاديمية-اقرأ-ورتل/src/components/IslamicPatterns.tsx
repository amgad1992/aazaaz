import React, { useState } from 'react';

export function RubElHizbOrnament({
  className = 'w-10 h-10 text-[#B68D40]',
  animate = false,
}: {
  className?: string;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} ${animate ? 'animate-ornament-slow' : ''}`}
    >
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        transform="rotate(45 32 32)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="32" r="7" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
    </svg>
  );
}

export function ArchDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-8 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[#E5DEC9]" />
      <RubElHizbOrnament className="w-6 h-6 text-[#B68D40]" />
      <span className="h-px flex-1 bg-[#E5DEC9]" />
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E3B2E] to-[#08241C] text-[#FAF7F0] p-6 text-center islamic-lattice-dark ${className}`}
      >
        <RubElHizbOrnament className="w-12 h-12 text-[#D4B46A] mb-3" />
        <span className="font-editorial text-lg text-[#FAF7F0]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
