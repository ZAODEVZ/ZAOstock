import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The script's job is to fail when docs/BRAND-MIGRATION.md and the tree
// disagree. It used to print "STALE" and exit 0, so nothing could act on it.

const SCRIPT = path.join(process.cwd(), 'scripts', 'brand-migration-counts.mjs');
const DOC = path.join(process.cwd(), 'docs', 'BRAND-MIGRATION.md');
let dir: string;
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

function run(doc?: string) {
  const env = { ...process.env, ...(doc ? { BRAND_MIGRATION_DOC: doc } : {}) };
  return spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8', env });
}

describe('brand-migration-counts', () => {
  // Built from the script's own measurement, not from the real document: a
  // test that required the real table to match would go red on every new
  // .tsx file, which is a doc chore and not a broken build.
  function agreeingCopy(): string {
    const text = readFileSync(DOC, 'utf8');
    const lines = text.split('\n');
    for (const out of run().stdout.split('\n')) {
      const m = out.match(/^\s{2}(.+?)\s{2,}doc:\s+.+?\s+now:\s+(.+?)(\s+<- STALE)?$/);
      if (!m) continue;
      const i = lines.findIndex((l) => l.startsWith('|') && l.replace(/[`*]/g, '').includes(m[1]));
      if (i < 0) continue;
      const cells = lines[i].split('|');
      cells[cells.length - 2] = ` ${m[2]} `;
      lines[i] = cells.join('|');
    }
    dir = mkdtempSync(path.join(tmpdir(), 'brand-counts-'));
    const file = path.join(dir, 'BRAND-MIGRATION.md');
    writeFileSync(file, lines.join('\n'));
    return file;
  }

  it('exits 0 when the document agrees with the tree', () => {
    const r = run(agreeingCopy());
    expect(r.stdout).toContain('agrees with the tree on every row');
    expect(r.status).toBe(0);
  });

  it('exits 1 and names the row when one figure in the table is wrong', () => {
    const stale = agreeingCopy();
    const text = readFileSync(stale, 'utf8');
    const row = text.split('\n').find((l) => l.startsWith('| Hardcoded brand hexes'));
    expect(row).toBeDefined();
    writeFileSync(stale, text.replace(row!, '| Hardcoded brand hexes | 1,067 | **1** |'));
    const r = run(stale);
    expect(r.stdout).toMatch(/Hardcoded brand hexes.*STALE/);
    expect(r.status).toBe(1);
  });
});
