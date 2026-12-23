import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { GENERAL_PERFORMERS, getGeneralPerformer } from './performers-general';
import { PERFORMERS_2027, embedSrc, getPerformer2027, performerJsonLd } from './performers-2027';

// The 2027 performer list (iman-desk #284). Pins the rules Zaal set for it:
// nothing invented, no date of its own, every photo committed, every player
// allowed by the CSP, and every act reachable from the directory and sitemap.

const ROOT = process.cwd();
const frameSrc = readFileSync(path.join(ROOT, 'next.config.ts'), 'utf8').match(/"frame-src ([^"]+)"/)?.[1] ?? '';
const sources = frameSrc.split(/\s+/).filter((s) => s.startsWith('https://'));
/** Same reading as csp-frame-src.test.ts: bare origin = any path; trailing "/" = that path and below. */
function frameAllowed(url: string): boolean {
  const u = new URL(url);
  return sources.some((src) => {
    const s = new URL(src);
    if (s.origin !== u.origin) return false;
    if (s.pathname === '/' && !src.endsWith('/')) return true;
    return s.pathname.endsWith('/') ? u.pathname.startsWith(s.pathname) : u.pathname === s.pathname;
  });
}

const ALL = [...PERFORMERS_2027, ...GENERAL_PERFORMERS];

describe('PERFORMERS_2027', () => {
  it('has Anuran', () => {
    expect(getPerformer2027('anuran')?.name).toBe('Anuran');
  });

  it('has unique, url-safe slugs', () => {
    const slugs = ALL.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('uses only committed photos, never a hotlink', () => {
    for (const p of ALL) {
      for (const ph of p.photos) {
        expect(ph.src.startsWith('/')).toBe(true);
        expect(existsSync(path.join(ROOT, 'public', ph.src)), ph.src).toBe(true);
        expect(ph.alt.length).toBeGreaterThan(10);
        expect(ph.source).toBeTruthy();
      }
    }
  });

  it('frames only hosts the CSP frame-src allows', () => {
    for (const p of ALL) {
      const embeds = [p.featured, ...p.releases.map((r) => r.embed)].filter(Boolean);
      for (const e of embeds) expect(frameAllowed(embedSrc(e!)), embedSrc(e!)).toBe(true);
    }
  });

  it('links only to https pages', () => {
    for (const p of ALL) {
      for (const l of [...p.links, ...p.releases, ...p.inTheirWords]) expect(l.url).toMatch(/^https:\/\//);
    }
  });

  it('prints no date, month or set time of its own (NEXT_EDITION owns the date)', () => {
    const shown = ALL.flatMap((p) => [p.tagline ?? '', p.bio ?? '', ...p.inTheirWords.map((q) => q.text)]);
    for (const text of shown) {
      expect(text).not.toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/);
      expect(text).not.toMatch(/\b\d{1,2}(:\d{2})?\s?(am|pm)\b/i);
    }
  });

  it('keeps a list of what is still needed from each act', () => {
    for (const p of ALL) expect(p.missing.length).toBeGreaterThan(0);
  });

  it('has no em dash in any text the page shows', () => {
    const shown = ALL.flatMap((p) => [
      p.name,
      p.tagline ?? '',
      p.bio ?? '',
      ...p.inTheirWords.flatMap((q) => [q.text, q.source]),
      ...p.photos.flatMap((ph) => [ph.alt, ph.source]),
      ...p.releases.map((r) => r.title),
      ...p.links.map((l) => l.label),
    ]);
    for (const t of shown) expect(t).not.toContain('\u2014');
  });

  it('builds MusicGroup JSON-LD with sameAs and no event date', () => {
    const ld = performerJsonLd(getPerformer2027('anuran')!);
    expect(ld['@type']).toBe('MusicGroup');
    expect(ld.url).toBe('https://zaostock.com/2027/artist/anuran');
    expect(ld.sameAs).toContain('https://open.spotify.com/artist/0rSxa5e7HARF64NmQgcczF');
    expect(JSON.stringify(ld)).not.toContain('startDate');
  });
});

describe('2027 performers are reachable', () => {
  it('the 2026 directory links to the 2027 one', () => {
    const src = readFileSync(path.join(ROOT, 'src/app/artists/page.tsx'), 'utf8');
    expect(src).toContain('href="/2027/artists"');
  });

  it('the profile and directory routes exist', () => {
    expect(existsSync(path.join(ROOT, 'src/app/2027/artist/[slug]/page.tsx'))).toBe(true);
    expect(existsSync(path.join(ROOT, 'src/app/2027/artists/page.tsx'))).toBe(true);
  });
});

describe('GENERAL_PERFORMERS', () => {
  it('has Tom Fellenz, with the genre line Tom asked for', () => {
    expect(getGeneralPerformer('tom-fellenz')?.name).toBe('Tom Fellenz');
    expect(getGeneralPerformer('tom-fellenz')?.tagline).toBe('Acoustic Rock Guitarist');
  });

  it('keeps acts who have not committed off the 2027 bill', () => {
    for (const p of GENERAL_PERFORMERS) expect(getPerformer2027(p.slug)).toBeUndefined();
  });

  it('never says 2027 or the next edition on a general page', () => {
    const shown = GENERAL_PERFORMERS.map(({ missing: _missing, ...rest }) => JSON.stringify(rest)).join(' ');
    expect(shown).not.toMatch(/2027/);
    const page = readFileSync(path.join(ROOT, 'src/app/performer/[slug]/page.tsx'), 'utf8');
    expect(page).not.toMatch(/NEXT_EDITION/);
  });
});
