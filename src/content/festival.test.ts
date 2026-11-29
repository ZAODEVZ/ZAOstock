import { describe, it, expect } from 'vitest';
import { FESTIVAL, NEXT_EDITION, nextEditionLine } from './festival';

// These values are what the PUBLIC site says. They are locked here so a future
// edit cannot silently change a published fact - or publish something Zaal
// ruled out on 2026-08-10 - without a deliberate, visible change to this file.

describe('FESTIVAL facts', () => {
  it('publishes the confirmed date, venue and window', () => {
    expect(FESTIVAL.date).toBe('2026-10-03T12:00:00-04:00');
    expect(FESTIVAL.dateLabel).toBe('Saturday, October 3, 2026');
    expect(FESTIVAL.shortDate).toBe('Oct 3, 2026');
    expect(FESTIVAL.venue).toBe('Franklin Street Parklet');
    expect(FESTIVAL.shortVenue).toBe('Franklin St Parklet');
    expect(FESTIVAL.city).toBe('Ellsworth, Maine');
    expect(FESTIVAL.window).toBe('12 PM - 6 PM');
  });

  it('publishes free admission and the RSVP destination', () => {
    expect(FESTIVAL.admission).toBe('Free to attend');
    expect(FESTIVAL.rsvpUrl).toBe('https://ticket.zaostock.com');
  });

  it('publishes Black Moon as the confirmed after-party, and NOT as a second simultaneous stage', () => {
    expect(FESTIVAL.afterParty.name).toBe('Black Moon');
    expect(FESTIVAL.afterParty.note).toBe('next door');
    // One venue at a time, corrected 2026-08-23. If this ever flips back to
    // true, the homepage starts telling people they can choose between two
    // rooms during the afternoon, which is the exact claim we removed.
    expect(FESTIVAL.afterParty.hostsSimultaneousStage).toBe(false);
  });

  it('names no performer anywhere in the published facts', () => {
    const blob = JSON.stringify(FESTIVAL).toLowerCase();
    for (const name of ['sen', 'phelan', 'dcoop', 'david cooper']) {
      expect(blob).not.toContain(name);
    }
  });

  it('sets no date other than October 3', () => {
    const blob = JSON.stringify(FESTIVAL).toLowerCase();
    for (const token of ['friday', 'sunday', 'night-before', 'night before', 'multi-day']) {
      expect(blob).not.toContain(token);
    }
  });
});

// ZAOstock 2027. Zaal, 2026-11-29 (ORD-997): "Fall 2027, place to be announced".
// No day is set, so NEXT_EDITION carries the season label and no ISO date.
describe('NEXT_EDITION (ZAOstock 2027)', () => {
  it('pins the season label and carries no day or ISO date', () => {
    expect(NEXT_EDITION.dateLabel).toBe('Fall 2027');
    expect(Object.keys(NEXT_EDITION).sort()).toEqual(['dateLabel', 'name', 'place']);
    const blob = JSON.stringify(NEXT_EDITION);
    expect(blob).not.toMatch(/2027-\d|September|Sept?\b|Saturday|\b18(th)?\b/i);
  });

  it('is after the 2026 festival', () => {
    const year = Number(NEXT_EDITION.dateLabel.match(/\b(20\d{2})\b/)?.[1]);
    expect(year).toBe(2027);
    expect(year).toBeGreaterThan(new Date(FESTIVAL.date).getFullYear());
  });

  it('sets the season and says the place is not set, and names no venue, lineup or ticket', () => {
    expect(NEXT_EDITION.name).toBe('ZAOstock 2027');
    expect(NEXT_EDITION.place).toBe('Place to be announced');
    expect(nextEditionLine()).toBe('ZAOstock 2027: Fall 2027. Place to be announced.');
    const blob = JSON.stringify(NEXT_EDITION).toLowerCase();
    for (const word of ['confirmed', 'ticket', 'rsvp', 'lineup', 'free', 'parklet', 'ellsworth']) {
      expect(blob).not.toContain(word);
    }
  });
});
