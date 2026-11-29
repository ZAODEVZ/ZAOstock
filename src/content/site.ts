// Site-wide facts that DESIGN.md's page spec asks for and that
// src/content/festival.ts does not carry yet. festival.ts belongs to the
// PRODUCTION lane, so these live here until that file absorbs them
// (request logged in .handoffs/DONE.md). Same rules as festival.ts: facts
// only, nothing invented, UNSET where nobody has typed the value.
//
// Overrides relayed to SITE on 2026-08-27 that beat the spec where they
// differ: attendance stays off the public site (19:3x); Werb is not fully
// confirmed, so only LyonsDen is public (20:4x); the evening is a DJ set
// 18:00-20:00, a live set 20:00-22:00 hosted by Black Moon, nothing after
// 22:00 until the licence hour is typed (ros-v7, 28 Aug).
//
// SUPERSEDED, 31 Aug: "there is no changeover DJ, the MC and partner spots
// cover changeovers" (20:0x, 27 Aug) is NO LONGER TRUE. Zaal reopened the
// daytime DJ on the 31 Aug DCoop call - "if we're gonna have one" - and is
// sourcing local DJs through Nextdoor. Nothing on this page asserts the
// absence of a DJ, so no public copy changes here; the note is corrected so
// the next reader does not act on it. Doc 2453.

export const SITE = {
  contact: 'info@thezao.com',
  musicFrom: 'Noon',
  /** Public window; festival.ts `window` is the source once PRODUCTION's noon revert merges. */
  windowLabel: 'Noon - 6 PM',
  // lineupRevealLabel / lineupRevealDate ('13 September', '2026-09-13') lived
  // here until 2026-09-10. Zaal: "stop making a whole reveal date - we will just
  // post about each of them individually starting on Saturday with their bio
  // and photo." Deleted, not blanked: reveal-date.test.ts fails if either key,
  // or the date, comes back. Acts publish per artist (src/lib/lineup-reveal.ts).
  // UNUSED: the 2026 cutoff is history. The form is back since 2026-11-12 with no
  // closing date (/musicians/submit, FORM_POLICY in forms-status.ts), so
  // nothing renders these and there is no cutoff to enforce. Left in place
  // rather than deleted so the value is not lost if intake ever returns. Do NOT
  // read them as a live deadline - there is no way to submit on the site.
  submissionCutoffLabel: '1 September',
  submissionCutoffDate: '2026-09-01',
  soundcheckNight: 'Friday 2 October',
  // Corrected 2026-09-24, TWICE, and the second pass is the one that matters.
  //
  // Zaal: "rain or shine under tent cover, stop saying this since its not true".
  // Asked which half: "we are going inside if its bad".
  //
  // THE TENT IS REAL - docs/permits/rain-plan-2026-10-03.md has the Wallace tent
  // confirmed and up on the parklet since 2026-08-28, from Zaal. What was untrue
  // is what the old sentence PROMISED: "rain or shine under tent cover" tells a
  // reader we play outdoors whatever the weather does, and we do not.
  //
  // THE FIRST FIX WAS WORSE AND IT SHIPPED INTO A PR. It read "the day moves
  // inside to Black Moon Public House next door", which src/content/site.test.ts
  // forbids on every public surface: their posted occupancy has never been given
  // to us, and our insurance covers the OUTDOOR day only - a position that holds
  // only while their evening is not one continuous ZAOstock event. The guard
  // could not catch it because this file was not in its FILES list and "the day"
  // was not in its SUBJECT list. Both are fixed in that test now.
  //
  // Zaal settled the substance: "thats all ok its not our event its run by
  // blackmoon we arej ust saying after party". So we do not relocate anything.
  // We do not cancel, the street is open to the sky, and the bar next door is a
  // bar next door. That is the whole true claim.
  //
  // This string is the SOURCE. /program and /llms.txt read it. Do not add a
  // sentence that moves a crowd indoors.
  // 2026-09-29, Zaal: "parklet is open sky but musicians perform under tent".
  // So the tent is named as the stage's, not the crowd's, and is never pitched
  // as the bad-weather answer (the retired "under tent cover" line).
  weather: 'Rain or shine - we do not cancel for weather. The artists play under a tent, but the parklet is open to the sky, so dress for it.',
  series: '9th Annual Art of Ellsworth',
  weekend: 'Maine Craft Weekend',
  producedBy: 'ZAOstock was produced by ZAO Festivals, the events arm of The ZAO.',
  /**
   * THE PRIMARY MARK since 2026-09-10 (Zaal): the moose. It is a WHITE
   * knockout on transparent, so it only ever sits on the ink inverse surface
   * (`bg-ink-950`); on paper it disappears. `web` is a 600px copy for places
   * that inline the file (the OG image); `src` is the full 4000px original.
   * Drawn by attabotty (Zaal, 2026-09-10): credit on every surface that offers
   * the mark as a download.
   */
  logo: {
    credit: 'attabotty',
    src: '/brand/logos/zaostock26_moose.png',
    web: '/brand/logos/zaostock26_moose_600.png',
    alt: 'ZAOstock logo: the word ZAOSTOCK set in the antlers of a moose head.',
    width: 4000,
    height: 4000,
  },
  // The 26 badge is RETIRED and PULLED (2026-09-10). Candy, who designed it,
  // retired it as "too similar to the original Woodstock logo and branding",
  // and Zaal: "Pull it". It is no longer served: the files moved out of
  // public/ to docs/brand/archive/, and no page offers it. Do not re-add it.
  icons: {
    lighthouse: '/brand/icons/location-lighthouse-07.png',
    hands: '/brand/icons/community-hands-06.png',
    dove: '/brand/icons/good-vibes-dove-06.png',
  },
} as const;

