import { describe, it, expect } from 'vitest';
import { shapeEvent, shapeEvents, todayInEventsZone } from './events-public';

// 2026-12-13 16:00 UTC is 11:00 on 13 December in Eastern time.
const NOW = new Date('2026-12-13T16:00:00Z');

describe('shapeEvent', () => {
  it('returns a dated row before today as past', () => {
    const row = { name: 'A', event_date: '2026-07-25', status: 'upcoming' };
    expect(shapeEvent(row, NOW)).toEqual({ name: 'A', event_date: '2026-07-25', status: 'past' });
  });

  it('returns a row dated one day before today as past', () => {
    expect(shapeEvent({ event_date: '2026-12-12', status: 'upcoming' }, NOW).status).toBe('past');
  });

  it('keeps today and later dates as they are', () => {
    const today = { event_date: '2026-12-13', status: 'upcoming' };
    const later = { event_date: '2027-01-02', status: 'upcoming' };
    expect(shapeEvent(today, NOW)).toEqual(today);
    expect(shapeEvent(later, NOW)).toEqual(later);
  });

  it('measures today in Eastern time, not UTC', () => {
    // 02:00 UTC on the 14th is still the 13th in Eastern time.
    const late = new Date('2026-12-14T02:00:00Z');
    expect(todayInEventsZone(late)).toBe('2026-12-13');
    expect(shapeEvent({ event_date: '2026-12-13', status: 'upcoming' }, late).status).toBe('upcoming');
  });

  it('hides the date when none is announced', () => {
    expect(shapeEvent({ event_date: null, status: 'upcoming' }, NOW).event_date).toBeNull();
    expect(shapeEvent({ event_date: '', status: 'upcoming' }, NOW).event_date).toBeNull();
    expect(shapeEvent({ event_date: '2027-01-02', status: 'tba' }, NOW).event_date).toBeNull();
  });

  it('does not mutate its input', () => {
    const row = { event_date: '2026-07-25', status: 'upcoming' };
    shapeEvent(row, NOW);
    expect(row.status).toBe('upcoming');
  });
});

describe('shapeEvents', () => {
  it('handles a null result', () => {
    expect(shapeEvents(null, NOW)).toEqual([]);
  });
});
