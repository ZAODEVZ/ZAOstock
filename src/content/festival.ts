// Single source of truth for the festival facts that appear in more than one
// place on the public site. Facts only - no JSX, no styling.
//
// Publication rules locked by Zaal 2026-08-10: Black Moon is publishable as the
// confirmed after-party; performer names and any date other than Oct 3 are NOT
// publishable. src/content/festival.test.ts enforces both.
//
// Window is 12-6. It was moved to 11-6 for part of 2026-08-27 to fit five
// confirmed acts into 45-minute slots, and Zaal reverted it the same evening:
// MUSIC STARTS AT NOON. That is a decision on our side, not a City condition,
// so the 11:00 question to Roddy Ehrlenbach (City of Ellsworth Parks/Rec) was
// withdrawn before it was sent. The fifth act's placement is an open decision
// in docs/plans/production-plan-2026-10-03.md section 2; it does not change
// this value. `date` at 12:00 matches the doors.

export type AfterParty = {
  name: string;
  note: string;
  /**
   * Whether Black Moon runs a stage AT THE SAME TIME as the parklet, i.e. a
   * genuine second simultaneous stage during the outdoor window.
   *
   * FALSE since 2026-08-23. The day is one venue at a time: outdoors until 6pm,
   * then everything moves indoors. Black Moon absolutely does host performances
   * - it hosts the whole evening from 6 - but not alongside the parklet, and
   * the public copy must not offer a choice of two rooms.
   */
  hostsSimultaneousStage: boolean;
};

export type Festival = {
  date: string;
  dateLabel: string;
  shortDate: string;
  venue: string;
  shortVenue: string;
  city: string;
  window: string;
  admission: string;
  rsvpUrl: string;
  afterParty: AfterParty;
};

export const FESTIVAL: Festival = {
  date: '2026-10-03T12:00:00-04:00',
  dateLabel: 'Saturday, October 3, 2026',
  shortDate: 'Oct 3, 2026',
  venue: 'Franklin Street Parklet',
  shortVenue: 'Franklin St Parklet',
  city: 'Ellsworth, Maine',
  window: '12 PM - 6 PM',
  admission: 'Free to attend',
  rsvpUrl: 'https://ticket.zaostock.com',
  afterParty: {
    name: 'Black Moon',
    note: 'next door',
    hostsSimultaneousStage: false,
  },
};

// THE NEXT EDITION. ZAOstock 2026 is over (it happened on 3 October 2026), and
// FESTIVAL above stays as that record. Zaal, 2026-10-04: "pick september 2027
// for zaostock 2027", then "Do 18th and we can figure out the rest later if we
// need to move it".
//
// Superseded by Zaal, 2026-11-29 (ORD-997): "Fall 2027, place to be announced".
// The September 18 day is withdrawn, so NEXT_EDITION carries no ISO date and no
// day: only the season label.
//
// So there are exactly two facts: the season and that the place is not set. No
// venue, no lineup, no ticket or admission claim, and nothing is "confirmed".
// THE DATE MAY MOVE. Every page reads this constant (or nextEditionLine()); never
// type the 2027 date into a page. scripts/check-fact-dedup.mjs fails if
// `dateLabel` below is hardcoded anywhere under src/app, and
// src/content/festival.test.ts pins the label and the order against FESTIVAL.
export type NextEdition = {
  name: string;
  /** Season and year only (no day is set): "Fall 2027". */
  dateLabel: string;
  place: string;
};

export const NEXT_EDITION: NextEdition = {
  name: 'ZAOstock 2027',
  dateLabel: 'Fall 2027',
  place: 'Place to be announced',
};

/** "ZAOstock 2027: Fall 2027. Place to be announced." - the one sentence pages use. */
export function nextEditionLine(): string {
  return `${NEXT_EDITION.name}: ${NEXT_EDITION.dateLabel}. ${NEXT_EDITION.place}.`;
}
