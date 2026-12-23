// ZAOSTOCK 2027 PERFORMERS, one entry per act, read by /2027/artists and
// /2027/artist/[slug]. Asked by Zaal on 2026-12-17 (iman-desk #284), starting
// with Anuran.
//
// Why a file and not the `artists` table: that table, getRosterArtists() and
// /artist/[slug] are the 2026 bill (set_order, claim tokens, the Oct 3 record
// line). A 2027 act is not on that bill, and none of the 2026 rules (the
// eight-act scope, "played on Oct 3") are true for it. Keeping 2027 in its own
// typed list means a new act is one object here, with no migration.
//
// FACTS ONLY, each from a public page the act runs itself (sources below).
// Nothing is invented: no bio past the act's own words, no date, stage, set
// time or commitment. NEXT_EDITION (festival.ts) is still "Fall 2027, place to
// be announced", so a performer page never prints a date of its own.
// Anything we still need from the act goes in `missing`, which the PR and the
// desk list for the artist; it is never rendered.

export type PerformerPlatform =
  | 'spotify'
  | 'apple-music'
  | 'youtube'
  | 'soundcloud'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'linktree'
  | 'x'
  | 'audius'
  | 'website'
  | 'merch';

export interface PerformerLink {
  platform: PerformerPlatform;
  label: string;
  url: string;
}

export interface PerformerPhoto {
  /** A committed file under /public. Never a hotlink: hosts change and break. */
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Where the act published it. */
  source: string;
}

/** A player the page embeds. Only hosts on next.config.ts frame-src. */
export type PerformerEmbed =
  | { provider: 'youtube'; videoId: string; title: string }
  | { provider: 'spotify'; kind: 'track' | 'artist' | 'album'; id: string; title: string };

export interface PerformerRelease {
  /** Exactly as the platform titles it. */
  title: string;
  url: string;
  embed?: PerformerEmbed;
}

export interface PerformerQuote {
  text: string;
  /** Where the act wrote it, e.g. "Anuran on SoundCloud". */
  source: string;
  url: string;
}

export interface Performer2027 {
  slug: string;
  name: string;
  /** One line under the name, in the act's own words where possible. */
  tagline?: string;
  /** The act's own words about themselves, quoted and credited. */
  inTheirWords: PerformerQuote[];
  /** A ZAO-written bio, only once the act has approved one. Null until then. */
  bio: string | null;
  photos: PerformerPhoto[];
  releases: PerformerRelease[];
  /** The act's main player, shown above the releases. */
  featured?: PerformerEmbed;
  links: PerformerLink[];
  /** What we still need from the act. Never rendered. */
  missing: string[];
}