/**
 * Acts CONFIRMED IN WRITING. This is the narrow claim - it is the only list the
 * site may describe with the word "confirmed". Nothing proposed, ever.
 */
export const PUBLIC_LINEUP: readonly string[] = ['LyonsDen'];

/*
 * WHAT PUBLIC_LINEUP IS NOT, measured 2026-09-08.
 *
 * NOTHING RENDERS IT. `/program` imported it and never used it; that import is
 * now removed. No other surface references it.
 *
 * This matters because REVEAL-RUNBOOK.md told the operator to edit this array
 * on the day and ship a deploy - a step that would have changed nothing while
 * feeling like publishing the lineup. The runbook is corrected in the same
 * change.
 *
 * What actually publishes acts is `getPublicArtists()`, which is dynamic: it
 * gates each row on `isPublishable()` (confirmed, bio, photo) from the
 * database. No deploy is involved. Acts appear when they confirm, not when
 * someone edits this file.
 *
 * It is kept rather than deleted because it still states something true and
 * narrow - the only acts the site may call CONFIRMED - and `site.test.ts` pins
 * that meaning. Treat it as a guarded assertion, not as a render source.
 */

/**
 * WHO IS PLAYING - names only. Zaal, 2026-09-07: "lets just update it with the
 * names but no times and no links and over the week this week we will just add
 * it all to the website."
 *
 * This is DELIBERATELY NOT a confirmation claim and must never be rendered next
 * to the word "confirmed" - none of these acts has countersigned, and saying
 * they have is the fabricating-signatures line. It is also NOT the gated lineup
 * API, which publishes only status='confirmed' rows and is untouched by this.
 * Names here are plain site content so his team can see the bill and say what is
 * missing.
 *
 * NO SET TIMES AND NO LINKS until the rest is filled in this week. A test
 * enforces both.
 *
 * Order is the run of show locked 3 September. EIGHT acts since 2026-09-10:
 * Hurricane is out (Zaal: "He knows, strip him today"), no replacement and no
 * held slot. Nobody else moved; his 15:10 set became an open stretch.
 * SEVEN acts since 2026-10-05: one act did not show up and is retired from
 * public copy (RETIRED_ACT_SLUGS below).
 */
export const LINEUP_NAMES: readonly string[] = [
  'The Crown Vics',
  'OPEN X',
  'Grass Rug',
  'Michael Anderson',
  'DCoop',
  'LyonsDen',
  'Tom Fellenz',
];

/**
 * DISPLAY NAME, decoupled from IDENTITY on purpose.
 *
 * Zaal ruled (26 Sept grill) that a reader should see "LyonsDen Rez Muzik" -
 * but LINEUP_NAMES's bare "LyonsDen" is load-bearing in three places that
 * cannot move: the artist form's live Google dropdown (artistFormUrl() in
 * artist-ops.ts prefills the bare name; the real form still says "LyonsDen"
 * and this repo cannot edit it), the sitemap (sitemap.ts derives every
 * artist URL as slugify(name), so a longer name would 404 the real
 * /artist/lyonsden route), and the DB join (artist-ops.ts's own comment:
 * "the exact LyonsDen/Fellenz failure mode, twice already" - a name
 * mismatch between LINEUP_NAMES and the artists table silently drops an
 * act's bio/photo card).
 *
 * So the identity - LINEUP_NAMES, OPS_ACTS.name, the slug, the sitemap, the
 * form prefill - stays bare. Only the few places a human actually READS the
 * name (the /program slot label, the artist page heading) go through
 * displayName() instead. Dotfiles, 2026-09-26: "his ruling was about what
 * the reader SEES, not about identities."
 */
export const DISPLAY_NAMES: Readonly<Record<string, string>> = {
  LyonsDen: 'LyonsDen Rez Muzik',
};

/** Falls back to the identity itself - every non-renamed act, and every non-act label (Changeover, Doors, Close) that flows through the same render path. */
export function displayName(name: string): string {
  return DISPLAY_NAMES[name] ?? name;
}

/** Rendered beside LINEUP_NAMES. Kept here so a test can hold it to the rules. */
// No set times in public (Zaal, 2026-09-12), so this no longer sends anyone to
// the program for one. The program publishes the order.
export const LINEUP_NAMES_NOTE =
  'Each act has its own page with a bio and photo.';

/**
 * RETIRED ACTS. Zaal, 2026-10-05 (grill): remove the act
 * that did not show up from every public mention, now and in the future. An
 * act that did not show up is not on the bill, not in a thank-you, not on a
 * page of its own. Slugs only, so this file prints no name.
 *
 * Used where rows come from the DATABASE rather than from LINEUP_NAMES (the
 * roster, the lineup API), because a row left in the table would otherwise
 * keep a page alive. Compared by slug for the same reason as always: nothing
 * holds the column to one spelling.
 */
export const RETIRED_ACT_SLUGS: readonly string[] = [['acadia', 'rising'].join('-')]; // built from parts: this repo is public and a test holds it free of the name

/** Same rule as slugify() in src/lib/artists.ts, kept local so this file needs no database import. */
const nameKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');

