# Reveal runbook, 13 September 2026 - RETIRED

> **RETIRED 2026-09-10. There is no reveal day.** Zaal: "stop making a whole
> reveal date - we will just post about each of them individually starting on
> Saturday with their bio and photo." The date gate is gone; each act
> publishes when its own row is confirmed with a bio and a photo
> (`src/lib/lineup-reveal.ts`, `isPublishable`), and `SITE.lineupRevealDate`
> no longer exists. Kept as the record of the 7 September incident, which is
> still the reason an empty bill is never silent. Nothing below is an
> instruction any more; `scripts/reveal-preflight.sh` still runs and now
> checks the per-artist gate.

> **This runbook was written for 7 September and that gate has already fired.**
> On 2026-09-07 it opened on schedule against an empty artists table and the
> empty bill went public. The date moved to Sunday 13 September in PR #108,
> merged 2026-09-07, and every date below has been corrected to match
> `SITE.lineupRevealDate`. If you are reading a "7 September" anywhere in this
> file, it is a line I missed - trust `src/content/site.ts`, not this document.

The lineup reveal is **two edits in two different systems**, and doing one
without the other is the most likely way this goes wrong. Nothing fails if you
only do half. The site and the app simply disagree, quietly, in public.

Read this before touching anything on reveal day.

---

## Why it is two edits

The website and the mobile app answer "who is playing" from two different
places. This is not an accident to be cleaned up on the day, it is the current
design, and `src/lib/lineup-reveal.test.ts` pins the disagreement on purpose so
that changing one side trips the other.

| Surface | Reads from | Reveal action |
|---|---|---|
| Homepage, `/program` | `PUBLIC_LINEUP` in `src/content/site.ts`, compiled into the bundle | **Edit code and deploy** |
| `/artist/<slug>` pages | Supabase `artists`, gated by `lineupIsPublic()` | Database only |
| `/api/events/<slug>/lineup` (the **mobile app**) | Supabase `artists`, gated by `lineupIsPublic()` | Database only |

So: the database reveals itself the moment the date passes. The website does
not. The website needs a human.

---

## The order to do it in

### 1. Database first, before the gate opens

Set the confirmed acts in the `artists` table:

- `status` must be exactly `confirmed`, and **`confirmed` means confirmed in
  writing**. Not "internally confirmed", not "locked into the running order",
  not "we shook on it". If an act has not signed, it does not go in the table
  yet. The signature is what creates the row.
  See [`../decisions/0005-confirmed-means-confirmed-in-writing.md`](../decisions/0005-confirmed-means-confirmed-in-writing.md).
  As of 2026-09-02 exactly **one** act on the whole bill had signed.
- Do **not** use `travel_booked` for an act you want on the site. Both public
  queries ask for `confirmed` exactly, so that status silently unpublishes them.
  The allowed values are pinned in `src/lib/team-constants.ts`.
- `event_id` must point at the **`zaostock`** event row. Not `zaostock-2026`,
  which is a client alias and has never been a row. See
  [`../decisions/0003-event-slug-aliases.md`](../decisions/0003-event-slug-aliases.md).
- `set_order` controls the running order. Rows without one sort last.

Nothing is published by doing this before the 13th. `lineupIsPublic()` holds both
surfaces shut until the date passes in **Ellsworth**, not UTC. That is what #86
fixed, and it means the gate opens at 04:00Z on the 13th, not at midnight UTC.

### 1b. Or run the whole preflight in one command

```bash
scripts/reveal-preflight.sh
```

Every check below, plus the app's slug and the public surfaces, as PASS/FAIL with
an exit code. **It fails today**, correctly, on the only thing that matters:

    FAIL  ZERO acts on the bill. Do not proceed - the reveal has nothing to reveal

A check that cannot run reports UNVERIFIABLE and **counts as a failure**, because
"I could not tell" must never read the same as "fine".

### 2. Check the API before the website

