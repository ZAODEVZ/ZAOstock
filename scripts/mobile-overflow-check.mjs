#!/usr/bin/env node
/**
 * ZAOstock mobile overflow check.
 *
 * WHY THIS EXISTS. The 2026-09-16 site audit flagged horizontal overflow as a
 * BLOCKER on all five pages below, screenshotted with:
 *
 *   Google Chrome --headless --disable-gpu --no-sandbox --use-mock-keychain
 *     --window-size=390,844 --screenshot=<file> <url>
 *
 * --window-size sets a 390px desktop WINDOW - no device scale factor, no
 * mobile user agent, no meta-viewport emulation. The page laid out as a very
 * narrow desktop tab and the screenshot cropped at 390px, which looks
 * identical to real overflow in a static PNG. Re-measured with real device
 * emulation (Playwright, iPhone 13 and Pixel 7 profiles - real viewport,
 * device scale factor, mobile UA, meta-viewport respected): every page's
 * scrollWidth matched its viewport width exactly, on every element. The
 * finding was downgraded from BLOCKER to "not reproducible, method artifact"
 * (zaostock-site-audit-2026-09-16.md, corrected by the seat).
 *
 * This script is the replacement instrument, so the next audit does not
 * reproduce the same false positive: real device emulation, not a bare
 * window size.
 *
 * USAGE
 *   node scripts/mobile-overflow-check.mjs            # against production
 *   BASE=http://localhost:3000 node scripts/mobile-overflow-check.mjs
 *
 * Exit code 0 = every page clean on every device. 1 = at least one overflow.
 */

import { chromium, devices } from 'playwright';

const BASE = (process.env.BASE || 'https://zaostock.com').replace(/\/$/, '');

// The public pages, from `npm run build`'s own route table: every non-/api
// route the build marks static (○), plus the three that answer 308 to a
// canonical path. All of them return 200 or 308 against production with no
// credentials, which is the test - a page that needs a database or a session
// would fail here and should not be in this list.
//
// Before this list was widened it covered 5 of them, so most of the
// site had no mobile check at all.
const PAGES = [
  ['home', '/'],
  ['program', '/program'],
  ['artists', '/artists'],
  ['artist-dcoop', '/artist/dcoop'],
  ['artists-2027', '/2027/artists'],
  ['artist-2027-anuran', '/2027/artist/anuran'],
  ['performer-tom-fellenz', '/performer/tom-fellenz'],
  ['tickets', '/tickets'],
  ['acadia', '/acadia'],
  ['afterparty', '/afterparty'],
  ['apply', '/apply'],
  ['backstage', '/backstage'],
  ['brand', '/brand'],
  ['circles', '/circles'],
  ['contact', '/contact'],
  ['design', '/design'],
  ['ellsworth', '/ellsworth'],
  ['event-organizers', '/event-organizers'],
  ['live', '/live'],
  ['meetings', '/meetings'],
  ['musicians', '/musicians'],
  ['rider', '/musicians/rider'],
  ['musicians-submit', '/musicians/submit'],
  ['partners', '/partners'],
  ['pitch', '/pitch'],
  ['press', '/press'],
  ['privacy', '/privacy'],
  ['sponsor', '/sponsor'],
  ['sponsor-deck', '/sponsor/deck'],
  ['team', '/team'],
  ['team-help', '/team/help'],
  ['team-onepager', '/team/onepager'],
  ['team-plan', '/team/plan'],
  ['terms', '/terms'],
  ['thanks', '/thanks'],
  ['volunteer', '/volunteer'],
  ['zaoville', '/zaoville'],
  ['build', '/build'],
  ['media', '/media'],
  ['suggest', '/suggest'],
  ['festivals', '/festivals'],
  ['feedback', '/feedback'],
];

const DEVICES = ['iPhone 13', 'Pixel 7'];

async function checkPage(browser, deviceName, name, path) {
  const context = await browser.newContext({ ...devices[deviceName] });
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const result = await page.evaluate(() => {
      const winWidth = window.innerWidth;
      const docWidth = document.documentElement.scrollWidth;
      const overflowers = [];
      document.querySelectorAll('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        const leftOverflow = r.left < -1;
        const rightOverflow = r.right > winWidth + 1;
        if ((leftOverflow || rightOverflow) && r.width > 0) {
          overflowers.push({
            tag: el.tagName,
            text: (el.textContent || "").trim().slice(0, 40),
            left: Math.round(r.left),
            right: Math.round(r.right),
            side: leftOverflow && rightOverflow ? "both" : leftOverflow ? "left" : "right",
          });
        }
      });
      return { winWidth, docWidth, overflowers: overflowers.slice(0, 5) };
    });
    return result;
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch();
  let failures = 0;

  for (const deviceName of DEVICES) {
    console.log(`\n${deviceName}`);
    for (const [name, path] of PAGES) {
      const r = await checkPage(browser, deviceName, name, path);
      const ok = r.docWidth <= r.winWidth && r.overflowers.length === 0;
      const label = ok ? 'PASS' : 'FAIL';
      console.log(`  ${label}  ${name.padEnd(14)} scrollWidth=${r.docWidth} viewport=${r.winWidth}`);
      if (!ok) {
        failures += 1;
        r.overflowers.forEach((o) => console.log(`         ${o.tag} side=${o.side} left=${o.left} right=${o.right} \"${o.text}\"`));
      }
    }
  }

  await browser.close();

  if (failures > 0) {
    console.log(`\n${failures} page/device combination(s) overflow.`);
    process.exit(1);
  }
  console.log('\nNo overflow on any page, on any device.');
}

main();
