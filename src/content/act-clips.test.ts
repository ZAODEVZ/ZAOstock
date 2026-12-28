import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { ACT_CLIPS, STAGE_RECORDING } from './act-clips';
import { REPLAY_PARTS } from './replay';
import { PLAYED_NAMES } from './site';

describe('the acts on the home page stage', () => {
  it('has a still, a genre and its own stretch for every act that played', () => {
    expect(ACT_CLIPS).toHaveLength(PLAYED_NAMES.length);
    let after = 0;
    for (const c of ACT_CLIPS) {
      expect(existsSync(path.join(process.cwd(), 'public', c.still)), c.still).toBe(true);
      expect(c.genre, c.slug).not.toBe('');
      expect(c.start, `${c.slug} starts after the act before it`).toBeGreaterThan(after);
      expect(c.end, c.slug).toBeGreaterThan(c.start);
      after = c.end;
    }
  });

  it('reads its seconds from the recording the replay shows', () => {
    expect(REPLAY_PARTS.map((p) => p.id)).toContain(STAGE_RECORDING);
  });

  it('carries the line Tom Fellenz asked for', () => {
    expect(ACT_CLIPS.find((c) => c.slug === 'tom-fellenz')?.note).toContain('100% original');
  });
});
