import Link from 'next/link';
import Image from 'next/image';
import { SITE, SOCIALS, zaoEllsworthFacebookUrl } from '@/content/site';

// Night in both modes, carrying on from the homepage's closing section. The
// white moose needs a dark ground, and night is one that never flips.
const LINKS = [
  { href: '/program', label: 'Program' },
  { href: '/afterparty', label: 'After-party' },
  { href: '/volunteer', label: 'Volunteer' },
  { href: '/sponsor', label: 'Sponsor' },
  { href: '/press', label: 'Press' },
  { href: '/media', label: 'Media' },
  { href: '/partners', label: 'Partners' },
  { href: '/build', label: 'Build' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/contact', label: 'Contact' },
  { href: '/ellsworth', label: 'Ellsworth' },
  { href: '/acadia', label: 'Acadia' },
  // SEO pass 2026-09-29: a crawl of every sitemap page found /design and
  // /meetings with ZERO inbound links and /festivals with two. A page nothing
  // links to reads to search as unimportant; the footer fixes that sitewide.
  { href: '/festivals', label: 'Festivals' },
  { href: '/design', label: 'Design kit' },
  { href: '/meetings', label: 'Meetings' },
];

export function Footer() {
  // UNSET until Zaal or Iman creates the Page - see the constant's own
  // comment in site.ts. Renders nothing until then, same as the checkout
  // buttons this pattern is copied from.
  const ellsworthUrl = zaoEllsworthFacebookUrl();

  return (
    <footer className="bg-night text-onfill/80 py-10 border-t border-onfill/10">
      <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 shrink-0 rounded-full bg-night border border-onfill/20 flex items-center justify-center overflow-hidden">
            <Image src={SITE.logo.src} alt="" width={40} height={40} className="h-9 w-9 object-contain" />
          </span>
          <div className="text-sm">
            <p className="m-0">{SITE.producedBy}</p>
            <p className="m-0">
              <a href={`mailto:${SITE.contact}`} className="text-gold-400 underline underline-offset-4 hover:text-onfill">
                {SITE.contact}
              </a>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:items-end">
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-onfill/70 hover:text-onfill">
                {l.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="ZAOstock on social media" className="flex flex-wrap gap-5">
            {SOCIALS.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-onfill/70 hover:text-onfill"
              >
                {s.platform}
              </a>
            ))}
            {ellsworthUrl ? (
              <a
                href={ellsworthUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join ZAO Ellsworth, the local chapter, on Facebook"
                className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-onfill/70 hover:text-onfill"
              >
                ZAO Ellsworth
              </a>
            ) : null}
          </nav>
        </div>
      </div>
      <div className="wrap mt-4 text-xs"><a href="https://context.thezao.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 text-onfill/70 hover:text-onfill">Context boxes: context.thezao.com</a></div>
    </footer>
  );
}