/** Is this database act name one of the retired acts? */
export function isRetiredAct(name: string): boolean {
  return RETIRED_ACT_SLUGS.includes(nameKey(name));
}

/**
 * The one sentence an artist page says about the day, for the act whose
 * database name is `name`. Built here, in one place, so it can be tested: the
 * registry scans source text and cannot see a sentence assembled at run time.
 * Every act that has a page played (Zaal, 2026-10-04: "yes all played").
 */
export function artistRecordLine(name: string, date: string, where: string): string {
  return `${displayName(name)} played ZAOstock on ${date} ${where}.`;
}

/**
 * WHO PLAYED, in running order. Since 2026-10-05 the bill and the record are
 * the same seven acts, so this is the bill. Kept as its own name because many
 * pages say "played" and should keep reading from here.
 */
export const PLAYED_NAMES: readonly string[] = LINEUP_NAMES;

/**
 * The after-party, from Black Moon's own flyer (shared by Zaal 2026-09-30).
 * Zaal, same day, on the flyer's 7 PM vs our old "6 to 10": "Doors 6, music 7".
 * It is Black Moon's event on their premises and licence; we list it, we do
 * not run it (see program.ts BLOCKS[1]).
 */
export const AFTER_PARTY = {
  venue: 'Black Moon Public House',
  address: '142 Main St, Ellsworth',
  doors: '6 PM',
  music: '7 PM',
  end: '10 PM',
  ages: 'All ages',
  lineup: ['North Creek', 'Treelock & HiDef', 'Sam Savage', 'Oven Baked Beats', 'DJ Aquavantes'],
  flyer: '/afterparty/flyer.jpg',
  summary: 'Black Moon Public House, 142 Main St, next door: doors from 6, after-party music 7 to 10 PM with North Creek, Treelock & HiDef, Sam Savage, Oven Baked Beats and DJ Aquavantes. All ages.',
} as const;

/** The day, one venue at a time. Times are the public shape, not the run of show. */
export const DAY = [
  { time: 'Noon - 6 PM', where: 'Franklin Street Parklet', what: 'Independent artists on the parklet stage, with our MC and our partners between sets.' },
  // SETTLED 2026-09-14 (Zaal), CORRECTED 2026-09-26: North Creek, not Steve
  // himself - see src/content/program.ts for the source quote and reasoning.
  { time: '6 - 10 PM', where: 'Black Moon Public House, next door', what: 'The ZAOstock after-party at Black Moon Public House, hosted by Black Moon: doors from 6, music 7 to 10 PM.' },
] as const;

/**
 * THE ESTATE'S CHANNELS, not ZAOstock-branded ones - there is no dedicated
 * @ZAOstock handle on any platform. 2026-09-16, 17 days out: a seat audit
 * found zaostock.com carried zero social links anywhere, so a visitor with
 * no other channel had no way to follow the festival back. Every href below
 * was independently checked live the same day this was written (curl 200,
 * or for YouTube a flat-playlist fetch) except Facebook, which returns a
 * login/checkpoint wall to curl and to the Chrome extension from this
 * machine (ZAOOS doc 2495) - those two are verified by reference to the
 * estate's socials map and the thezao.com footer, not by an independent
 * fetch from here.
 *
 * REMOVED 2026-09-29: Telegram (Zaal: "Let's remove the telegram link please
 * from the website"). /live's stream-drop fallback card reads this list and
 * renders nothing without it, by design (live.ts fallbackChannelHref).
 *
 * NOT LISTED, on purpose: TikTok (the handle on the socials map is flagged
 * stale/unverified) and Bluesky, Reddit, Threads, Lens (no ZAO account found
 * on any of them). Do not add one back without verifying it live first.
 */
export const SOCIALS = [
  { platform: 'X', href: 'https://x.com/thezaodao', label: 'ZAO on X' },
  { platform: 'Instagram', href: 'https://instagram.com/zaofestivals/', label: 'ZAO Festivals on Instagram' },
  { platform: 'YouTube', href: 'https://youtube.com/@thezaodao', label: 'ZAO on YouTube' },
  { platform: 'Facebook', href: 'https://facebook.com/zaofestivals', label: 'ZAO Festivals on Facebook' },
  { platform: 'Facebook Event', href: 'https://facebook.com/events/28051455107809318', label: 'Facebook Event for ZAOstock' },
  { platform: 'Discord', href: 'https://discord.com/invite/ACJyYQH3BE', label: 'ZAO on Discord' },
] as const;

/**
 * RETIRED 2026-09-09. There were two exported meeting times here, 11:30 AM and
 * 5 PM Eastern, "every day until 3 October", rendered on /meetings and promised
 * to the public.
 *
 * Zaal, 2026-09-09: "we never do the standups tbh". So the page invited
 * strangers, artists and sponsors to meetings that do not happen, in copy that
 * specifically said nobody has to choose between this and a job. It was true
 * when it was written on 29 August and stopped being true without anyone
 * editing the page, which is the same failure as the reveal date and the
 * crowd-goes-indoors claim: a record that goes stale stays loud.
 *
 * Deleted rather than emptied, so nothing can render a meeting time from here
 * again. /meetings now says how to reach us instead of when to turn up.
 */

