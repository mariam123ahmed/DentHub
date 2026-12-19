// SS-03 — admins type clinic times in Cairo local time. The server (Vercel) runs in UTC, so
// `new Date('2026-12-20T10:00:00')` would store 10:00 UTC = 12:00 in Cairo. This converts correctly,
// including Egypt's summer time.
export const CLINIC_TZ = 'Africa/Cairo';

function offsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - at.getTime()) / 60_000);
}

/** '2026-12-20' + '10:00' in Cairo → the matching UTC instant, or null if unreadable. */
export function clinicDateTime(date: string, time: string, timeZone: string = CLINIC_TZ): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const n = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m || !n) return null;
  const naive = Date.UTC(+m[1], +m[2] - 1, +m[3], +n[1], +n[2]);
  if (Number.isNaN(naive)) return null;
  let guess = naive - offsetMinutes(new Date(naive), timeZone) * 60_000;
  guess = naive - offsetMinutes(new Date(guess), timeZone) * 60_000; // second pass settles DST edges
  return new Date(guess);
}

/** UTC instant → { date: 'YYYY-MM-DD', time: 'HH:MM' } in Cairo, for pre-filling edit forms. */
export function toClinicInputs(at: Date, timeZone: string = CLINIC_TZ): { date: string; time: string } {
  const local = new Date(at.getTime() + offsetMinutes(at, timeZone) * 60_000).toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
}
