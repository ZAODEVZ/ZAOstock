// THE SEVEN ACTS ON STAGE: half a minute of each, played straight from the public
// whole-day recording on Zaal's YouTube channel. Nothing is cut or copied here, only
// the second each act starts and stops at. The stills in /public/acts are frames of
// that same recording.
//
// Seconds read off the player on 2026-12-28, each act checked by eye on stage.
// If the recording is ever replaced, every one of them must be read again:
// act-clips.test.ts fails when the id changes.
//
// Order follows PLAYED_NAMES.

import { PLAYED_NAMES, displayName } from './site';
import { LINEUP_ARTISTS } from '@/app/artists/lineup-artists';

/** The recording the seconds below belong to. */
export const STAGE_RECORDING = 'WgXIR3ooIno';

export type ActClip = { slug: string; name: string; genre: string; start: number; end: number; still: string; note?: string };

const SECONDS: Readonly<Record<string, readonly [start: number, end: number]>> = {
  'the-crown-vics': [1326, 1356],
  'open-x': [4340, 4370],
  'grass-rug': [7040, 7070],
  'michael-anderson': [10908, 10938],
  dcoop: [13227, 13257],
  lyonsden: [17497, 17527],
  'tom-fellenz': [20929, 20959],
};

/** Tom Fellenz asked for this line wherever the clip is shown (9 October 2026). */
const NOTES: Readonly<Record<string, string>> = {
  'tom-fellenz': 'All music 100% original, written and performed by Tom Fellenz.',
};

export const ACT_CLIPS: readonly ActClip[] = PLAYED_NAMES.map((name) => {
  const entry = LINEUP_ARTISTS.find((a) => a.name === name);
  const seconds = entry && SECONDS[entry.slug];
  if (!entry || !seconds) throw new Error(`No stage seconds for ${name}`);
  const { slug, genre } = entry;
  return { slug, name: displayName(name), genre, start: seconds[0], end: seconds[1], still: `/acts/${slug}.webp`, note: NOTES[slug] };
});
