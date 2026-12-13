// Shapes event rows for the public and team events routes. The events table
// stores status by hand and drifted: a row stayed "upcoming" after its date.
// So status is derived at request time from event_date.

/** Calendar day "today" is measured in. The festival runs on Eastern time. */
export const EVENTS_TIME_ZONE = 'America/New_York';

/** Status values that mean no date has been announced yet. */
const UNANNOUNCED_STATUSES = new Set(['tba', 'tbd', 'unannounced', 'announced_soon']);

export type EventRow = {
  event_date?: string | null;
  status?: string | null;
  [key: string]: unknown;
};

/** Today as YYYY-MM-DD in EVENTS_TIME_ZONE. */
export function todayInEventsZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: EVENTS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * A dated row before today is returned as past, never upcoming. A row whose
 * date is not announced (no usable date, or a TBA status) exposes no date.
 */
export function shapeEvent<T extends EventRow>(row: T, now: Date = new Date()): T {
  const status = (row.status ?? '').toLowerCase();
  const day = typeof row.event_date === 'string' ? row.event_date.slice(0, 10) : '';
  // The regex checks shape only: an impossible date such as 2026-13-45 passes it and is
  // compared as text. Dates come from the events table, which stores real calendar days.
  const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(day) && !UNANNOUNCED_STATUSES.has(status);
  if (!hasDate) return { ...row, event_date: null };
  if (day < todayInEventsZone(now)) return { ...row, status: 'past' };
  return row;
}

export function shapeEvents<T extends EventRow>(rows: T[] | null, now: Date = new Date()): T[] {
  return (rows ?? []).map((r) => shapeEvent(r, now));
}