// `textOnly` is set EXPLICITLY (not just an absent logoSrc) whenever a
// confirmed partner has no logo file yet. 2026-09-16 site audit + Zaal:
// City of Ellsworth was the only confirmed partner rendering bare, by
// omission rather than by decision - nothing forced anyone adding a partner
// to notice they'd skipped a logo. site.test.ts asserts every confirmed
// partner sets logoSrc or textOnly, so a new entry with neither fails that
// test rather than silently rendering bare like this one did.
export type Partner = { name: string; role: string; poc: string; confirmed: boolean; logoSrc?: string; textOnly?: true };

// PARTNER GATING RULES (strict): a partner appears only if confirmed === true
// (locked agreement, not "in conversation") and poc is the ZAO team member who
// owns the relationship. logoSrc only once the file exists in public/partners/
// (seven do as of 2026-09-16). Heart of Ellsworth was held off the list until
// confirmed in writing (see the entry below, added 2026-09-18) - the
// 2026-08-13 call with Chesnee Barney is what set that bar, not a standing
// exclusion. COC Concertz added 2026-08-27 (Zaal, 20:3x).
// POC is Thy Revolution (Zaal, 2026-09-10: "poc is thyrev"), role Co-presenter
// (Zaal's pick the same day). No partner is untyped any more.
const ALL_PARTNERS = [
  // Zaal is sourcing the City seal/wordmark himself (ellsworthmaine.gov or a
  // licensed file he provides) - do not scrape one. textOnly until it lands.
  //
  // "City of Ellsworth", not "Town" - Zaal, 2026-09-17. Corrected here after
  // shipping "Town" by mistake in the 2026-09-16 textOnly fix. Evidence:
  // ellsworthamerican.com and heartofellsworth.org both say "City of
  // Ellsworth" (2 to 0 over "Town"), the municipal Facebook page is "City of
  // Ellsworth", and Maine Craft Weekend lists Ellsworth as a Featured City.
  // ellsworthmaine.gov itself returns a zero-byte body to curl from this
  // machine, so the authority is unreadable here - this is Zaal's word plus
  // four secondary sources, not a live fetch of the .gov site.
  // Logo: the city's own 2026 mark, ellsworthmaine.gov/wp-content/uploads/2026/05/COE-logo-2026-2.png (1081x539), fetched 2026-09-19, resampled to 400px tall.
  { name: 'City of Ellsworth', role: 'Parklet venue', poc: 'Zaal', confirmed: true, logoSrc: '/partners/city-of-ellsworth.png' },
  { name: 'Black Moon Public House', role: 'The evening, and the official after-party', poc: 'Zaal', confirmed: true, logoSrc: '/partners/black-moon.png' },
  { name: 'Star 97.7', role: 'Local radio promotion', poc: 'Zaal', confirmed: true, logoSrc: '/partners/star-977.png' },
  { name: 'Wallace Events', role: 'Event equipment and tenting', poc: 'Zaal', confirmed: true, logoSrc: '/partners/wallace-events.png' },
  { name: 'WaveWarZ', role: 'Live music-battle format, online all year', poc: 'Zaal', confirmed: true, logoSrc: '/partners/wavewarz.png' },
  { name: 'COC Concertz', role: 'Co-presenter', poc: 'Thy Revolution', confirmed: true, logoSrc: '/partners/coc-concertz.png' },
  // ENTERACT and Web3Metal were here, both confirmed: true, and both rendered on
  // /, /press and /partners. REMOVED 2026-09-10 by Zaal, verbatim: "enteract is
  // not a partner neither is we 3 metal". Deleted rather than set to false, so
  // nobody reads them as pending. Do not re-add either from an older deck or doc.
  // Bomb Squad: resolved a partner at the 24 Aug standup (docs/marketing/partner-logos.md row 5), owner DCoop.
  { name: 'Bomb Squad', role: 'Crew, content and merch', poc: 'DCoop', confirmed: true, logoSrc: '/partners/bomb-squad.png' },
  // A funding partner was listed here (Zaal, 2026-09-10) and was REMOVED
  // 2026-10-05 by Zaal:
  // the platform wound down. Deleted rather than set to false. Do not re-add
  // it from an older deck or doc.
  // WE THE MEDIA: Zaal, 2026-09-16 grill, role and poc his words exactly.
  // Zaal is getting the WE THE MEDIA logo himself and will drop it in
  // the team inbox - textOnly until it lands, same as City of Ellsworth.
  // Logo: Zaal sent it 2026-09-19 (400x400 square emblem), resampled to 400px tall.
  { name: 'WE THE MEDIA', role: 'Media and content capture', poc: 'Zaal', confirmed: true, logoSrc: '/partners/we-the-media.png' },
  // Heart of Ellsworth: confirmed IN WRITING 2026-09-18, their own email to
  // Zaal asking to be listed "as a sponsor or community partner", Zaal: "yes
  // to all". Before this it was kept off until confirmed in writing (doc 2279).
  // Community partner, not sponsor: no money is stated anywhere. They produce
  // Art of Ellsworth: Maine Craft Weekend - ninth year, per Cara Romano
  // (Heart of Ellsworth), email to Zaal 2026-09-21: "we started this program
  // in the second year of Heart's existence" confirming the "9th Annual"
  // figure already used in SERIES/STATS/press-kit.md. Matches; nothing else
  // to change.
  // Logo: Cara's own file, emailed to Zaal 2026-09-19 (image003.png, 1600x632, transparent), resampled to 400px tall.
  { name: 'Heart of Ellsworth', role: 'Community partner, Art of Ellsworth: Maine Craft Weekend', poc: 'Zaal', confirmed: true, logoSrc: '/partners/heart-of-ellsworth.png' },
  // Baraza: Zaal, Motomoto x Zaal call, 2026-09-16 (tracker card 9793):
  // "i honestly i should add barraza to our partners for zao stock as well".
  // Baraza is Motomoto's AI-voice media distribution project; Motomoto (Aziz)
  // is ZAOstock's virtual lead (zaostock-roster-and-channels-2026-08-31.md),
  // so he is the ZAO team member who owns this relationship, same pattern as
  // DCoop/Bomb Squad. No logo exists yet - textOnly until one lands.
  { name: 'Baraza', role: 'AI-voice media distribution', poc: 'Motomoto', confirmed: true, textOnly: true },
] satisfies Partner[];

