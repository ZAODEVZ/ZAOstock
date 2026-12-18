import type { NextConfig } from 'next';
import { OPTIMIZABLE_IMAGE_HOSTS } from './src/lib/optimizable-image-hosts';

const config: NextConfig = {
  images: {
    // One shared list with ArtistProfileView.tsx's canOptimize() - see
    // src/lib/optimizable-image-hosts.ts for why this used to be two lists.
    remotePatterns: OPTIMIZABLE_IMAGE_HOSTS.map((hostname) => ({ protocol: 'https' as const, hostname })),
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            // payment=(self "https://js.stripe.com"): found by actually
            // loading the Pro Ticket buy button and reading the console,
            // not assumed. An unlisted feature defaults to `self` only, so
            // Stripe's cross-origin checkout iframe was silently denied the
            // Payment Request API - "Potential permissions policy
            // violation: payment is not allowed in this document." That
            // API is what puts Apple Pay / Google Pay in the button rather
            // than card-only, and Google Pay was turned on for this
            // account today specifically so it would show.
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com")',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // Report-Only: never blocks anything, just lets you see (via the
          // browser console) what a real CSP would flag before actually
          // enforcing one. No dangerouslySetInnerHTML/inline-script injection
          // points were found in a security audit, so this is a defense-in-
          // depth starting point, not a response to a known gap. Move to a
          // real Content-Security-Policy header once this has run clean for
          // a while with no unexpected violations.
          {
            key: 'Content-Security-Policy-Report-Only',
            value: [
              "default-src 'self'",
              // https://js.stripe.com: the Pro Ticket buy button on /tickets
              // (stripe-buy-button.js). Added ahead of the header ever being
              // enforced, not after - a page taking money is the worst place
              // to discover a silent CSP break the day this becomes a real
              // Content-Security-Policy instead of Report-Only.
              "script-src 'self' 'unsafe-inline' https://js.stripe.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https://pbs.twimg.com https://i.imgur.com https://imgur.com https://i.postimg.cc https://postimg.cc",
              "font-src 'self' data:",
              "connect-src 'self' https://api.stripe.com",
              // docs.google.com: the artist details form, embedded on /backstage.
              // js.stripe.com: the buy button's checkout iframe.
              // instagram.com dropped 2026-09-21 (#273): /festivals no
              // longer embeds Instagram posts via iframe, it links out
              // instead - see InstagramLinks.tsx for why.
              // platform.twitter.com dropped 2026-09-21: no component in the
              // repo ever loaded a Twitter/X widget iframe. Grepped for
              // twitter-tweet / TwitterEmbed / any twitter.com iframe usage
              // before removing - none found. An allowlist entry with no
              // backing usage is exactly the kind of drift this
              // Report-Only header exists to catch before it goes live.
              // player.twitch.tv added 2026-10-12: the replay on /live and
              // /media is a Twitch player iframe (replayEmbedSrc in
              // src/content/replay.ts) and this list did not have its host,
              // so enforcing the header would have blanked the recording.
              // www.google.com added the same day for the same reason: the
              // venue map on /ellsworth is a Google Maps iframe.
              // Narrowed 2026-10-22 (card 10409) from the whole host to the
              // two paths the map uses: the iframe loads /maps?...&output=embed,
              // which answers 301 to /maps/embed?... (measured with curl that
              // day). A source with a path matches that path exactly; both
              // are listed so the policy holds whether or not a browser
              // applies the path after the redirect.
              // src/content/csp-frame-src.test.ts fails when a framed host is
              // missing here, so the next embed cannot repeat this.
              "frame-src 'self' https://docs.google.com https://js.stripe.com https://www.youtube-nocookie.com https://open.spotify.com/embed/ https://player.twitch.tv https://www.google.com/maps https://www.google.com/maps/embed",
              "object-src 'none'",
              "base-uri 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
  // Two paths people reach for that the site does not have.
  //
  // `/lineup` is the intuitive URL for a lineup - it is what someone types, and
  // what would get written on a poster or encoded in a QR. It has never been a
  // route: the nine acts are named on `/` and the running order lives on
  // `/program`. It is also absent from the sitemap, so nothing internal points
  // at it and this costs nothing to add.
  //
  // `/sponsors` is the plural of the real route, which is `/sponsor`. Both are
  // easy to write from memory and only one of them answers.
  //
  // Found on 2026-09-08, five days before the reveal and with the poster about
  // to print, by a sibling lane checking my og:image claim: my own check had
  // grepped for `og:image` WITHOUT checking the status code, and a Next.js 404
  // page still renders the root layout's tags - so a dead path measured as
  // healthy. The redirect is the cheap half of the fix; the lesson is that a
  // 200 is part of the measurement, not an assumption.
  //
  // Deliberately NOT permanent. A 308 is cached hard by browsers and would
  // outlive a future decision to give `/lineup` a real page of its own.
  async redirects() {
    return [
      // Short links to the Giveth project (GIVETH_URL in src/content/site.ts),
      // no DNS needed. Zaal, 2026-10-03, asked for a Giveth subdomain; these
      // paths work today while a subdomain would need his DNS step.
      { source: '/giveth', destination: 'https://giveth.io/project/sustaining-zao-festivals-creativity-technology', permanent: false },
      { source: '/crypto', destination: 'https://giveth.io/project/sustaining-zao-festivals-creativity-technology', permanent: false },
      // facebook.zaostock.com -> the ZAO Festivals Facebook Page (SOCIALS in
      // src/content/site.ts). Zaal, 2026-10-03: "we should laso add more
      // subdomains so we should add one for facebook.zaostock.com for the
      // facebook page". Works only once the subdomain is added to the Vercel
      // project and DNS points at it; until then this rule is never reached.
      // Not permanent, for the same caching reason as the rules below.
      {
        source: '/:path*',
        destination: 'https://www.facebook.com/zaofestivals',
        has: [{ type: 'host', value: 'facebook.zaostock.com' }],
        permanent: false,
      },
      { source: '/lineup', destination: '/program', permanent: false },
      { source: '/schedule', destination: '/program', permanent: false },
      { source: '/sponsors', destination: '/sponsor', permanent: false },
      // LyonsDen is one word (Zaal, 2026-09-14, quoting the artist). The public
      // artist slug is derived from the roster name by slugify(), so renaming
      // that row moved his page to /artist/lyonsden. The old two-word URL was
      // published first - it is in a newsletter draft and in messages sent to
      // him - so it keeps working.
      //
      // ORDER, learned the hard way on 2026-09-14: this redirect shipped BEFORE
      // the row was renamed and took his page down, because it pointed at a URL
      // that did not exist yet. Destination first, redirect second. The row now
      // reads "LyonsDen" and /artist/lyonsden serves 200, verified before this
      // line went back in.
      //
      // Not permanent, same as the two above: a 308 is cached hard by browsers
      // and would outlive any future change to how slugs are derived.
      { source: '/artist/lyons-den', destination: '/artist/lyonsden', permanent: false },
      // Tom Fellenz is the public billing everywhere (Zaal, 2026-09-14). The public
      // artist slug is derived from the roster name by slugify(), so renaming
      // that row moved his page to /artist/tom-fellenz. Redirect /artist/fellenz
      // so any links or bookmarks keep working.
      { source: '/artist/fellenz', destination: '/artist/tom-fellenz', permanent: false },
      // Zaal typed https://zaostock.com/artist as the lineup page (2026-09-19).
      // It has never been a route - the real index is /artists (plural), and
      // /artist only exists as the dynamic /artist/[slug] segment, which does
      // not match with no slug. No internal link ever pointed at the bare
      // singular form, so this is purely for someone typing or pasting it.
      { source: '/artist', destination: '/artists', permanent: false },
      // /volunteer is now the sign-up sheet itself (Zaal, 2026-09-30). The
      // misspelling he typed redirects to it.
      { source: '/volenteer', destination: '/volunteer', permanent: false },
      // /donate merged into /tickets on 2026-09-29 (Zaal: "combine ticket and
      // donation page"). Old links, the newsletter and the /live button keep working.
      { source: '/donate', destination: '/tickets#give', permanent: false },
      // The public one-pagers went stale (4-6 acts, an August 15 dry run, the
      // old zaoos.com volunteer link) and were removed 2026-09-29 on Zaal's
      // word: "we can just remove all the onepagers". /sponsor is the brief.
      { source: '/onepagers', destination: '/sponsor', permanent: false },
      { source: '/onepagers/:path*', destination: '/sponsor', permanent: false },
      // Zaal typed /support into Stripe's business_profile.support_url, not
      // /contact - confirmed from Stripe's own API 2026-09-20 22:3x. Stripe's
      // pending verification (business_model_verification.support) names that
      // exact URL, and a reviewer may click it, so this has to resolve without
      // him touching Stripe again. Not permanent, same reasoning as every
      // other redirect in this file: a 308 outlives any future decision to
      // give /support a page of its own.
      { source: '/support', destination: '/contact', permanent: false },
      // Zaal typed https://zaostock.com/ticket (singular) 2026-09-20 looking
      // for the page with RSVP + both paid tiers. The real route is /tickets
      // (plural) - same shape as /artist -> /artists above.
      { source: '/ticket', destination: '/tickets', permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // zaofestivals.com -> /festivals (the ZAO Festivals umbrella hub)
        {
          source: '/',
          destination: '/festivals',
          has: [{ type: 'host', value: 'zaofestivals.com' }],
        },
        {
          source: '/',
          destination: '/festivals',
          has: [{ type: 'host', value: 'www.zaofestivals.com' }],
        },
        {
          source: '/:path*',
          destination: '/festivals/:path*',
          has: [{ type: 'host', value: 'zaofestivals.com' }],
        },
        {
          source: '/:path*',
          destination: '/festivals/:path*',
          has: [{ type: 'host', value: 'www.zaofestivals.com' }],
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default config;
