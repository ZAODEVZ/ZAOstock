import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ARCH = readFileSync(join(ROOT, 'docs/ARCHITECTURE.md'), 'utf8');

/**
 * docs/ARCHITECTURE.md quotes numbers about the codebase: pages, API handlers,
 * .tsx files, how many use the brand tokens, how many hardcoded hexes remain.
 * On 2026-10-02 every one of them was stale (24 public routes where there were
 * 39, 41 handlers where there were 43, 1,067 hexes where there were 420), and
 * the document cannot check itself.
 *
 * Every number here is computed from the tree when the test runs. Nothing is
 * pinned to a constant, because a constant goes stale the day a page is added,
 * which is how the first version of this test would have failed on merge. The
 * test fails only when the document and the tree disagree, and the failure
 * names both sides.
 *
 * Every occurrence of a figure is checked, not the first: "35 non-team pages"
 * and "43 route handlers" each appear more than once.
 */

function walk(dir: string, match: (f: string) => boolean, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.next' || entry === '.git') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, match, acc);
    else if (match(full)) acc.push(full);
  }
  return acc;
}

const posix = (f: string) => f.replace(/\\/g, '/');
const appDir = join(ROOT, 'src/app');
const pages = walk(appDir, (f) => f.endsWith('page.tsx')).map(posix);
const nonTeamPages = pages.filter((f) => !f.includes('/src/app/team/')).length;
const apiHandlers = walk(join(appDir, 'api'), (f) => f.endsWith('route.ts')).length;
const tsxFiles = walk(join(ROOT, 'src'), (f) => f.endsWith('.tsx'));

// The same patterns the document gives for re-taking these counts.
const HEX = /\[#[0-9a-fA-F]{3,8}\]/g;
const TOKEN =
  /(bg|text|border|ring|fill|stroke|from|to|via|shadow|outline|decoration|divide|accent|caret|placeholder)-(paper|ink|red|gold|denim|olive)(-[0-9]+)?\b/;
let hexTotal = 0;
let filesWithHex = 0;
let filesWithTokens = 0;
for (const f of tsxFiles) {
  const source = readFileSync(f, 'utf8');
  const hexes = (source.match(HEX) ?? []).length;
  hexTotal += hexes;
  if (hexes > 0) filesWithHex += 1;
  if (TOKEN.test(source)) filesWithTokens += 1;
}

const allOf = (re: RegExp) => [...ARCH.matchAll(re)];
const num = (s: string) => Number(s.replace(/,/g, ''));

describe('docs/ARCHITECTURE.md quotes live numbers', () => {
  it('agrees with src/app about the non-team page count', () => {
    expect(nonTeamPages).toBeGreaterThan(0);
    const said = allOf(/([\d,]+)\s+non-team pages/g);
    expect(said.length).toBeGreaterThan(0);
    for (const m of said) expect(num(m[1]), m[0]).toBe(nonTeamPages);
  });

  it('agrees with src/app/api about the handler count', () => {
    expect(apiHandlers).toBeGreaterThan(0);
    const said = allOf(/([\d,]+)\s+route handlers/g);
    expect(said.length).toBeGreaterThan(0);
    for (const m of said) expect(num(m[1]), m[0]).toBe(apiHandlers);
  });

  it('agrees with src about how many .tsx files use the tokens', () => {
    const said = allOf(/([\d,]+)\s+of\s+([\d,]+)\s+`\.tsx`\s+files\s+use\s+them/g);
    expect(said.length).toBeGreaterThan(0);
    for (const m of said) {
      expect(num(m[1]), m[0]).toBe(filesWithTokens);
      expect(num(m[2]), m[0]).toBe(tsxFiles.length);
    }
  });

  it('agrees with src about the hardcoded hexes that remain', () => {
    expect(hexTotal).toBeGreaterThan(0);
    const said = allOf(/([\d,]+)\s+of\s+them\s+across\s+([\d,]+)\s+of\s+([\d,]+)\s+`\.tsx`\s+files/g);
    expect(said.length).toBeGreaterThan(0);
    for (const m of said) {
      expect(num(m[1]), m[0]).toBe(hexTotal);
      expect(num(m[2]), m[0]).toBe(filesWithHex);
      expect(num(m[3]), m[0]).toBe(tsxFiles.length);
    }
  });

  it('no longer states the stale figures as current', () => {
    for (const stale of [/\b24 public routes\b/, /\b41 route handlers\b/, /globals\.css`?\s+is\s+nine lines/i, /\bnpm run codes\b/]) {
      expect(ARCH).not.toMatch(stale);
    }
  });

  it('documents no npm script that does not exist', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    // Object.keys: toContain on the scripts map itself is always false.
    const scripts = Object.keys(pkg.scripts ?? {});
    const mentioned = allOf(/npm run ([a-z0-9:_-]+)/g).map((m) => m[1]);
    expect(mentioned.length).toBeGreaterThan(0);
    for (const name of mentioned) {
      expect(scripts, `docs/ARCHITECTURE.md documents "npm run ${name}", which is not in package.json`).toContain(name);
    }
  });
});