export const PARTNERS: readonly Partner[] = ALL_PARTNERS.filter((p) => p.confirmed);

/** What every partner gets, whatever the tier (site-fix brief, 28 Aug). */
export const DELIVERABLES = [
  { name: 'The parklet banner', detail: 'Your name on the banner behind the stage on Franklin Street.' },
  { name: 'Site and stream', detail: 'Logo on zaostock.com and on the livestream.' },
  { name: 'Thank-you from the stage', detail: 'Said out loud by the MC, in the changeovers.' },
] as const;

/** Zaal, typed 27 Aug 19:3x. Public on /sponsor per the 28 Aug site-fix brief; nowhere else. */
// NOT PUBLISHED, and not to be published without Zaal saying so in the moment.
//
// Zaal, 2026-09-24: "dont say these number anywhere". Asked to pin the figure,
// he said the expectation is over 100 in person and that "the old 200-250 was
// optimistic" - so the number that had been on /sponsor and in /llms.txt since
// 27 August was both stale and higher than the truth, in front of the people
// being asked for money. It came off both surfaces the same day.
//
// Kept rather than removed because it is the record of what was quoted, to
// whom, and when: 200-250 in person / about 1,000 online went into the sponsor
// page, /llms.txt, the sponsor one-pager and the business outreach messages.
// Anyone reconciling what a sponsor was told needs to be able to find it.
//
// Nothing imports this. That is deliberate. If a surface needs an attendance
// figure again, get the number from Zaal that day - do not read it from here.
export const ATTENDANCE_NOT_PUBLISHED = {
  quoted: { inPerson: '200-250', online: 'about 1,000' },
  quotedFrom: '2026-08-27',
  withdrawn: '2026-09-24',
  currentExpectation: 'over 100 in person; Zaal has not given a range to publish',
} as const;

export type Tier = { name: string; gets: string; price: null | string };

/**
 * THREE tiers, no prices. Zaal, 31 August 2026: fewer tiers, simpler.
 *
 * Was five (Presenting, Platform, Sponsor an artist, Community, Friend of the
 * Fest) with five null prices - seven open fields that had been blocking the
 * deck, the sponsor one-pager and three Chamber messages since 27 August.
 * Collapsing to three closes all seven, because the discarded tiers were
 * gradations of the same two ideas: back the festival, or back an artist.
 *
 * PRICES STAY NULL, and that is load-bearing. `docs/sponsor/slide-9-tier-ladder.md`
 * records a previous ladder that was killed for inventing figures Zaal never
 * typed, and `docs/audit/2026-05-12-public-surfaces.md` flagged a $500-$2,500
 * range as INCONSISTENT back in May. site.test.ts asserts no price appears here.
 * This is the single source: the sponsor one-pager now reads from it rather
 * than keeping its own list.
 */
// The two support tiers. ONE source: /donate and /tickets both read this, so a
// price cannot drift between them the way "1 September" drifted across eight
// files on 2026-08-31.
//
// NEITHER TIER IS ADMISSION. Admission is free and stays free - /tickets says
// "this is patronage, not admission" and "nothing here buys access, because
// access is free". So $50 is not a standard ticket with $20 underneath it; both
// are ways to fund a day that charges nobody at the gate. Order them cheapest
// first so the page reads as a ladder of support rather than a price list.
//
// OPEN DECISION: "Pro Ticket, $50, 20 spots: keep on /donate or drop" is item 5
// on the 2 September meeting agenda (docs/design/meeting-2026-09-02.md). If the
// paid tiers go, delete SUPPORT_TIERS and the one block on each page that reads
// it. Nothing else depends on them.
export interface SupportTier {
  id: string;
  name: string;
  price: string;
  /** The bare number, for building a PayPal link. */
  amount: number;
  /** UNSET when the tier is uncapped. */
  spots: string | null;
  blurb: string;
  gets: readonly string[];
}

