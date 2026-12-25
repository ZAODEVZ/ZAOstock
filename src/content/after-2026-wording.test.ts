import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SOCIALS } from './site';

// ORD-2476, Dec 22 receipt, section 2: words that still read as if ZAOstock
// 2026 had not happened. The /press line about Black Moon is left alone on
// purpose: the door charge is unconfirmed. The /tickets admission wording and
// the /terms refund sentence are Zaal's call and are not pinned here.

// Line endings normalised and comments dropped, so only shipped words count.
const shipped = (p: string) =>
  readFileSync(path.join(process.cwd(), p), 'utf8')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => !/^\s*(\/\/|\/\*|\*(\s|\/))/.test(l))
    .join('\n')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

const RETIRED: Record<string, RegExp[]> = {
  'src/components/poster/Header.tsx': [/label: 'Tickets'/],
  'src/app/llms.txt/route.ts': [/festival needs built/],
  'src/app/live/page.tsx': [/goes on\s+the list/, /The real thing is free/, /Host one yourself/, /Nobody has to ask/],
  'src/content/live.ts': [/an X Space, online/, /an X Space ran/],
  'docs/builders/build-on-zaostock-2026-08-29.md': [
    /can use on 3 October\./,
    /what runs on 3 October/,
    /it runs on 3 October/,
    /Volunteer roles for 3 October/,
    /ticket\.zaostock\.com/,
    /\| Expected \|/,
    /"your ticket"/,
    /if it ran, it could run/,
    /Keep the festival page words plain/,
    /online 1,000/,
    /festival needs\n/,
    /ZAOstock is a free, one-day/,
    /street clears at six/,
    /hosts its own evening/,
  ],
  'src/app/contact/page.tsx': [/ticket%20question/],
  'src/app/thanks/page.tsx': [/ticket%20question/],
  'src/app/terms/page.tsx': [/ticket%20question/],
  'src/app/partners/page.tsx': [/Logos on the way/, /showComing/],
  'src/components/poster/PartnerTile.tsx': [/Logo coming/],
  'src/app/acadia/page.tsx': [/May 20-Oct 25/, /October 12, 2026/, /can need a reservation/, /\(see below\)/],
};

const PRESENT: Record<string, string[]> = {
  'src/components/poster/Header.tsx': ["{ href: '/tickets', label: 'Support' }"],
  'src/app/llms.txt/route.ts': ['five things the festival needed built'],
  'src/app/live/page.tsx': ['The day was free and all ages at', 'Hosting one yourself', 'Nobody had to ask.'],
  'src/content/live.ts': ['an X Space online, planned for all six hours (noon to 6 PM Eastern)'],
  'src/app/media/page.tsx': ['Before the day (archive, Sep to Oct 2026)'],
  'docs/builders/build-on-zaostock-2026-08-29.md': [
    'could use on 3 October 2026',
    'https://zaostock.com/volunteer',
    '## Five things the festival needed',
    'ZAOstock 2026 was a free, one-day',
  ],
  'src/app/contact/page.tsx': ['ZAOstock%20support%20question'],
  'src/app/terms/page.tsx': ['ZAOstock%20support%20question'],
  'src/app/acadia/page.tsx': [
    'href="https://www.nps.gov/acad"',
    'for current reservation and shuttle dates.',
    'required if driving in season (see Getting in, above)',
    'needs a reservation in season',
    'In 2026 that was May 20 to October 25.',
    'Free seasonal shuttle bus',
    'In 2026 it ran from May 20 to October 12, with most routes starting June 23.',
  ],
};

describe('wording after ZAOstock 2026', () => {
  it.each(Object.entries(RETIRED))('%s drops the old words', (file, patterns) => {
    const body = shipped(file);
    for (const re of patterns) expect(body, re.source).not.toMatch(re);
  });

  it.each(Object.entries(PRESENT))('%s carries the new words', (file, phrases) => {
    const body = shipped(file);
    for (const phrase of phrases) expect(body).toContain(phrase);
  });

  it('keeps the Facebook page link and drops the past Facebook event', () => {
    const platforms: string[] = SOCIALS.map((s) => s.platform);
    expect(platforms).toContain('Facebook');
    expect(platforms).not.toContain('Facebook Event');
  });
});
