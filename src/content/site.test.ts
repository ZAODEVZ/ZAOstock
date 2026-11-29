import { describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

// slugify() (from '@/lib/artists') sits beside the Supabase admin client,
// unresolvable under vitest without this - same fix sitemap.test.ts and
// artist-slugs.test.ts use.
vi.mock('server-only', () => ({}));

import { PARTNERS, PUBLIC_LINEUP, LINEUP_NAMES, PLAYED_NAMES, RETIRED_ACT_SLUGS, isRetiredAct, artistRecordLine, LINEUP_NAMES_NOTE, TIERS, SITE, DAY, SERIES, ZAO, WAVEWARZ_STATS, ELLSWORTH, DELIVERABLES, SOCIALS, DISPLAY_NAMES, displayName, ZAO_ELLSWORTH_FACEBOOK_URL, zaoEllsworthFacebookUrl, FEEDBACK_FORM_URL, feedbackFormUrl, feedbackEmbedUrl } from './site';
import { slugify } from '@/lib/artists';
import { artistFormUrl, OPS_ACTS, ARTIST_FORM } from './artist-ops';

// The rules festival.test.ts enforces for festival.ts, applied to the facts
// that live here until PRODUCTION's file absorbs them.

// 'north creek' left this list on 2026-09-07: Zaal settled it as the after-party
// act at Black Moon, 6-9pm, underwritten by them. It is no longer proposed.
// 'aquavantes' STAYS: the act is unconfirmed for the programme and its spelling is
// still disputed (repo and organising doc say Aquavantes, Zaal said Aquaventus,
// only Steve can settle it), so it must not reach a public surface either way.
const PROPOSED = ['aquavantes', 'somes sound'];
const NOT_PUBLIC = ['werb', 'sen wilde', 'phelan'];

describe('SITE facts', () => {
  it('publishes noon and the contact address, and no reveal date', () => {
    expect(SITE.musicFrom).toBe('Noon');
    expect(SITE.contact).toBe('info@thezao.com');
    expect('lineupRevealDate' in SITE).toBe(false);
    expect(SITE.submissionCutoffDate).toBe('2026-09-01');
  });

  it('names no proposed act anywhere', () => {
    const blob = JSON.stringify({ PARTNERS, PUBLIC_LINEUP, LINEUP_NAMES, TIERS, SITE, DAY, SERIES }).toLowerCase();
    for (const name of PROPOSED) expect(blob).not.toContain(name);
  });

  it('keeps every unconfirmed act out of the public lineup', () => {
    const blob = PUBLIC_LINEUP.join(' ').toLowerCase();
    for (const name of NOT_PUBLIC) expect(blob).not.toContain(name);
    expect(PUBLIC_LINEUP).toEqual(['LyonsDen']);
  });

  // PUBLIC_LINEUP is the website's half of the reveal: the app reads the artists
  // table, the site reads this array, and on 7 September BOTH have to change.
  // So this array is guaranteed to be edited under time pressure, and a surface
  // that indexes it renders the literal string "undefined" the moment it is
  // emptied or reordered. /program did exactly that on the public run of show.
  it('is never indexed into a template without a guard on the same line', () => {
    const surfaces = ['src/app/program/page.tsx', 'src/app/page.tsx'];
    for (const p of surfaces) {
      const src = readFileSync(path.join(process.cwd(), p), 'utf8');
      for (const line of src.split('\n')) {
        for (const hit of line.matchAll(/\$\{PUBLIC_LINEUP\[(\d+)\]\}/g)) {
          const i = hit[1];
          expect(
            line,
            `${p}: PUBLIC_LINEUP[${i}] is interpolated with nothing checking it exists`,
          ).toMatch(new RegExp(`PUBLIC_LINEUP\\[${i}\\]\\s*(\\?|&&)`));
        }
      }
    }
  });

  it('carries no price until Zaal types one', () => {
    for (const t of TIERS) expect(t.price).toBeNull();
  });

  it('lists ten confirmed partners', () => {
    // Ninth since 2026-09-16: WE THE MEDIA, media and content capture (Zaal).
    // Tenth since 2026-09-18: Heart of Ellsworth, confirmed in writing by
    // their own email asking to be listed; Zaal said yes to all of it.
    // Eleventh since 2026-09-16 (Motomoto x Zaal call, tracker card 9793):
    // Baraza, Motomoto's AI-voice media distribution project.
    // Back to ten on 2026-10-05: the funding partner was removed (Zaal: the platform wound down).
    expect(PARTNERS).toHaveLength(10);
    expect(PARTNERS.map((p) => p.name.toLowerCase()).join('|')).not.toContain(['art', 'izen'].join(''));
    expect(PARTNERS.map((p) => p.name)).toContain('Bomb Squad');
    expect(PARTNERS.map((p) => p.name)).toContain('COC Concertz');
    expect(PARTNERS.map((p) => p.name)).toContain('WE THE MEDIA');
    expect(PARTNERS.map((p) => p.name)).toContain('Heart of Ellsworth');
    expect(PARTNERS.map((p) => p.name)).toContain('Baraza');
    for (const p of PARTNERS) expect(p.confirmed).toBe(true);
  });

  // THE 2026-09-16 AUDIT FINDING: City of Ellsworth was the only confirmed
  // partner with no logoSrc, rendering bare by omission - nothing forced
  // anyone adding a partner to notice they'd skipped a logo. `textOnly` must
  // now be set explicitly whenever logoSrc is absent, so a partner with
  // neither is a red control here rather than a silent bare render live.
  it('gives every confirmed partner a logo file or an explicit text-only mark, never neither', () => {
    const bare = PARTNERS.filter((p) => !p.logoSrc && p.textOnly !== true).map((p) => p.name);
    expect(bare).toEqual([]);
  });

  it('every logoSrc resolves to a real file in public/partners', () => {
    for (const p of PARTNERS) {
      if (!p.logoSrc) continue;
      const abs = path.join(process.cwd(), 'public', p.logoSrc);
      expect(existsSync(abs), `${p.name}: ${p.logoSrc}`).toBe(true);
    }
  });

  // The test above was called '...and only partners with a POC field' and made
  // no assertion about poc whatsoever. The gating rule over PARTNERS is strict -
  // a partner is published only when it is confirmed AND poc names the ZAO team
  // member who owns the relationship - and only half of it was enforced.
  //
  // COC Concertz was the one exception from 2026-08-27 until 2026-09-10, when
  // Zaal typed both halves: POC Thy Revolution, role Co-presenter. There is no
  // exception now, so a new unowned partner goes red on its own.
  it('gives every published partner a typed role and a named owner', () => {
    const untyped = PARTNERS.filter((p) => p.role === 'UNSET' || p.poc === 'UNSET').map((p) => p.name);
    expect(untyped).toEqual([]);
    const coc = PARTNERS.find((p) => p.name === 'COC Concertz');
    expect(coc?.poc).toBe('Thy Revolution');
    expect(coc?.role).toBe('Co-presenter');
    for (const p of PARTNERS) {
      expect(p.poc.trim()).not.toBe('');
      expect(p.role.trim()).not.toBe('');
    }
  });

  it('describes one venue at a time with no changeover DJ', () => {
    const blob = JSON.stringify(DAY).toLowerCase();
    expect(blob).not.toContain('dj in every');
    expect(blob).not.toContain('second stage');
    expect(DAY[0].what).toContain('MC');
  });

  it('never claims a tax-deductible path', () => {
    const blob = JSON.stringify({ SITE, TIERS }).toLowerCase();
    expect(blob).not.toContain('tax-deductible');
    expect(blob).not.toContain('501(c)');
  });
});

// THE 2026-09-16 AUDIT FINDING: zaostock.com carried zero social links
// anywhere. Every href here was independently verified live (curl 200, or
// for YouTube a flat-playlist fetch) except Facebook, which returns a
// login/checkpoint wall to curl from this machine - those two are
// verified-by-reference, not by an independent fetch, and stay in this list
// on that basis. Nothing NOT on this exact list may be added without the
// same live check: no invented ZAOstock-branded handle exists, TikTok is
// flagged stale on the socials map, and no ZAO account was found on
// Bluesky, Reddit, Threads or Lens.
describe('SOCIALS - only the six verified estate channels', () => {
  // Telegram removed 2026-09-29 on Zaal's word; it is no longer public.
  it('lists exactly these six platforms, no more, no fewer', () => {
    expect(SOCIALS.map((s) => s.platform)).toEqual([
      'X',
      'Instagram',
      'YouTube',
      'Facebook',
      'Facebook Event',
      'Discord',
    ]);
  });

  it('every href is exactly the verified URL, not a ZAOstock-branded guess', () => {
    const byPlatform = Object.fromEntries(SOCIALS.map((s) => [s.platform, s.href]));
    expect(byPlatform.X).toBe('https://x.com/thezaodao');
    expect(byPlatform.Instagram).toBe('https://instagram.com/zaofestivals/');
    expect(byPlatform.YouTube).toBe('https://youtube.com/@thezaodao');
    expect(byPlatform.Facebook).toBe('https://facebook.com/zaofestivals');
    expect(byPlatform['Facebook Event']).toBe('https://facebook.com/events/28051455107809318');
    expect(byPlatform.Discord).toBe('https://discord.com/invite/ACJyYQH3BE');
    expect(byPlatform.Telegram).toBeUndefined();
  });

  // THE RED CONTROL. A platform with no ZAO account at all must never appear,
  // no matter how it is spelled or cased.
  it('never lists TikTok, Bluesky, Reddit, Threads or Lens', () => {
    const blob = JSON.stringify(SOCIALS).toLowerCase();
    for (const banned of ['tiktok', 'bluesky', 'bsky', 'reddit', 'threads', 'lens.xyz', 'hey.xyz']) {
      expect(blob).not.toContain(banned);
    }
  });

  it('every entry has real label text, not an icon-only link with nothing for a screen reader', () => {
    for (const s of SOCIALS) {
      expect(s.label.trim()).not.toBe('');
      expect(s.platform.trim()).not.toBe('');
    }
  });

  it('no public surface tags a @ZAOSTOCK placeholder handle - none exists', () => {
    const blob = JSON.stringify({ PARTNERS, SOCIALS, SITE, DAY }).toLowerCase();
    expect(blob).not.toContain('@zaostock');
  });
});

// Zaal, 2026-09-07: "lets just update it with the names but no times and no links
// and over the week this week we will just add it all to the website."
//
// So the guard changed shape rather than going away. It used to say "do not name
// these acts". It now says "name them, but never claim they signed, and publish no
// set time and no link until the rest is filled in". None of them has
// countersigned, so a rendered "confirmed" next to these names would be a
// fabricated signature - the one line that has not moved all week.
describe('the names-only lineup', () => {
  const RUN_OF_SHOW = [
    'The Crown Vics',
    'OPEN X',
    'Grass Rug',
    'Michael Anderson',
    'DCoop',
    'LyonsDen',
    'Tom Fellenz',
  ];

  it('is the seven acts who played, in run-of-show order (Hurricane out 2026-09-10, one act retired 2026-10-05)', () => {
    expect(LINEUP_NAMES).toEqual(RUN_OF_SHOW);
  });

  it('carries NO set time and NO link', () => {
    for (const entry of [...LINEUP_NAMES, LINEUP_NAMES_NOTE]) {
      expect(entry).not.toMatch(/\d{1,2}:\d{2}/);
      expect(entry).not.toMatch(/\b\d{1,2}\s*(AM|PM)\b/i);
      expect(entry).not.toMatch(/https?:\/\//);
    }
  });

  it('never claims these acts are confirmed - none has countersigned', () => {
    expect(LINEUP_NAMES_NOTE.toLowerCase()).not.toContain('confirm');
    for (const p of ['src/app/page.tsx', 'src/app/program/page.tsx']) {
      const lines = readFileSync(path.join(process.cwd(), p), 'utf8').split('\n');
      const offending = lines.filter(
        (l) => l.includes('LINEUP_NAMES') && /confirm/i.test(l),
      );
      expect(offending).toEqual([]);
    }
  });

  it('keeps "confirmed" for PUBLIC_LINEUP only, which is a different and narrower claim', () => {
    expect(PUBLIC_LINEUP).toEqual(['LyonsDen']);
    expect(LINEUP_NAMES.length).toBeGreaterThan(PUBLIC_LINEUP.length);
  });
});

/**
 * DISPLAY_NAMES / displayName() - the identity/display split (Dotfiles,
 * 2026-09-26): a reader may see "LyonsDen Rez Muzik", but LINEUP_NAMES,
 * OPS_ACTS.name, the artist slug, the sitemap and the live Google Form
 * prefill all stay bare "LyonsDen" - a rename on any of those silently
 * breaks a real system (see the comment on DISPLAY_NAMES itself). These
 * tests pin that every identity surface is untouched by the display change.
 */
describe('DISPLAY_NAMES - a typo here cannot create a ghost act', () => {
  it('every key names a real act in LINEUP_NAMES', () => {
    for (const key of Object.keys(DISPLAY_NAMES)) {
      expect(LINEUP_NAMES, key).toContain(key);
    }
  });

  it('falls back to the identity for every act not in the map, and for non-act labels', () => {
    for (const name of LINEUP_NAMES) {
      if (!(name in DISPLAY_NAMES)) expect(displayName(name)).toBe(name);
    }
    expect(displayName('Changeover')).toBe('Changeover');
    expect(displayName('Doors. Music starts at noon.')).toBe('Doors. Music starts at noon.');
  });

  it('LyonsDen displays as "LyonsDen Rez Muzik"', () => {
    expect(displayName('LyonsDen')).toBe('LyonsDen Rez Muzik');
  });
});

describe('identity surfaces are unmoved by the display rename', () => {
  it('the artist form still prefills the bare identity, not the display name', () => {
    const lyonsDen = OPS_ACTS.find((a) => a.name === 'LyonsDen');
    expect(lyonsDen, 'LyonsDen must still exist as an identity in OPS_ACTS').toBeDefined();
    const url = new URL(artistFormUrl({ act: lyonsDen! }));
    expect(url.searchParams.get(ARTIST_FORM.actEntry)).toBe('LyonsDen');
  });

  it('the artist URL slug for LyonsDen is unchanged', () => {
    expect(slugify('LyonsDen')).toBe('lyonsden');
  });
});

// Zaal, 2026-09-07: WaveWarZ is OFF the 3 October programme. The locked run of
// show puts LyonsDen at 16:30 and Fellenz at 17:15 in the window the battle
// used to hold, so it was already off in practice while four surfaces still
// advertised it.
//
// The distinction this guards: WaveWarZ the FORMAT is real, is a confirmed
// partner and genuinely happened at ZAO-CHELLA in December 2024. What is gone is
// the claim that it is on the ZAOstock bill. Do not "fix" this by deleting the
// word everywhere - the history is true and deleting it would be its own error.
describe('WaveWarZ is off the 3 October programme', () => {
  const BATTLERS = ['Jango', 'Lui', 'Quan'];

  it('holds no battle slot in the published day', () => {
    const day = JSON.stringify(DAY);
    expect(day).not.toContain('WaveWarZ');
    expect(day).not.toContain('head to head');
  });

  it('names no battler anywhere in the site content', () => {
    const blob = JSON.stringify({ PARTNERS, PUBLIC_LINEUP, LINEUP_NAMES, TIERS, SITE, DAY, SERIES });
    for (const b of BATTLERS) expect(blob).not.toContain(b);
  });

  it('leaves the outdoor block running to six, with no gap where the battle was', () => {
    const outdoor = DAY.filter((d) => d.where.includes('Franklin Street'));
    expect(outdoor).toHaveLength(1);
    expect(outdoor[0].time).toBe('Noon - 6 PM');
  });

  it('keeps WaveWarZ as a partner, but claiming no stage slot', () => {
    const w = PARTNERS.find((p) => p.name === 'WaveWarZ');
    expect(w).toBeDefined();
    expect(w!.role).not.toContain('ZAOstock stage');
  });

  it('KEEPS the true ZAO-CHELLA 2024 history - that battle really happened', () => {
    const chella = SERIES.find((s) => s.name === 'ZAO-CHELLA');
    expect(chella).toBeDefined();
    expect(JSON.stringify(chella)).toContain('WaveWarZ');
  });
});

/**
 * RETIRED CLAIMS. Each of these was live on a public sponsor surface on
 * 2026-09-09 and was found by rendering the page, not by reading this file.
 * The point of pinning VALUES rather than files is that a barred figure or
 * phrase trips wherever it reappears, including in a file nobody thought to
 * add to a checklist. That is the failure mode these three came back through.
 */
describe('retired claims stay retired', () => {
  // Everything in this module that could reach a page.
  const surfaces = JSON.stringify({ SITE, ZAO, WAVEWARZ_STATS, SERIES, ELLSWORTH, TIERS, DELIVERABLES, DAY });

  const BARRED: ReadonlyArray<readonly [RegExp, string]> = [
    [/\bon-?chain\b/i, 'no crypto or web3 framing on a local Maine surface'],
    [/\bblockchain\b/i, 'no crypto or web3 framing on a local Maine surface'],
    [/\bweb ?3\b/i, 'no crypto or web3 framing on a local Maine surface'],
    [/\b157\b/, 'retired on-chain member figure; the member count is "about 190" (Zaal, 2026-11-29, ORD-997)'],
    [/\b188\b/, 'stale member count; the member count is "about 190" (ORD-997)'],
    [/\b(100|250)\+\s+(ZAO\s+)?members/i, 'stale member count; the member count is "about 190" (ORD-997)'],
    [/\b1,?452\b/, 'stale WaveWarZ figure, superseded 2026-09-09'],
    [/18 September/, 'the reveal is 13 September; the 18th replicated into a sibling lane'],
    [/\$ ?25,?000|\$ ?25K/i, '$25K is internal only; $5,000 is the only public figure'],
    [/four million|\b4 ?million|\b4M\b/i, 'no source for "4 million drove through", MaineDOT included; Zaal: "Drop both" (2026-09-10)'],
    [/(twenty|\d+\+?)\s+countries/i, 'no member-country list exists; Zaal: "Drop both" (2026-09-10)'],
    [/artist'?s travel|covers .{0,20}travel/i, 'ZAO artists travel is digital and not included; Zaal 2026-10-02 stripped the travel promise'],
    [/paid fairly/i, 'Zaal 2026-10-02: say "we help them grow", never "we pay our artists"'],
    [/\b28 (heart|events)|\b50\+ sponsors|sponsors of those events/i, 'no source for the Heart of Ellsworth 28 events / 50+ sponsors; Zaal 2026-10-02 stripped it'],
    [/printed programme/i, 'no printed programme exists; Zaal 2026-10-02 stripped the promise'],
    [/ordinary saturday|published local-business measurement|will publish the comparison/i, 'no measurement will be published; Zaal 2026-10-02 stripped the promise'],
  ];

  for (const [pattern, why] of BARRED) {
    it(`does not carry ${pattern.source} - ${why}`, () => {
      expect(surfaces).not.toMatch(pattern);
    });
  }

  // The two press-kit claims Zaal dropped on 2026-09-10 lived in page files and
  // the press kit, not only in this module, so check every file a reader sees.
  it('keeps "4 million drove through", "N countries", "confirmed agreement" and a stale member count off every public file', () => {
    const roots = ['src/app', 'src/components', 'src/content', 'public', 'docs/marketing/press-kit.md'];
    const files: string[] = [];
    for (const r of roots) {
      const abs = path.join(process.cwd(), r);
      if (r.endsWith('.md')) { files.push(abs); continue; }
      for (const f of readdirSync(abs, { recursive: true }) as string[]) {
        const full = path.join(abs, f);
        // src/app/llms.txt is a route FOLDER, so test the name AND that it is a file.
        if (/\.(tsx?|md|html|txt)$/.test(f) && !/\.test\.tsx?$/.test(f) && statSync(full).isFile()) files.push(full);
      }
    }
    const hits = files.flatMap((f) => {
      const src = readFileSync(f, 'utf8');
      // "confirmed agreement": not every partner has a signed one. Zaal,
      // 2026-09-11, of the partner line: "Soften it".
      // Member count: Zaal, 2026-11-29 (ORD-997): "about 190 members". Never
      // 157, 188, ~190, 100+ or 250+ as a member count.
      return [/four million|\b4 ?million\b/i, /(twenty|\d+\+?)\s+countries/i, /confirmed agreement/i, /paid fairly|printed programme|ordinary saturday|Sculpture Trail|28 events|artist'?s travel/i, /\b(100|250)\+\s+(ZAO\s+)?members|\b(157|188)\+?\s+(\w+\s+){0,3}members|~\s?190\s+members/i]
        .filter((re) => re.test(src))
        .map((re) => `${path.relative(process.cwd(), f)}: ${re.source}`);
    });
    expect(files.length).toBeGreaterThan(50);
    expect(hits).toEqual([]);
  });

  // A guard that cannot fail is not a guard. This proves the check above is
  // actually looking at something, so deleting a constant cannot silently
  // turn every assertion into a pass over an empty string.
  it('is actually inspecting real content', () => {
    expect(surfaces.length).toBeGreaterThan(500);
    expect(surfaces).toContain('Franklin Street Parklet');
  });
});

/**
 * THE CROWD DOES NOT MOVE INDOORS, and no public surface may say it does.
 *
 * Black Moon's evening is North Creek, roughly 6 to 9, on THEIR stage and
 * THEIR licence, underwritten by them. Two reasons this wording is load-bearing
 * rather than fussy. Their posted occupancy has never been given to us, so
 * "everyone goes inside" asserts a fire-code fact nobody has looked up against
 * an expected 200-250 people. And our insurance covers the OUTDOOR day only, a
 * position that depends on their evening not being one continuous ZAOstock event.
 *
 * On 2026-09-09 this claim was live on `/` and `/program` while the sponsor deck
 * carried the careful version, so the surface the town and the artists read was
 * the reckless one and the surface fewest people see was the honest one.
 *
 * The rule matches the CLAIM, not remembered phrasings: a subject meaning
 * everyone, a verb of motion, a destination meaning inside or next door. An
 * earlier version matched only "moves inside" and "moves indoors" and passed
 * cleanly over four live instances of "walks next door".
 */
describe('no public surface claims the crowd goes indoors', () => {
  // TWO HOLES, both found on 2026-09-24 when a change went straight through
  // this guard and into a pull request.
  //
  // 1. site.ts was NOT here. It is the SOURCE: /program renders `SITE.weather`
  //    and /llms.txt reads the same constant, so the sentence is assembled from
  //    a file the guard never opened. A guard that reads four files by name
  //    cannot see a claim injected from a fifth.
  // 2. terms/page.tsx was NOT here either, and it had been carrying "the day
  //    moves indoors to Black Moon Public House" live on main the whole time -
  //    on the page closest to a legal promise.
  const FILES = [
    'src/app/page.tsx',
    'src/app/program/page.tsx',
    'src/app/llms.txt/route.ts',
    'src/app/sponsor/page.tsx',
    'src/app/terms/page.tsx',
    'src/content/site.ts',
    'src/content/festival.ts',
    // Rendered on /program and as FAQPage data for search and AI answers.
    'src/content/quick-answers.ts',
  ];

  // "the day" was missing. The list had "the whole day", so "the day moves
  // inside to Black Moon Public House next door" matched nothing and passed a
  // suite of 448 tests. The near-miss is in the cases below so it cannot be
  // narrowed back out.
  const SUBJECT = /(the whole street|everyone|everybody|the whole day|the day|the crowd|all of us|the street)/i;
  const MOTION = /(walks?|moves?|heads?|goes|go|piles?|files?|streams?)/i;
  const INSIDE = /(next door|inside|indoors|into black moon|in to black moon|in\b)/i;
  const CLAIM = new RegExp(`${SUBJECT.source}[^.!?\\n]{0,60}\\b${MOTION.source}\\b[^.!?\\n]{0,60}${INSIDE.source}`, 'i');

  for (const rel of FILES) {
    it(`${rel} does not assert a crowd movement nobody has measured`, () => {
      const body = readFileSync(path.join(process.cwd(), rel), 'utf8');
      const hit = body.match(CLAIM);
      expect(hit ? `${rel}: ${hit[0]}` : null).toBeNull();
    });
  }

  it('the rule actually fires on the wording that was live', () => {
    // All four real 2026-09-09 instances, kept as cases so the rule cannot be
    // narrowed back to something that passes over them.
    for (const live of [
      'At six the whole street walks next door.',
      'At six the whole street walks next door into Black Moon for the evening.',
      'Everyone moves next door into Black Moon.',
      'the whole street walks in',
      'At six the street clears and the whole day walks inside.',
      // The 2026-09-24 near-miss, verbatim. It was written into SITE.weather,
      // rendered by /program and /llms.txt, and passed because "the day" was
      // not a SUBJECT and site.ts was not a FILE.
      'Rain or shine. If the weather turns, the day moves inside to Black Moon Public House next door.',
      'Rain or shine - if the weather turns, the day moves inside to Black Moon Public House next door.',
      'In the worst case, the day moves indoors to Black Moon Public House.',
    ]) {
      expect(live).toMatch(CLAIM);
    }
  });

  it('does not fire on the wording that is correct', () => {
    for (const ok of [
      'At six the street clears, and Black Moon next door hosts their own evening.',
      'North Creek, hosted by Black Moon. Their stage, their evening.',
      'Black Moon Public House, next door',
      // The wording that replaced the near-miss on 2026-09-24. If this ever
      // starts matching, the rule has been widened past what it is for: saying
      // the bar next door exists is not claiming our crowd relocates into it.
      'Rain or shine - we do not cancel for weather. The artists play under a tent, but the parklet is open to the sky, so dress for it.',
      'Black Moon Public House next door hosts its own evening; that is their room and their event, not a second ZAOstock stage.',
    ]) {
      expect(ok).not.toMatch(CLAIM);
    }
  });
});


/**
 * NO PUBLIC PAGE PUBLISHES A RECURRING MEETING TIME unless somebody holds it.
 *
 * /meetings advertised two open meetings a day, 11:30 AM and 5 PM Eastern,
 * "every day until 3 October", in copy that invited people to whichever suited
 * them "so nobody has to choose between this and a job". Zaal, 2026-09-09: "we
 * never do the standups tbh". It was true when written on 29 August and went
 * stale without anyone touching the page.
 *
 * This is the worst-consequence version of the stale-claim family, because a
 * wrong figure misleads a reader and a wrong meeting time makes somebody travel.
 *
 * Matches the CLAIM, not the old wording: a clock time next to a recurrence
 * word. If a real standing meeting ever starts, someone must delete this test
 * deliberately and name who is holding it.
 */
describe('no public page publishes a recurring meeting time', () => {
  const PAGES = ['src/app/meetings/page.tsx', 'src/app/page.tsx', 'src/app/program/page.tsx'];
  const TIME = /\b(?:[01]?\d|2[0-3])(?::[0-5]\d)?\s*(?:AM|PM|am|pm)\b/;
  const RECURS = /\b(every ?day|daily|each day|(?:twice|once|two|three) a day|meetings? a day|a day|per day|every week|weekly)\b/i;
  const NEAR = new RegExp(`(?:${TIME.source}[^.!?\n]{0,80}${RECURS.source})|(?:${RECURS.source}[^.!?\n]{0,80}${TIME.source})`, 'i');

  for (const rel of PAGES) {
    it(`${rel} does not advertise a standing meeting time`, () => {
      const body = readFileSync(path.join(process.cwd(), rel), 'utf8');
      // Strip comments: the history of the retirement is written in them and
      // must stay readable without tripping the guard it explains.
      const code = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const hit = code.match(NEAR);
      expect(hit ? `${rel}: ${hit[0]}` : null).toBeNull();
    });
  }

  it('fires on the wording that was live', () => {
    for (const live of [
      'Two open meetings a day, 11:30 AM and 5 PM Eastern',
      '11:30 AM Eastern, every day',
      'daily at 5 PM',
    ]) {
      expect(live).toMatch(NEAR);
    }
  });

  it('does not fire on the run of show', () => {
    for (const ok of [
      'Music starts at noon and the street clears at six.',
      '12:05 The Crown Vics. 30 minutes.',
      'Soundcheck is the evening of Friday 2 October.',
    ]) {
      expect(ok).not.toMatch(NEAR);
    }
  });
});

// Zaal, 2026-09-10: "He knows, strip him today." Hurricane is out, eight acts,
// no replacement. A note that he is out may stay; a billing may not.
describe('Hurricane is off the bill', () => {
  const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');

  it('is not billed on any surface that names the acts', () => {
    expect(LINEUP_NAMES).not.toContain('Hurricane');
    expect(read('src/content/program.ts')).not.toMatch(/label:\s*'Hurricane'/);
    expect(read('ops-room/ops-room.src.html')).not.toMatch(/n:"Hurricane"|id:"hurricane"/);
    expect(read('docs/marketing/press-kit.md')).not.toMatch(/hurricane/i);
    expect(read('scripts/create-artist-form.gs')).not.toMatch(/'Hurricane - /);
  });

  it('is counted as eight wherever the kit states a count', () => {
    expect(read('docs/marketing/press-kit.md')).not.toMatch(/\bnine\b/i);
  });
});

// Zaal, 2026-09-10: "enteract is not a partner neither is we 3 metal". Both had
// been rendering as confirmed partners on /, /press and /partners.
describe('ENTERACT and Web3Metal are not partners', () => {
  const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
  it('never reappear in PARTNERS or on a surface that lists partners', () => {
    const names = PARTNERS.map((p) => p.name.toLowerCase().replace(/\s+/g, ''));
    for (const gone of ['enteract', 'web3metal']) expect(names).not.toContain(gone);
    for (const f of ['docs/marketing/press-kit.md', 'src/app/llms.txt/route.ts']) {
      const lines = read(f).split('\n').filter((l) => !l.trim().startsWith('//'));
      expect(lines.filter((l) => /enteract|web3 ?metal/i.test(l)), f).toEqual([]);
    }
  });
});

// No crypto framing in public copy (a standing rule for the local Maine
// audience). "during NFT NYC" was retired from the press kit on 2026-09-10 and
// was still live in SERIES and llms.txt: a retirement is a search, not an edit.
describe('the retired "NFT NYC" framing', () => {
  it('appears on no rendered surface', () => {
    const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
    expect(JSON.stringify(SERIES)).not.toMatch(/NFT/);
    for (const f of ['src/app/llms.txt/route.ts', 'docs/marketing/press-kit.md', 'src/app/page.tsx', 'src/app/sponsor/page.tsx', 'src/app/event-organizers/page.tsx', 'src/app/festivals/page.tsx']) {
      expect(read(f), f).not.toMatch(/NFT NYC/);
    }
  });
});

// "rain or shine under tent cover" - Zaal, 2026-09-24 16:5x: "stop saying this
// since its not true". The parklet is open to the sky; the Wallace tent covers
// the stage, not the crowd.
//
// It was corrected across seven src/ surfaces that day and the count was
// reported as complete. It was not. On 2026-09-25 11:5x the sentence was still
// being served, verbatim, by
//
//     https://zaostock.com/design/colors.html   ->  200, "Rain or shine, under tent cover."
//
// as demo copy inside an alert component. Every guard above reads a
// hand-written list of .ts/.tsx files under src/, so a claim sitting in a
// static .html file under public/ was unreachable by construction - not missed,
// unreadable. The same page also promised "Lineup is announced 1 September",
// three weeks stale.
//
// Two changes, because either alone leaves the hole:
//  1. The four demo alert strings now say "Sample alert copy. Not a festival
//     fact." A design demo that quotes real copy becomes a public claim that
//     nobody is maintaining.
//  2. This guard WALKS public/ instead of naming files. A list cannot cover a
//     file that does not exist yet, and public/ is where a stray .html lands.
describe('the retired "under tent cover" promise', () => {
  const TENT = /under\s+(the\s+)?tent\s+cover/i;

  const htmlUnderPublic = (): string[] => {
    const root = path.join(process.cwd(), 'public');
    if (!existsSync(root)) return [];
    return (readdirSync(root, { recursive: true }) as string[])
      .filter((f) => f.endsWith('.html'))
      .map((f) => path.join('public', f));
  };

  // A walk that returns nothing is indistinguishable from a walk that found
  // nothing wrong. Prove the walk can see before trusting what it did not find.
  it('the walk actually reaches public/', () => {
    const files = htmlUnderPublic();
    expect(files.length, 'no .html found under public/ - the walk is blind').toBeGreaterThan(0);
    expect(files, 'the file that carried the live claim must be in scope').toContain(
      path.join('public', 'design', 'colors.html'),
    );
  });

  it('the rule fires on the wording that was live', () => {
    for (const live of [
      'Rain or shine, under tent cover.',
      'rain or shine under tent cover',
      'Rain or shine, under the tent cover.',
    ]) {
      expect(live).toMatch(TENT);
    }
  });

  it('does not fire on the wording that is correct', () => {
    for (const ok of [
      'Rain or shine - we do not cancel for weather. The parklet is open to the sky, so dress for it.',
      'Tent cover from Wallace Events over the stage.',
      'The stage is under cover; the parklet is open to the sky.',
    ]) {
      expect(ok).not.toMatch(TENT);
    }
  });

  for (const rel of [
    'src/content/site.ts',
    'src/content/festival.ts',
    'src/app/page.tsx',
    'src/app/program/page.tsx',
    'src/app/llms.txt/route.ts',
    'src/app/terms/page.tsx',
    'src/app/sponsor/page.tsx',
  ]) {
    it(`${rel} does not promise tent cover`, () => {
      const lines = readFileSync(path.join(process.cwd(), rel), 'utf8')
        .split('\n')
        .filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*'));
      const hit = lines.find((l) => TENT.test(l));
      expect(hit ? `${rel}: ${hit.trim()}` : null).toBeNull();
    });
  }

  it('no .html under public/ promises tent cover, or moves the crowd indoors', () => {
    const SUBJECT = /(the whole street|everyone|everybody|the whole day|the day|the crowd|all of us|the street)/i;
    const MOTION = /(walks?|moves?|heads?|goes|go|piles?|files?|streams?)/i;
    const INSIDE = /(next door|inside|indoors|into black moon|in to black moon)/i;
    const CLAIM = new RegExp(`${SUBJECT.source}[^.!?\\n]{0,60}\\b${MOTION.source}\\b[^.!?\\n]{0,60}${INSIDE.source}`, 'i');

    // matchAll, not match. Reporting only the first hit per file turns one
    // fix into N runs: this guard found three separate live claims in
    // public/design/ and surfaced them one at a time until it was changed.
    const bad: string[] = [];
    for (const rel of htmlUnderPublic()) {
      const body = readFileSync(path.join(process.cwd(), rel), 'utf8');
      for (const m of body.matchAll(new RegExp(TENT.source, 'gi'))) bad.push(`${rel}: ${m[0]}`);
      for (const m of body.matchAll(new RegExp(CLAIM.source, 'gi'))) bad.push(`${rel}: ${m[0]}`);
    }
    expect(bad).toEqual([]);
  });
});

describe('ZAO Ellsworth footer link renders nothing until the Page exists', () => {
  // Same pattern as checkout.test.ts's Stripe/Unlock rails: a link to a
  // Page that does not exist yet is worse than no link, so UNSET must
  // resolve to null, not to a broken href.
  it('is still UNSET, and the helper hands back null for it', () => {
    expect(ZAO_ELLSWORTH_FACEBOOK_URL).toBe('UNSET');
    expect(zaoEllsworthFacebookUrl()).toBeNull();
  });

  it('refuses a URL that is not on facebook.com', () => {
    for (const wrong of ['https://instagram.com/zaoellsworth', 'facebook.com/zaoellsworth', 'https://fb.com/zaoellsworth', '']) {
      expect(zaoEllsworthFacebookUrl(wrong)).toBeNull();
    }
  });

  it('hands back the real link once it is a real one', () => {
    const real = 'https://facebook.com/zaoellsworth';
    expect(zaoEllsworthFacebookUrl(real)).toBe(real);
  });

  it('also accepts the www. form - a browser address bar shows it just as often', () => {
    // Found 2026-09-27 (Dotfiles, reviewing #357): the single-prefix version
    // would have rendered nothing for a real, correctly-pasted Page URL.
    const withWww = 'https://www.facebook.com/zaoellsworth';
    expect(zaoEllsworthFacebookUrl(withWww)).toBe(withWww);
  });
});

/**
 * ZAOSTOCK 2026 IS OVER (Zaal, 2026-10-04: "pushing eveything zaostock to the
 * past"). The festival happened on 3 October, so no public page may invite
 * anyone to it. These phrases each read as an upcoming day; the guard walks
 * the public page files so one that comes back in a file nobody listed trips
 * here. /team, /api, /live and the countdown/calendar components are not
 * public pages and are left out (the components are kept but unrendered).
 */
describe('ZAOstock 2026 is over: no public page invites anyone to it', () => {
  const UPCOMING: ReadonlyArray<readonly [RegExp, string]> = [
    [/>\s*RSVP free\s*</, 'RSVP is over'],
    [/See you on\s*<br \/>\s*<em>Franklin Street/, 'the closing section is a thank-you now'],
    [/Coming to ZAOstock\?/, 'the day has passed'],
    [/title="Before you come/, 'there is nothing to prepare for'],
    [/<Countdown\b/, 'no countdown to a day that has passed'],
    [/<AddToCalendar\b/, 'no calendar invite to a day that has passed'],
    [/is on the ZAOstock roster/, 'artists played, they are not on a roster for a coming day'],
  ];

  const pageFiles = (readdirSync(path.join(process.cwd(), 'src/app'), { recursive: true }) as string[])
    .filter((f) => /\.tsx$/.test(f) && !/\.test\.tsx$/.test(f))
    .filter((f) => !/^(team|api|live)[\\/]/.test(f))
    .map((f) => path.join(process.cwd(), 'src/app', f));

  it('is actually inspecting the public pages', () => {
    expect(pageFiles.length).toBeGreaterThan(20);
    expect(pageFiles.some((f) => f.endsWith(path.join('tickets', 'page.tsx')))).toBe(true);
  });

  for (const [pattern, why] of UPCOMING) {
    it(`no page carries ${pattern.source} - ${why}`, () => {
      const hits = pageFiles.filter((f) => pattern.test(readFileSync(f, 'utf8'))).map((f) => path.relative(process.cwd(), f));
      expect(hits).toEqual([]);
    });
  }

  it('the control can fail: the pattern list does match a known upcoming line', () => {
    expect('<Button>RSVP free</Button>').toMatch(UPCOMING[0][0]);
  });
});

/**
 * NOBODY HAS CONFIRMED WHAT HAPPENED ON THE DAY (2026-10-04). The site may say
 * ZAOstock 2026 was held, was free, was streamed, and what was BILLED. It may
 * not say a named act, "the eight acts" or the after-party acts actually
 * played, that the set order or times are what happened, or that the
 * after-party ran as listed, until the owner confirms. Stream evidence
 * suggests fewer than eight sets and some running off schedule, with no
 * after-party footage. These phrases are barred from every public file.
 *
 * src/app/live and its content (live.ts, replay.ts, ReplayPlayer.tsx) are
 * excluded: a separate change owns the replay surface and its wording.
 */
describe('claims about who played stay within what Zaal has confirmed', () => {
  // Zaal, 2026-10-04: seven acts, "yes all played"; and the after-party ran
  // ("A and it was awesome"). Its flyer line "Oven Baked Beats DJ Aquavantes" is
  // two acts, and all five played (Zaal, 2026-10-07: "everyone played sorry i
  // ment 5"; #455). So "played" is allowed for
  // PLAYED_NAMES and the after-party: never for "eight", which is not the count.
  const BARRED_PERFORMANCE: ReadonlyArray<readonly [RegExp, string]> = [
    [/\b(eight|8|all eight|all 8)( independent)? (acts|artists) (that |who )?played\b/i, 'seven acts played'],
    [/LINEUP_NAMES\.length\}?[^\n]{0,60}\bplayed\b/, 'count who played with PLAYED_NAMES'],
    [/Played in order/, 'say "Running order"'],
  ];

  const roots = ['src/app', 'src/components', 'src/content', 'docs/marketing'];
  const OWNED_ELSEWHERE = /(^|[\\/])(live[\\/]page\.tsx|live\.ts|replay\.ts|ReplayPlayer\.tsx|lineup-fallback\.ts)$/;
  const files: string[] = [];
  for (const r of roots) {
    const abs = path.join(process.cwd(), r);
    for (const f of readdirSync(abs, { recursive: true }) as string[]) {
      const full = path.join(abs, f);
      if (/\.(tsx?|md|html|txt)$/.test(f) && !/\.test\.tsx?$/.test(f) && !OWNED_ELSEWHERE.test(f) && statSync(full).isFile()) files.push(full);
    }
  }

  it('is actually inspecting the public files', () => {
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((f) => f.endsWith(path.join('tickets', 'page.tsx')))).toBe(true);
    expect(files.some((f) => f.endsWith(path.join('live', 'page.tsx')))).toBe(false);
  });

  for (const [pattern, why] of BARRED_PERFORMANCE) {
    it(`no public file carries ${pattern.source} - ${why}`, () => {
      const hits = files.filter((f) => pattern.test(readFileSync(f, 'utf8'))).map((f) => path.relative(process.cwd(), f));
      expect(hits).toEqual([]);
    });
  }

  it('the control can fail: the patterns do match the wording they bar', () => {
    expect('the 8 acts played back to back').toMatch(BARRED_PERFORMANCE[0][0]);
    expect('Eight independent artists played one stage').toMatch(BARRED_PERFORMANCE[0][0]);
    expect('{LINEUP_NAMES.length} acts played from noon').toMatch(BARRED_PERFORMANCE[1][0]);
    expect('7 independent acts played back to back').not.toMatch(BARRED_PERFORMANCE[0][0]);
  });

  // The artist page passes the DATABASE row's name, and nothing holds that
  // column to the spelling in site.ts. The sentence is assembled at run time,
  // where the source scan above cannot see it, so it is tested here.
  it('every act that played gets "played ZAOstock"', () => {
    for (const name of PLAYED_NAMES) {
      expect(isRetiredAct(name), name).toBe(false);
      const line = artistRecordLine(name, 'Oct 3, 2026', 'in Ellsworth, Maine');
      expect(line, name).toContain('played ZAOstock on Oct 3, 2026 in Ellsworth, Maine.');
    }
    expect(isRetiredAct('')).toBe(false);
  });

  it('the artist page builds that sentence through artistRecordLine, not by comparing names itself', () => {
    const page = readFileSync(path.join(process.cwd(), 'src/app/artist/[slug]/page.tsx'), 'utf8');
    expect(page.match(/artistRecordLine\(artist\.name/g)?.length).toBe(2);
    expect(page).not.toMatch(/played ZAOstock on/);
  });

  it('the bill and the record are the same acts', () => {
    expect(PLAYED_NAMES).toEqual(LINEUP_NAMES);
    expect(LINEUP_NAMES).toHaveLength(7);
  });
});

// Zaal, 2026-10-05: two names are retired from every public mention, now and in
// the future.
// The repo is public, so this test builds the names from fragments: a test that
// spelled them out would be the one file that still carried them.
describe('retired names appear nowhere in the public site', () => {
  const ACT = ['acad', 'ia ris', 'ing'].join('');
  const ACT_SLUG = ['acad', 'ia-ris', 'ing'].join('');
  const PLATFORM = ['art', 'izen'].join('');
  const retired = new RegExp(`${ACT}|${ACT_SLUG.replace('-', '[- _]?')}|${PLATFORM}`, 'i');
  const roots = ['src', 'public', 'ops-room', 'scripts'];
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(tsx?|mjs|js|json|md|html|txt|gs|sh|xml|svg)$/.test(ent.name)) files.push(full);
    }
  };
  for (const r of roots) walk(path.join(process.cwd(), r));

  it('is inspecting the public tree', () => {
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((f) => f.endsWith(path.join('content', 'site.ts')))).toBe(true);
  });

  it('the pattern can fail: it matches the names', () => {
    expect(`${ACT} played`).toMatch(retired);
    expect(`/artists/${ACT_SLUG}.webp`).toMatch(retired);
    expect(`${PLATFORM}.fund`).toMatch(retired);
    expect('Acadia National Park').not.toMatch(retired);
  });

  it('no source, public file or script carries either name', () => {
    const hits = files
      .filter((f) => retired.test(readFileSync(f, 'utf8')) || retired.test(path.basename(f)))
      .map((f) => path.relative(process.cwd(), f));
    expect(hits).toEqual([]);
  });

  it('no image file is named for either', () => {
    const imgs: string[] = [];
    const w = (dir: string) => {
      for (const ent of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) w(full);
        else imgs.push(ent.name);
      }
    };
    w(path.join(process.cwd(), 'public'));
    expect(imgs.filter((n) => retired.test(n))).toEqual([]);
  });

  it('a database row for a retired act is recognised however it is spelled', () => {
    expect(RETIRED_ACT_SLUGS).toEqual([ACT_SLUG]);
    for (const name of [ACT, ACT.toUpperCase(), ` ${ACT} `, ACT.replace(' ', '  '), `${ACT}!`]) {
      expect(isRetiredAct(name), JSON.stringify(name)).toBe(true);
    }
    expect(isRetiredAct('Acadia')).toBe(false);
  });
});