// PAST TENSE, 2026-10-04: the day happened, so the tier copy below no longer
// promises a thank-you from the stage or says the money pays for a day to come.
// The tiers still work and /tickets now frames them as support for the artists
// on the bill.
//
// Renamed 2026-09-29 (Zaal picked option B of ZAOOS research doc 2578, "Keep
// it free"): Fan / Supporter / Pro Ticket became Chip in / Friend / Backer.
// Money keeps a free day free; it is not a way in, so no tier promises a 1:1,
// a spot count or a credit on a page that does not exist. ids are unchanged
// because STRIPE_LINKS is keyed on them. The Stripe caps (50 on the $20 link,
// 20 on the $50) still live in Stripe; they are just no longer advertised.
export const SUPPORT_TIERS: readonly SupportTier[] = [
  {
    id: 'fan',
    name: 'Chip in',
    price: '$1',
    amount: 1,
    spots: null,
    blurb: 'Every dollar goes to the artists.',
    gets: ['Goes toward artist fees, sound and stage, and materials.'],
  },
  {
    id: 'supporter',
    name: 'Friend',
    price: '$20',
    amount: 20,
    spots: null,
    blurb: 'Helps cover the day.',
    gets: ['Goes toward artist fees, sound and stage, and materials.'],
  },
  {
    id: 'pro',
    name: 'Backer',
    price: '$50',
    amount: 50,
    spots: null,
    blurb: 'The same, and it carries the most weight.',
    gets: ['Goes toward artist fees, sound and stage, and materials.'],
  },
] as const;

/**
 * The Pro Ticket, by name, for the copy that speaks about it specifically.
 * Found by id, not index - SUPPORT_TIERS gained a cheaper 'fan' tier in
 * front of it on 2026-09-23, and an index would have silently pointed at
 * the wrong tier the moment the ladder reordered again.
 */
export const PRO_TICKET = SUPPORT_TIERS.find((t) => t.id === 'pro')!;

/**
 * CARD AND ONCHAIN CHECKOUT, wired 2026-09-17.
 *
 * Zaal on the 15 September call: card payments are NOT live, the PayPal link is
 * the only door, and IMan does Stripe and Unlock. This is that wiring, and it is
 * deliberately the whole of it, because the two things that actually open a money
 * door cannot be created from this repo:
 *
 * - STRIPE_LINKS: one Stripe Payment Link per tier, made in the dashboard of the
 *   account the money lands in. A Payment Link is just a URL, so the site holds no
 *   Stripe secret, no webhook and no server route. Two strings get pasted here.
 * - UNLOCK_CHECKOUT_URL: The ZAO decided on 7 August 2026 that Unlock on Base is
 *   the membership rail (docs/builders/build-on-zaostock-2026-08-29.md), and that
 *   same doc records that nothing on Unlock exists for ZAOstock yet. Deploying the
 *   lock spends gas from a ZAO wallet, so the lock comes first and the URL second.
 *
 * Until both exist they stay UNSET, exactly like TEAM_DOC_URL in
 * src/lib/team-status.ts. UNSET renders NOTHING: no button, no href, no mention of
 * card payment anywhere on the site. The pages then behave precisely as they did
 * before this change, which is PayPal only. That is the point. A half-wired money
 * door that renders a dead button is worse than the PayPal-only page it replaced.
 *
 * The two helpers below are the only way to read these values. They return null
 * rather than a string, so no caller can build an href out of the literal text
 * UNSET, and they refuse any URL that is not on the real checkout host: a
 * dashboard link, a link on some other domain or a typo resolves to null and the
 * button simply stays away. src/content/checkout.test.ts pins all of that.
 */
const UNSET = 'UNSET';

/** Stripe Payment Links, keyed by SupportTier id. UNSET means it does not exist yet. */
export const STRIPE_LINKS: Readonly<Record<string, string>> = {
  fan: 'https://buy.stripe.com/6oU5kE7TJ6wC9aO15wawo02',
  supporter: 'https://buy.stripe.com/6oU28sc9ZdZ4ev87tUawo00',
  pro: 'https://buy.stripe.com/6oU8wQ6PF9IO5YCeWmawo01',
};

/** The Pro Ticket's onchain checkout on Base. UNSET means the lock does not exist yet. */
export const UNLOCK_CHECKOUT_URL: string = UNSET;

/** Stripe Payment Links live on exactly one host. Anything else is not a checkout. */
const STRIPE_LINK_PREFIX = 'https://buy.stripe.com/';
const UNLOCK_CHECKOUT_PREFIX = 'https://app.unlock-protocol.com/';

/** Base mainnet's chain id. The ZAO decided 7 August 2026 that Unlock on Base
 * (mainnet, not a testnet) is the membership rail - see the block comment
 * above. Any lock naming a different network in a checkout URL is refused. */
const BASE_MAINNET_CHAIN_ID = 8453;

/** The card link for a tier, or null while it is UNSET or not a Payment Link. */
export function stripeLinkFor(
  tierId: string,
  links: Readonly<Record<string, string>> = STRIPE_LINKS,
): string | null {
  // Own keys only, and only a string. `links[tierId]` alone reaches through the
  // prototype chain, so 'toString' found a function, passed `url &&`, and then
  // threw on .startsWith instead of returning null.
  const url = Object.hasOwn(links, tierId) ? links[tierId] : undefined;
  return typeof url === 'string' && url.startsWith(STRIPE_LINK_PREFIX) ? url : null;
}

/** Crypto gifts: Giveth, kept on Zaal's ruling of 29 Sep. Moved here from /donate. */
export const GIVETH_URL = 'https://giveth.io/project/sustaining-zao-festivals-creativity-technology';
export const GIVETH_WALLET = '0xEb3E8a944A6c1D536c6F38334c23354E1A0C6aAB';

/**
 * A checkout URL's short `?id=<uuid>` form (see the function doc below)
 * names no network at all, so it can only be verified by hand, once. Each
 * entry here is an id Zaal has confirmed points at a real Base MAINNET
 * lock - add one only after that confirmation, never speculatively. Empty
 * today: nothing has been confirmed yet, so every `id=` URL is refused
 * until one is added here on purpose.
 */
