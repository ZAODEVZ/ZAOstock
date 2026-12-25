import { describe, it, expect } from 'vitest';
import { FESTIVAL, nextEditionLine } from '@/content/festival';
import { LINEUP_NAMES, PLAYED_NAMES, displayName } from '@/content/site';
import { artistSlug } from '@/content/event-jsonld';
import { GET } from './route';

// THE RED CONTROL FOR THE 2026-09-16 AUDIT FINDING. llms.txt said "Noon to
// 4 PM" and "about 30 minutes each" - stale since the window moved to 12-6
// and set lengths went to 33/40 minutes with seven-minute changeovers, not a
// uniform ~30. The route now interpolates FESTIVAL.window and
// LINEUP_NAMES.length instead of typing its own copy of either fact, so
// this file holds it to those two sources rather than re-typing the
// expected text - a future change to festival.ts or the roster moves this
// test's expectation along with it, the same way it moves the real content.
async function content(): Promise<string> {
  const res = await GET();
  return res.text();
}

describe('GET /llms.txt', () => {
  it('states the real festival window, not a stale one', async () => {
    const text = await content();
    expect(text).toContain(FESTIVAL.window);
    expect(text).not.toMatch(/noon to 4\s*pm/i);
  });

  it('never claims a uniform set length - sets are 33 or 40 minutes, not "about 30"', async () => {
    const text = await content();
    expect(text).not.toMatch(/about 30 minutes each/i);
  });

  it('states the next edition from NEXT_EDITION, free, with no day announced', async () => {
    const text = await content();
    expect(text).toContain(nextEditionLine());
    expect(text).toContain('It is free to attend, no ticket, no gate. The day has not been announced.');
    // The volunteer sheet and 2027 performer pages are public, so "nothing else" was not true.
    expect(text).not.toContain('Nothing else about it is set');
  });

  it('names how many acts played, sourced from PLAYED_NAMES, never the size of the bill', async () => {
    const text = await content();
    expect(text).toContain(`${PLAYED_NAMES.length} acts played back to back`);
    expect(text).toContain(`The ${PLAYED_NAMES.length} acts that played, each with its own page`);
    // The list is names only; the file does not claim an order (see the comment on LINEUP_LINES).
    expect(text).not.toContain('in running order');
    expect(PLAYED_NAMES.length).toBe(LINEUP_NAMES.length);
  });

  it('lists every act by display name with its own page, and no clock times', async () => {
    // 2026-09-29 GEO pass: "named on the site" gave an assistant nothing to
    // answer "who is playing?" from. Every act is listed, by the name Zaal
    // ruled public (displayName), linking its /artist/<slug> page.
    const text = await content();
    for (const name of PLAYED_NAMES) {
      expect(text).toContain(`- ${displayName(name)} - https://zaostock.com/artist/${artistSlug(name)}`);
    }
    const lineup = text.split('## Lineup')[1].split('## Partners')[0];
    expect(lineup).not.toMatch(/\d{1,2}:\d{2}/);
  });

  it('serves as plain text', async () => {
    const res = await GET();
    expect(res.headers.get('Content-Type')).toMatch(/text\/plain/);
  });
});
