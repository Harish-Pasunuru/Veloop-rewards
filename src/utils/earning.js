
export const WATCH_MS = 4 * 60 * 60 * 1000;
export const DAILY_MS = 24 * 60 * 60 * 1000;

export const remaining = (until, now = Date.now()) =>
  Math.max(0, (Number(until) || 0) - now);

export function cooldownLabel(until, now = Date.now()) {
  const minutes = Math.ceil(remaining(until, now) / 60000);

  return minutes >= 60
    ? `Back in ${Math.ceil(minutes / 60)}h`
    : `Back in ${minutes}m`;
}
