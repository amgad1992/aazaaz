export const CAIRO_TIMEZONE = 'Africa/Cairo';

export function getCairoDateISO(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CAIRO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function getCairoTimeHM(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: CAIRO_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function getCairoDateTimeLabel(date: Date = new Date()): string {
  return `${getCairoDateISO(date)} · ${getCairoTimeHM(date)} (توقيت القاهرة)`;
}

export function addDaysToCairoISO(startISO: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startISO.trim());
  if (!match) return startISO;
  const [, yStr, mStr, dStr] = match;
  const dt = new Date(Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr)));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function addMonthsToCairoISO(startISO: string, months: number = 1): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startISO.trim());
  if (!match) return startISO;
  const [, yStr, mStr, dStr] = match;
  const origYear = Number(yStr);
  const origMonth = Number(mStr) - 1;
  const origDay = Number(dStr);
  const targetMonthIndex = origMonth + months;
  const targetYear = origYear + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const maxDaysInTarget = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  const safeDay = Math.min(origDay, maxDaysInTarget);
  return new Date(Date.UTC(targetYear, normalizedMonth, safeDay)).toISOString().slice(0, 10);
}

export function isCairoDateExpired(endDateISO?: string, todayISO?: string): boolean {
  if (!endDateISO || !/^\d{4}-\d{2}-\d{2}$/.test(endDateISO)) return false;
  const today = todayISO || getCairoDateISO();
  return today > endDateISO;
}

export function formatCairoArabicDate(isoDate?: string): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, yStr, mStr, dStr] = match;
  const dt = new Date(Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr), 12, 0, 0));
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: CAIRO_TIMEZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dt);
}
