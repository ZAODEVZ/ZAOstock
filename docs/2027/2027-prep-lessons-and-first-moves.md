# ZAOstock 2027 prep: lessons, open threads, first moves

Draft for Zaal's review. Order: ORD-1678. Prepared 2026-12-13 on the Desktop, rebuilt from the Mac draft of 5 Dec (Notion page "ZAOstock 2027 prep (draft, Dec 5)") and re-checked against the sources below. Read only and drafts only: nothing sent, posted, booked or paid. No money amounts. Anything not sourced is marked UNVERIFIED.

Public wording, per Zaal's 29 Nov 2026 ruling (ORD-997, PR #507): ZAOstock 2027 is "Fall 2027, place to be announced". This doc does not state an exact day or a town for 2027. Where an older source says otherwise, it is flagged, not repeated.

## 1. Lessons from 3 October 2026

Facts: free entry, Saturday 3 October 2026, Franklin Street Parklet, Ellsworth, Maine, 7 acts (Notion: "ZAOstock and the Festivals"; "ZAOstock" Muse mirror).

What worked
- Free and broke even. Source: Notion "ZAOstock and the Festivals".
- Online reach: Twitch ran 6h 2m, 87 unique viewers, 140 live views, peak 14; also X Spaces and the web. Source: same page.
- Clips existed within about a week (7 synced act clips by 10 Oct). Source: Notion "Bonfire deprecation and export (2026-11-27)".
- Word of mouth through connectors was the strongest visible channel: 22 Facebook responses from 82 invited, 13 from outside the organiser's circle, 5 from one community member's invites. Source: docs/2027/2026-wrap-and-2027-planning.md (PR #475).
- Site and wording were shipped fast and kept in one constant (`NEXT_EDITION` in `src/content/festival.ts`, PR #444 and #507), with a CI check against hardcoded dates.

What broke or was not measured
- No attendance count. About 250 is an organiser estimate; 24 Luma registrations, 0 checked in, 0 of 24 with tracking tags. Source: PR #475 doc; Notion "ZAOstock and the Festivals".
- Sign-ups split across Luma and Facebook with no shared ID, so overlap is unknown. Source: PR #475 doc.
- Economic-lift goal was not measured because the baseline window closed before the event. UNVERIFIED here (index row only, ZAOOS research/events/2392).
- Stream uplink untested before the day (ZAOOS research/events/2509, index row only) and run of show collided with the outdoor stage build (research/events/2391, index row only). UNVERIFIED beyond the index rows.
- Recordings were short-lived; VOD timeline 2 to 3 weeks (ZAOOS research/events/2588 and 1041, index rows only). UNVERIFIED.
- Close-out and retrospective had no owner (research/events/1041, Key Decisions). UNVERIFIED beyond that row.
- Data lived in three places; a legacy copy holds sponsor contacts and claim tokens; two past events were still marked upcoming (measured 2026-11-27). Source: Notion "ZAOstock data: where it lives, what is in it, and a 2027 plan (ORD-913)". Board row ORD-2264 confirmed on 2026-12-13 that /api/events still shows both 2026 events as upcoming.
- 2027 wording drifted: exact day and old place still public in some copy. ORD-2304 (open) tracks Notion pages and two other repos; ORD-2264 filed the ZAOstock /api/events and festival.ts fix.

## 2. Open threads that feed 2027

Artists
- Guest feedback form is live at zaostock.com/feedback with a shorter artist, crew and partner version; responses were still coming in on 18 Oct (PR #475). Timo's form due date (24 Oct) and its final status: UNVERIFIED.
- One-page artist agreement and retroactive signatures for 3 musicians: status UNVERIFIED (Notion "Bonfire deprecation and export", Timo x Zaal 18 Oct entry). A July 2026 template with placeholders exists (ZAOOS research/events/1321, UNVERIFIED, not read).

Venue and town
- 2027 venue and place: not announced. Do not state a town. UNVERIFIED whether Heart of Ellsworth or the Lucerne Inn are still live options; the row ORD-1678 names them, the follow-up sits on the Waiting on Zaal page (not read here).
- Permits for 2027: not found. ZAOOS doc 1070 covers 2026 only (UNVERIFIED).
- Towns Of (local news and events platform): footprint may not include Maine; open question in PR #475.

Sponsors
- 2027 model is sponsor commission, no fixed advisory fees; nine open design questions are listed in PR #475 doc section 4.
- Pitch deck exists (Notion "[Max chat] ZAO Festivals 2027 pitch deck ... Dec 7"); its ask slide has no contact name (UNVERIFIED current state). First target Openstage (Mac draft, from the Notion ZAO Festivals hub; UNVERIFIED). Nothing goes out without Zaal's word.
- Timo's pilot invoice and 2027 sponsor answers: UNVERIFIED.

Volunteers
- Open 2027 volunteer sheet is linked from /tickets (PR #488). Volunteer count: 2 rows in the Notion volunteers table per ORD-913, 2027 count UNVERIFIED.

Tickets and sign-up
- /tickets is the 2027 page: nothing on sale, 2026 was free, how to get in not announced (PR #488). 2027 priorities from the Meridian Ridge brief: one sign-up destination, channel tracking, a defined attendance count, light event-day observation (Notion "ZAOstock and the Festivals").

## 3. First moves, December and January

Ranked by lead time (longest first). Effort: S under half a day, M a few days, L a week or more of elapsed work.

| # | Move | Lead time | Effort | Gate |
|---|---|---|---|---|
| 1 | Pick the venue path and open the permit question (who to ask, what the town needs, how far ahead) | Longest | L | Zaal decides; asks go out on his word |
| 2 | Fix the exact date only after the venue answer; keep "Fall 2027" public until then | Long | S | Zaal |
| 3 | Budget shape by line (venue, permits, stage and sound, stream uplink, artist fees, insurance, sponsor income, close-out), no amounts here | Long | S | Zaal supplies figures |
| 4 | Sponsor deck final, fix the missing contact on the ask slide, then first contact | Long | M | Zaal approves every send |
| 5 | 2027 artist agreement from the July template, plus retroactive signatures for the 2026 musicians | Medium | S to draft | Zaal reviews, sends |
| 6 | Artist outreach, after the date is fixed | Medium | L | Zaal |
| 7 | Stream uplink plan, tested before the day | Medium | M | None to plan |
| 8 | One sign-up destination, per-channel tracking links, door count method | Medium | S to decide, M to build | Zaal picks |
| 9 | 2026 close-out: reconcile costs and invoices, write the retrospective, assign an owner | Short | S to M | Zaal |
| 10 | Data cleanup: fix the two "upcoming" rows, private 2026 snapshot, retire legacy tables after a check | Short | M | Zaal's go for the data write |
| 11 | Wording sweep to "Fall 2027" across Notion and repo copy (ORD-2304, ORD-2264 rows) | Short | S | Agents, Zaal merges public PRs |
| 12 | Correct the zao-festivals ICM box (see question 5) | Short | S | Zaal confirms figures; PR merged by Zaal |

## 4. Who owns what

- ZAO Festivals / Meridian Ridge (Timo Townsend): 2026 pilot lead, feedback form and artist agreement follow-up. 2027 role: not decided (UNVERIFIED current state).
- Zaal: decisions, venue, permits, money, artist contact, every outbound send, merges of public copy.
- IMan: sponsor deck, clipping and media index, day-of social. UNVERIFIED for 2027 scope.
- Agents (Desktop coordinator, Mac orchestrator, ZOE, lanes): drafts, research, counts, wording PRs. Note from ORD-2264: ZAOstock, ZAOOS and zao-hats have no owner in owners.md, so repo rows go to the Mac board.

## 5. Questions for Zaal

1. Timo's 2027 role: keep paid sponsor-finding as a written scope with a fee line, decided once the sponsor deck exists? Suggested: yes.
2. Venue: ask the town first for a downtown site and treat the other candidate venues as backups only? Suggested: yes. (Wording stays "place to be announced".)
3. Send the artist agreement to the 3 musicians from 2026 for retroactive signature, after you review the template? Suggested: yes.
4. Which attendance number do we publish for 2026 and 2027? Suggested: no public number until a door count exists; 2026 stays "about 250, organiser estimate".
5. Budget-box mismatch: the ICM zao-festivals box (context.thezao.com/zao-festivals, read 5 Dec) gives a 2026 budget in a range that does not match Notion, which says free and broke even. Which is right, and may an agent PR the correction to zao-icm for you to merge? This was read only on 5 Dec and not re-checked today: UNVERIFIED.

Also on the board, not asked here: retitling public PRs 444, 450, 488 and 507 (their titles still carry the old exact day), and the /api/events data write (ORD-2264).

## Sources

- ZAODEVZ/zaostock PRs: 444 (2027 date line), 450 (two events in 2027), 475 (wrap-up and sponsor planning), 488 (/tickets), 507 (member count, 2027 date, fractal count).
- docs/2027/2026-wrap-and-2027-planning.md
- Notion: "ZAOstock and the Festivals"; "ZAOstock 2027 prep (draft, Dec 5)"; "ZAOstock data ... (ORD-913)"; "Bonfire deprecation and export (2026-11-27)"; "ZAO Festivals: pitch deck, Dec 7".
- Agent orders rows ORD-1678, ORD-2264, ORD-2304 (titles and Results).
