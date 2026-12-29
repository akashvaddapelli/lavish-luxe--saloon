// Single source of truth for salon business hours / timezone, shared by
// app/api/bookings/route.ts and app/api/bookings/availability/route.ts.
// Values match the hardcoded slot generation previously duplicated in
// components/booking/TimeStep.tsx (9:00-20:00, 30-min steps).
export const SALON_TIMEZONE = 'Asia/Kolkata';
export const OPEN_MINS = 9 * 60;
export const CLOSE_MINS = 20 * 60;
export const SLOT_STEP = 30;

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m ?? 0);
}

export function minutesToTime(mins: number): string {
  return `${Math.floor(mins / 60).toString().padStart(2, '0')}:${(mins % 60).toString().padStart(2, '0')}`;
}

const DATE_FORMAT_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_FORMAT_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidDateFormat(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = DATE_FORMAT_RE.exec(value);
  if (!match) return false;
  const [, y, mo, d] = match.map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function isValidTimeFormat(value: unknown): value is string {
  return typeof value === 'string' && TIME_FORMAT_RE.test(value);
}

// Returns "today" (YYYY-MM-DD) and the current time-of-day in minutes,
// both computed in the salon's local timezone regardless of server TZ.
export function getSalonNow(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SALON_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const date = `${map.year}-${map.month}-${map.day}`;
  // Intl can render midnight as "24" instead of "00" for hour12:false.
  const hour = map.hour === '24' ? 0 : parseInt(map.hour, 10);
  const minutes = hour * 60 + parseInt(map.minute, 10);
  return { date, minutes };
}