export const PERFORMERS_2027: readonly Performer2027[] = [
  {
    slug: 'anuran',
    name: 'Anuran',
    tagline: '"Seasons" out now. Stream it on all platforms.',
    inTheirWords: [
      {
        text:
          'I am an independent artist from the state of Maine. I started writing music because it helps me understand life better and cope with emotions. Trust the process keep pushing forward',
        // From SoundCloud, first line changed at Anuran's own request (via Zaal, 23 Dec 2026).
        source: 'Anuran',
        url: 'https://soundcloud.com/frogtlybb-x',
      },
      {
        text: '"Seasons" out now. Stream it on all platforms. Philippians 4:13',
        source: 'Anuran on Linktree',
        url: 'https://linktr.ee/Its_Anuran',
      },
    ],
    bio: null,
    photos: [
      {
        src: '/performers/2027/anuran/portrait.webp',
        width: 532,
        height: 640,
        alt: 'Anuran in a pink jacket and green bucket hat, standing among tall trees in a green forest',
        source: 'Anuran on Spotify',
      },
      {
        src: '/performers/2027/anuran/stage.webp',
        width: 1280,
        height: 853,
        alt: 'Anuran in a frog bucket hat covered in pins, rapping into a microphone on a stage lit in blue and purple',
        source: 'Feral Aspects',
      },
      {
        src: '/performers/2027/anuran/zaostock-2026.webp',
        width: 1280,
        height: 960,
        alt: 'Anuran kneeling in front in a frog bucket hat, with a group of ten people in front of ZAOstock 2026 posters on a brick wall',
        source: 'ZAOstock 2026',
      },
      {
        src: '/performers/2027/anuran/glacier.webp',
        width: 1200,
        height: 1200,
        alt: 'Anuran seen from behind, arms open, sitting on a rock above a glacier at sunrise',
        source: 'Anuran on Linktree',
      },
    ],
    featured: { provider: 'spotify', kind: 'artist', id: '0rSxa5e7HARF64NmQgcczF', title: 'Anuran on Spotify' },
    releases: [
      {
        title: 'Anuran- Seasons (Official Music Video)',
        url: 'https://www.youtube.com/watch?v=7fdn19qdUf0',
        embed: { provider: 'youtube', videoId: '7fdn19qdUf0', title: 'Anuran- Seasons (Official Music Video)' },
      },
      {
        // YouTube has a long dash after the name; site copy uses none.
        title: 'ANURAN "Tightrope" Official Music Video',
        url: 'https://www.youtube.com/watch?v=RQdJPDUhBsg',
        embed: { provider: 'youtube', videoId: 'RQdJPDUhBsg', title: 'ANURAN "Tightrope" Official Music Video' },
      },
      {
        title: 'WHERE I CAME FROM.',
        url: 'https://open.spotify.com/track/1faD5Gd7PwQN0pXkuxyeeN',
        embed: { provider: 'spotify', kind: 'track', id: '1faD5Gd7PwQN0pXkuxyeeN', title: 'WHERE I CAME FROM. on Spotify' },
      },
    ],
    links: [
      { platform: 'spotify', label: 'Spotify', url: 'https://open.spotify.com/artist/0rSxa5e7HARF64NmQgcczF' },
      { platform: 'apple-music', label: 'Apple Music', url: 'https://music.apple.com/us/artist/anuran/1761341335' },
      { platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@ItsAnuran' },
      { platform: 'soundcloud', label: 'SoundCloud', url: 'https://soundcloud.com/frogtlybb-x' },
      { platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/The_Real_Anuran' },
      { platform: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@the_real_anuran' },
      { platform: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/share/1LeToWUPXD/' },
      { platform: 'merch', label: 'Merch', url: 'https://www.bonfire.com/store/anuran/' },
      { platform: 'linktree', label: 'Linktree', url: 'https://linktr.ee/Its_Anuran' },
    ],
    missing: [
      'Anuran\'s OK to be listed as a ZAOstock 2027 performer before this page is published',
      'Approved press photos in high resolution, with photographer credit (two are from Spotify and Linktree, two came from Zaal; the stage shot carries the Feral Aspects mark)',
      'An approved bio, longer than the SoundCloud line, for the `bio` field',
      'Genre and hometown as Anuran wants them printed (SoundCloud says the state of Maine)',
      'Which release to feature first, and any new release due before the festival',
      'Pronouns for any copy written about Anuran',
      'Set date, stage and set length, once the 2027 day and place are set',
    ],
  },
];

export function getPerformer2027(slug: string): Performer2027 | undefined {
  return PERFORMERS_2027.find((p) => p.slug === slug);
}

/** The iframe src for an embed. youtube-nocookie and open.spotify.com/embed are on frame-src. */
export function embedSrc(embed: PerformerEmbed): string {
  if (embed.provider === 'youtube') return `https://www.youtube-nocookie.com/embed/${embed.videoId}`;
  return `https://open.spotify.com/embed/${embed.kind}/${embed.id}`;
}

/** Height that fits the player without a scrollbar. Spotify's own oEmbed sizes. */
export function embedHeight(embed: PerformerEmbed): number | null {
  if (embed.provider === 'youtube') return null; // 16:9 box instead
  return embed.kind === 'track' ? 152 : 352;
}

const SITE_URL = 'https://zaostock.com';

/** schema.org MusicGroup for the profile page. Only what the page shows; no event date. */
export function performerJsonLd(p: Performer2027, path = `/2027/artist/${p.slug}`) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: p.name,
    url: `${SITE_URL}${path}`,
    ...(p.bio ? { description: p.bio } : {}),
    ...(p.photos[0] ? { image: new URL(p.photos[0].src, SITE_URL).toString() } : {}),
    sameAs: p.links.filter((l) => l.platform !== 'merch').map((l) => l.url),
  };
}