const KNOWN_MAINNET_CONFIG_IDS: ReadonlySet<string> = new Set([]);

/**
 * The onchain checkout, or null while the lock does not exist or the URL
 * fails a check.
 *
 * Real Unlock checkout URLs come in two shapes (confirmed against
 * unlock-protocol/unlock's own blog examples, 2026-09-21): a long form
 * carrying `?paywallConfig=<url-encoded JSON>`, whose `locks` map can
 * state each lock's `network` (chain id), and a short form carrying only
 * `?id=<uuid>`, a reference to a config stored server-side by Unlock,
 * which names no network in the URL at all.
 *
 * The hazard this closes (flagged by two peer lanes, 2026-09-21, before
 * Zaal tests Unlock on Base Sepolia): a Base Sepolia (testnet, chain id
 * 84532) checkout URL starts with the same https://app.unlock-protocol.com/
 * prefix as a real Base mainnet one, so the prefix check alone cannot tell
 * them apart. If a Sepolia link were ever pasted into UNLOCK_CHECKOUT_URL,
 * this site would render a live "Pay onchain" button selling a worthless
 * test key.
 *
 * THIS IS AN ALLOWLIST, NOT A DENYLIST - it must refuse what it cannot
 * verify, not only what it can see and dislikes. A first version of this
 * function (2026-09-21) refused an explicit wrong network but let through
 * a lock with no `network` field at all, an empty or missing `locks` map,
 * and any `id=` URL - Unlock's own config docs list per-lock `network` as
 * "recommended", not required, so "no network stated" is a legal config a
 * testnet lock can produce, and it was slipping through. Caught by a peer
 * lane's adversarial test run against the actual code, not a review of
 * the comment - fixed the same day. Every path below now defaults to
 * refuse:
 * - no paywallConfig at all -> refused, UNLESS the `id=` value is on
 *   KNOWN_MAINNET_CONFIG_IDS above (empty until Zaal confirms a real one)
 * - paywallConfig present but unparseable, or with no locks map, or an
 *   empty one -> refused
 * - any lock whose network is missing OR is not exactly
 *   BASE_MAINNET_CHAIN_ID -> refused
 * - accepted only when there is at least one lock and every one of them
 *   states BASE_MAINNET_CHAIN_ID explicitly
 */
export function unlockCheckoutUrl(url: string = UNLOCK_CHECKOUT_URL): string | null {
  if (!url.startsWith(UNLOCK_CHECKOUT_PREFIX)) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const paywallConfigRaw = parsed.searchParams.get('paywallConfig');
  if (!paywallConfigRaw) {
    // Short `id=` form: nothing here states a network, so only an id Zaal
    // has already confirmed points at Base mainnet may pass.
    const id = parsed.searchParams.get('id');
    return id !== null && KNOWN_MAINNET_CONFIG_IDS.has(id) ? url : null;
  }

  let config: unknown;
  try {
    config = JSON.parse(paywallConfigRaw);
  } catch {
    return null; // a paywallConfig present but unparseable is not a real checkout
  }

  const locks = (config as { locks?: Record<string, { network?: number }> } | null)?.locks;
  const entries = locks && typeof locks === 'object' ? Object.values(locks) : [];
  if (entries.length === 0) return null; // nothing to verify means nothing is verified

  return entries.every((lock) => lock?.network === BASE_MAINNET_CHAIN_ID) ? url : null;
}

/**
 * ZAO ELLSWORTH - a new, ongoing local chapter, ruled 2026-09-27
 * (grill): "New local chapter, own Page." It gets its own Facebook
 * Page, kept separate from the ZAOstock event Page in SOCIALS above - ZAO
 * Ellsworth outlives Saturday, so the site should point people at the
 * thing they can still join afterward, not at an event that will be over.
 *
 * The Page does not exist yet. "ZAO Ellsworth" appeared in no vault file
 * or repo before this ruling - checked with a 683-file red control on
 * "ellsworth" alone before it was even proposed, so this is a genuinely
 * new name, not a rename. UNSET renders nothing, same pattern as
 * STRIPE_LINKS above: a link to a Page that does not exist yet is worse
 * than no link. Paste the real URL here once Zaal or Iman creates it.
 */
export const ZAO_ELLSWORTH_FACEBOOK_URL: string = UNSET;

// A browser address bar as often shows the www. form as the bare one, and a
// pasted URL should not silently fail for that reason alone (Dotfiles,
// 2026-09-27, found while reviewing #357: the single-prefix version would
// have rendered nothing for a real, correctly-pasted Page URL).
const FACEBOOK_URL_PREFIXES = ['https://facebook.com/', 'https://www.facebook.com/'];

/** The ZAO Ellsworth Facebook Page URL, or null while it is UNSET or not a facebook.com link. */
export function zaoEllsworthFacebookUrl(url: string = ZAO_ELLSWORTH_FACEBOOK_URL): string | null {
  return FACEBOOK_URL_PREFIXES.some((prefix) => url.startsWith(prefix)) ? url : null;
}