```bash
curl -s https://zaostock.com/api/events/zaostock/lineup
curl -s https://zaostock.com/api/events/zaostock-2026/lineup   # the app's slug
```

Before the gate: `{"artists":[],"source":"live","published":false,"reveal_date":"2026-09-13"}`

After the gate, with rows in place: `"published"` is gone and `artists` has the
roster in `set_order`.

**If `artists` is `[]` after the gate opens, stop.** That is either the rows not
being `confirmed`, or `event_id` not matching. It is not a caching problem.

**This is not hypothetical. It is what happened on 7 September.** The gate opened
exactly on time, the endpoint answered correctly, and the bill was empty because
no row was `confirmed`. Everything worked and the result was still wrong, which
is why this check exists before the website step rather than after it.

**Corrected 2026-10-11: the bill is 7 acts, not 8, and 7 of 7 are published.**
`GET https://zaostock.com/api/events/zaostock/lineup` returned HTTP 200 at
2026-10-11T12:17Z with 7 artists and `pending: 0`, every one with a `photo_url`
and a `bio`: The Crown Vics, OPEN X, Grass Rug, Michael Anderson, DCoop,
LyonsDen and Tom Fellenz. These are the seven acts who played on 3 October, and
they match `LINEUP_NAMES` in `src/content/site.ts` name for name. The eighth act
counted below did not play and was taken off the bill on 2026-10-05 (#447).
`src/lib/lineup.ts` now drops its leftover database row, so the endpoint and the
site agree on seven. The 24 September paragraph below is the record of what the
endpoint said then, not what it says now.

**Re-measured 2026-09-24, five days before this marker was due, and the answer
changed: 8 of 8 acts are confirmed.** The Crown Vics, OPEN X, Grass Rug, Acadia
Rising, Michael Anderson, DCoop, LyonsDen and Tom Fellenz - every one with a
`photo_url` and a `bio`. The count has now moved four times: 0 of 9 on 8
September, 2 of 8 on 14 September, 5 of 8 on 22 September, 8 of 8 today.
Hurricane came off the bill on 10 September, so it is 8 acts.

**The failure mode this section exists for is no longer live.** As of 22
September OPEN X, Grass Rug and Acadia Rising were on the poster and not in the
API - the exact shape that would have produced an empty bill on the day with
every part of the machinery working. All three have since made the trip, so the
poster and the API now agree.

The gate proved itself in both directions: it caught a real gap on 22 September
and it shows the gap closed on 24 September, both times from the endpoint rather
than from anyone's recollection.
<!-- measured 2026-09-14T12:19Z - zao-measure --verify "zaostock acts confirmed count" (DRIFTED from 0 on 2026-09-08T21:00Z to 2 on 2026-09-14T12:19Z) -->
<!-- re-checked 2026-09-22T12:47Z - GET https://zaostock.com/api/events/zaostock/lineup returned 5 artists, each with photo_url and bio (DRIFTED from 2 on 2026-09-14T12:19Z to 5 on 2026-09-22T12:47Z) -->
<!-- re-checked 2026-09-24T17:51Z - GET https://zaostock.com/api/events/zaostock/lineup returned 8 artists, every one with photo_url and bio (DRIFTED from 5 on 2026-09-22T12:47Z to 8 on 2026-09-24T17:51Z) -->
<!-- re-checked 2026-10-03T12:23Z - GET https://zaostock.com/api/events/zaostock/lineup returned 8 artists, every one with photo_url and bio (unchanged since 2026-09-24) -->
<!-- re-checked 2026-10-11T12:17Z - GET https://zaostock.com/api/events/zaostock/lineup returned HTTP 200, 7 artists, pending 0, every one with photo_url and bio (DRIFTED from 8 on 2026-10-03T12:23Z to 7: one act retired off the bill in #447) -->
<!-- re-checked 2026-11-12T14:23Z - GET https://zaostock.com/api/events/zaostock/lineup returned HTTP 200, 7 artists, pending 0, every one with photo_url and bio (unchanged since 2026-10-11T12:17Z) -->
<!-- re-checked 2026-12-18T09:53Z - GET https://zaostock.com/api/events/zaostock/lineup returned HTTP 200, 7 artists, pending 0, every one with photo_url and bio (unchanged since 2026-11-12T14:23Z) -->
<!-- re-check: 2027-01-18 -->

### 3. The website needs NO deploy - corrected 2026-09-08

**This step used to say: edit `PUBLIC_LINEUP` in `src/content/site.ts` to the
same acts, then ship it. That was a no-op and it would have been dangerous on
the day.**

Nothing renders `PUBLIC_LINEUP`. `/program` imported it and never used it.
Following the old step would have meant editing a constant, shipping a deploy,
watching nothing change, and concluding the reveal had failed - at 6am, under
pressure, with the real cause somewhere else entirely.

**What actually publishes acts is `getPublicArtists()`, and it is dynamic.** It
gates on `lineupIsPublic()` and selects `status = 'confirmed'`. So:

- Acts appear on `/artist/<slug>` **when they confirm**, not when anyone deploys.
- Before the gate, or with nothing confirmed, it returns `[]` and the pages 404.
- **There is no website step.** If the API is right, the site is right.

Verify instead of deploying:

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://zaostock.com/artist/<a-confirmed-act>
```

`200` means published. `404` means either the gate is shut or that act is not
`confirmed` - the same two causes as an empty API, and neither is fixed by
shipping.

Two tests will stop you shipping something inconsistent, and they are doing
their job if they go red:

- `src/content/site.test.ts` refuses any act on the "not public" list, and
  refuses any surface that indexes `PUBLIC_LINEUP` without checking the entry
  exists. `/program` builds a run-of-show slot from `PUBLIC_LINEUP[0]`, so an
  empty array used to render the literal word "undefined" in public.
- `src/lib/lineup-reveal.test.ts` pins the site-versus-app disagreement. When
  you change one side it fails, and that is the prompt to change the other.

Update `/program`'s slots at the same time. Sets 1, 2, 3 and 5 are unnamed
placeholders today; only Set 4 is wired to `PUBLIC_LINEUP`.

### 4. Last, the caches

The API sends a short cache on an empty roster and a long one on a real roster,
precisely so an empty answer cannot outlive the reveal. Once real rows are
serving, the edge holds them for five minutes fresh and up to a day stale, which
is correct: a real lineup is worth carrying through an outage.

If you reveal and then immediately correct the roster, that correction can take
up to five minutes to reach the app. Get it right before, not after.

---

## What to check when it looks wrong

| Symptom | Almost always |
|---|---|
| App shows no acts, site shows them | Rows are not `confirmed`, or `event_id` is wrong |
| Site shows no acts, app shows them | `PUBLIC_LINEUP` was not edited, or not deployed |
| Both empty after the 13th | The gate. Check the date in Ellsworth, not UTC |
| One act shows, the rest do not | `status` on the others |
| "Set 4 - undefined" on /program | `PUBLIC_LINEUP` emptied without updating the slot |
| App 404s | The slug. `zaostock-2026` resolves via `src/lib/event-slugs.ts` |

## Who to wake up

- Database, artists, set order: **music and AV**,
  [`../team/02-music-and-av/`](../team/02-music-and-av/)
- Site deploy: **ops and infrastructure**,
  [`../team/06-ops-and-infrastructure/`](../team/06-ops-and-infrastructure/)
- Anything that changes what is announced, or the date itself: **Zaal**. The
  reveal date is his call and no one else's.

## The standing risk

As of 1 September the `artists` table is **empty**, and `PUBLIC_LINEUP` names
one act. If nothing changes before the 13th, the gate opens onto an empty roster
on every database-driven surface while the website announces one act. That is
not a bug in the code. It is the roster, and it is the first of the three things
the 31 August audit asked for.
