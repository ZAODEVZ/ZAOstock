import type { Performer2027 } from './performers-2027';

// General performer pages, /performer/<slug>: an act's music in one place, with
// no festival edition attached. For acts who have not committed to the next
// ZAOstock (Zaal, 23 Dec 2026, on Tom Fellenz: "general for now before he
// comits"). An act is here or in PERFORMERS_2027, never both.
export const GENERAL_PERFORMERS: readonly Performer2027[] = [
  {
    // Asked by Zaal, 23 Dec 2026. Sources: Tom's own YouTube channel and Linktree
    // (fellenz.net), and the bio and press photo already on /artist/tom-fellenz.
    slug: 'tom-fellenz',
    name: 'Tom Fellenz',
    // Tom's own wording for the genre line, 19 Dec 2026 (#522).
    tagline: 'Acoustic Rock Guitarist',
    inTheirWords: [
      {
        text:
          'Closing out the night was a very fun experience, and I want to give serious flowers to The ZAO team for putting on this great event!',
        source: 'Tom Fellenz on YouTube, about ZAOstock 2026',
        url: 'https://www.youtube.com/watch?v=A2rQH3MoJd4',
      },
    ],
    bio: 'A dynamic acoustic guitar instrumentalist, Tom has broad performance experience across event stages, clubs, cafes, house concerts and online/virtual platforms. His sets showcase a blend of influences, with his original music styled by 70s and 80s progressive rock, smooth jazz, and acoustic folk. His playing style has a cinematic quality, having listeners say his music takes them on immersive journeys, from introspective motivation to making your mark in the world; all from one guitar.',
    photos: [
      {
        src: '/artists/tom-fellenz.webp',
        width: 560,
        height: 550,
        alt: 'Tom Fellenz in glasses and a plaid shirt, looking down and playing an acoustic guitar under red stage light',
        source: 'Tom Fellenz press kit',
      },
    ],
    // The full ZAOstock 2026 set, on Tom's own channel.
    featured: { provider: 'youtube', videoId: 'A2rQH3MoJd4', title: 'TOM FELLENZ - Live - ZAOstock 2026 - Full Set' },
    releases: [
      {
        title: 'Sonic Seascape',
        url: 'https://www.youtube.com/watch?v=RCJzaZtxRFI',
        embed: { provider: 'youtube', videoId: 'RCJzaZtxRFI', title: 'Sonic Seascape' },
      },
      {
        title: 'FLLNZ - RizzleFest 2024 Live!',
        url: 'https://www.youtube.com/watch?v=MOeYsSqtyzg',
        embed: { provider: 'youtube', videoId: 'MOeYsSqtyzg', title: 'FLLNZ - RizzleFest 2024 Live!' },
      },
    ],
    links: [
      { platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@tfellenz' },
      { platform: 'audius', label: 'Audius', url: 'https://audius.co/fellenzmusic' },
      { platform: 'x', label: 'X', url: 'https://x.com/fellenzmusic' },
      { platform: 'website', label: 'fellenz.net', url: 'https://fellenz.net' },
    ],
    missing: [
      'If Tom commits to the next festival: move this entry to PERFORMERS_2027 and redirect this page there',
      'Tom\'s OK on the bio, written for 2026 (it still says acoustic folk; Tom moved from Progressive Folk to Acoustic Rock)',
      'Where to stream the Setting the Stage EP, to feature it first',
      'A larger press photo (this one is 560 by 550), with photographer credit',
      'Whether the FLLNZ electronic videos belong on this page or under one of the new artist names',
    ],
  },
];

export function getGeneralPerformer(slug: string): Performer2027 | undefined {
  return GENERAL_PERFORMERS.find((p) => p.slug === slug);
}