describe('feedback form link', () => {
  it('is set to the real Google Form, and the helper hands it back', () => {
    expect(FEEDBACK_FORM_URL).not.toBe('UNSET');
    expect(feedbackFormUrl()).toBe(FEEDBACK_FORM_URL);
  });

  it('refuses anything that is not a Google Forms link', () => {
    for (const wrong of ['https://zaostock.com/suggest', 'docs.google.com/forms/d/x', 'https://docs.google.com/document/d/x', 'http://forms.gle/x', '']) {
      expect(feedbackFormUrl(wrong)).toBeNull();
    }
  });

  it('hands back a real form link, long or short', () => {
    for (const real of ['https://docs.google.com/forms/d/e/abc/viewform', 'https://forms.gle/abc123']) {
      expect(feedbackFormUrl(real)).toBe(real);
    }
  });

  it('builds a well-formed embed link, and none for a short link or no form', () => {
    expect(feedbackEmbedUrl('https://docs.google.com/forms/d/e/abc/viewform')).toBe('https://docs.google.com/forms/d/e/abc/viewform?embedded=true');
    expect(feedbackEmbedUrl('https://docs.google.com/forms/d/e/abc/viewform?usp=sf_link')).toBe('https://docs.google.com/forms/d/e/abc/viewform?usp=sf_link&embedded=true');
    expect(feedbackEmbedUrl('https://docs.google.com/forms/d/e/abc/viewform?embedded=true')).toBe('https://docs.google.com/forms/d/e/abc/viewform?embedded=true');
    expect(feedbackEmbedUrl('https://forms.gle/abc123')).toBeNull();
    expect(feedbackEmbedUrl('UNSET')).toBeNull();
  });
});
