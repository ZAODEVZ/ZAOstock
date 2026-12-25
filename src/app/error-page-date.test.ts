import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// The error page types its words by hand (it must not import festival.ts), so
// it kept saying "The festival is still on: October 3, 2026" after the day had
// passed. The not-found page said "The festival is" that same day.
const read = (file: string) =>
  readFileSync(path.join(process.cwd(), 'src/app', file), 'utf8').replace(/\s+/g, ' ');

const FESTIVAL_DAY = /\bOct(?:ober|\.)? 3\b|\b3(?:rd)? Oct(?:ober)?\b|2026-10-03|FESTIVAL\.(?:date|dateLabel|shortDate)\b/i;
const STILL_AHEAD = /festival is (?:still )?(?:on\b|\{FESTIVAL)/i;

describe('error and not-found pages after ZAOstock 2026', () => {
  it('the error page names no past festival date', () => {
    expect(read('error.tsx')).not.toMatch(FESTIVAL_DAY);
  });

  it.each(['error.tsx', 'not-found.tsx'])('%s does not say the festival is ahead', (file) => {
    expect(read(file)).not.toMatch(STILL_AHEAD);
  });

  it('the patterns match the old lines', () => {
    const oldError = 'The festival is still on: October 3, 2026 at the';
    expect(oldError).toMatch(FESTIVAL_DAY);
    expect(oldError).toMatch(STILL_AHEAD);
    expect('The festival is {FESTIVAL.dateLabel} at the').toMatch(STILL_AHEAD);
  });
});

// The paste-ready blurbs on /brand are what other people copy, so they must
// read as a festival that has happened.
describe('brand blurbs after ZAOstock 2026', () => {
  const block = read('brand/page.tsx').match(/const COPY_BLOCKS = \[(.*?)\];/)?.[1] ?? '';
  const blurbs = [...block.matchAll(/text: `(.*?)`,/g)].map((m) => m[1]);
  const UPCOMING = /returns to|ZAOstock is a free|evening continues|There is no ticket|stage wraps|night moves/;

  it('finds all three blurbs', () => {
    expect(blurbs).toHaveLength(3);
  });

  it('each one puts the 2026 day in the past', () => {
    for (const blurb of blurbs) {
      expect(blurb).toMatch(/^ZAOstock 2026 /);
      expect(blurb).toMatch(/\b(?:held|was|happened)\b/);
      expect(blurb).not.toMatch(UPCOMING);
    }
  });
});