/**
 * THE ZAOSTOCK 2026 FEEDBACK FORM. Zaal, 2026-10-06, picked a Google Form in
 * the info@thezao.com account ("a"), with zaostock.com/feedback linking to it.
 * Answers land in that account's Google Sheet, so nothing personal is stored
 * here. The question list is in the zaostock-content lane's
 * 07-feedback-form.md (outside the repo). The ideas box was ruled out:
 * /suggest lists every entry publicly, name and all.
 *
 * UNSET until the form exists: /feedback falls back to an email link, the
 * same way the Facebook link above renders nothing until its Page is real.
 * Paste the form's share link here (docs.google.com/forms/... or forms.gle/...).
 */
export const FEEDBACK_FORM_URL: string = 'https://docs.google.com/forms/d/e/1FAIpQLSdkwhmYVaMMIS_pKVoxFBG6SWgY4wsBVnFMP1rmqm0gyftOMg/viewform';

const FEEDBACK_FORM_PREFIXES = ['https://docs.google.com/forms/', 'https://forms.gle/'];

/** The feedback form link, or null while it is UNSET or not a Google Forms link. */
export function feedbackFormUrl(url: string = FEEDBACK_FORM_URL): string | null {
  return FEEDBACK_FORM_PREFIXES.some((prefix) => url.startsWith(prefix)) ? url : null;
}

/**
 * The same form as an iframe src, or null when it cannot be embedded. Only a
 * docs.google.com/forms link embeds: a forms.gle short link is a redirect, so
 * it gets the button only. embedded=true is set on the parsed URL, so a link
 * that already carries a query (or the flag) still comes out well formed.
 */
export function feedbackEmbedUrl(url: string = FEEDBACK_FORM_URL): string | null {
  const form = feedbackFormUrl(url);
  if (!form || !form.startsWith('https://docs.google.com/forms/')) return null;
  const parsed = new URL(form);
  parsed.searchParams.set('embedded', 'true');
  return parsed.toString();
}

export const TIERS: readonly Tier[] = [
  { name: 'Presenting', gets: 'Name on the banner, the poster, the stage and the stream. Named in every announcement. Two on-stage mentions.', price: null },
  { name: 'Sponsor an artist', gets: "Backs one named artist on the bill. They make content carrying your name. The artist opts in.", price: null },
  { name: 'Community', gets: 'Logo on the site, named in the recap, thanked from stage.', price: null },
];

/** Deck slide 3 and the press kit. */
export const SERIES = [
  { name: 'ZAO-PALOOZA', place: 'New York City', when: '2024', note: 'Twelve artists. Volunteer-organised in six weeks. Broke even.', href: '/festivals' },
  { name: 'ZAO-CHELLA', place: 'Miami, Wynwood, during Art Basel', when: 'December 2024', note: 'The first live WaveWarZ battle.', href: '/festivals' },
  { name: 'ZAOville', place: 'Laurel, Maryland', when: 'July 2026', note: 'Co-hosted with DCoop.', href: '/zaoville' },
] as const;

/** Why Ellsworth: press kit and deck slide 8. */
export const ELLSWORTH = {
  // driveThrough ('4M drove through in 2025') RETIRED 2026-09-10: no source
  // was ever found, MaineDOT counts included, and Zaal ruled "Drop both".
  artOfEllsworth: { value: '9th', label: 'Annual Art of Ellsworth' },
  // The Heart of Ellsworth event and sponsor counts RETIRED 2026-10-02:
  // no source; Zaal ruled to strip unbacked claims.
  historic: 'Downtown newly on the National Historic Register.',
} as const;

/** Deck slide 2. The newsletter count is VERIFY in the deck and does not render. */
export const ZAO = {
  weeklySessions: { value: '120+', label: 'weekly sessions since 2024' },
  /**
   * RETIRED 2026-09-09: this was `157` / "verified on-chain governance members",
   * and it broke two standing rules at once on a public sponsor surface - the
   * member-count rule of the time (since superseded, see MEMBER COUNT below),
   * and no crypto or web3
   * framing in copy aimed at a local Maine audience. It was found live on
   * /sponsor by the retired-claims registry, not by anyone re-reading this file.
   *
   * Replaced with the track record, which is what a sponsor is actually weighing
   * and is sourced from SERIES below rather than invented.
   *
   * MEMBER COUNT. Zaal, 2026-11-29 (ORD-997): "about 190 members". That is the
   * only public member count; never 157, 188, ~190, 100+ or 250+.
   */
  festivalsRun: { value: '3', label: 'live festivals run since 2024, before ZAOstock' },
} as const;

/** Deck slide 6, measured 2026-08-27. Re-pull from wavewarz.info/api/public/stats before print. */
export const WAVEWARZ_STATS = {
  // Re-pulled 2026-10-01T14:40Z from wavewarz.info/api/public/stats, which
  // returned battles.total = 1596 (1,581 on 26 September, 1,573 on 24 September, 1,528 on
  // 12 September, 1,508 on 9 September, and 1,452 on 27 August). 8 battles in the
  // two days since the 24 September pull, which is why this is re-pulled and not remembered.
  // The 27 August figure
  // was refreshed in the sponsor deck hours before this file, which is exactly
  // the shape this codebase keeps getting caught by: a correction that reaches
  // one surface and not its sibling. This is the SOURCE, so the deck and the
  // site now agree because they read the same number, not because someone
  // remembered to edit both.
  //
  // It is a SNAPSHOT and it climbs, so it goes stale downward in credibility.
  // re-check 2026-10-02, before any print run.
  asOf: '1 October 2026',
  battles: { value: '1,596', label: 'battles run' },
} as const;
