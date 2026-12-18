import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteShell, Section, Eyebrow, Badge, Button, Card } from '@/components/poster';
import { NEXT_EDITION } from '@/content/festival';
import { truncateAtWord, twitterCard } from '@/lib/meta';
import {
  PERFORMERS_2027,
  getPerformer2027,
  performerJsonLd,
  type Performer2027,
} from '@/content/performers-2027';
import { PerformerEmbedFrame } from './PerformerEmbedFrame';

// /2027/artist/<slug>: the reusable ZAOstock 2027 performer profile. Every act
// in PERFORMERS_2027 gets one, built at deploy time. Asked by Zaal 2026-12-17
// (iman-desk #284). Facts come only from the data file; the date line is
// NEXT_EDITION's, never a date of the page's own.

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PERFORMERS_2027.map((p) => ({ slug: p.slug }));
}

function shareText(p: Performer2027): string {
  const own = p.bio ?? p.inTheirWords[0]?.text ?? '';
  const lead = `${p.name}, a ${NEXT_EDITION.name} performer.`;
  return truncateAtWord(own ? `${lead} ${own}` : lead, 160);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPerformer2027(slug);
  if (!p) return { title: 'Artist not found' };
  const description = shareText(p);
  const photo = p.photos[0];
  const images = photo ? [{ url: photo.src, width: photo.width, height: photo.height, alt: photo.alt }] : undefined;
  return {
    // `absolute` skips the root "%s | ZAOstock" template (see /artist/[slug]).
    title: { absolute: `${p.name} at ${NEXT_EDITION.name}` },
    description,
    alternates: { canonical: `/2027/artist/${p.slug}` },
    openGraph: {
      title: `${p.name} | ${NEXT_EDITION.name}`,
      description,
      url: `https://zaostock.com/2027/artist/${p.slug}`,
      type: 'profile',
      ...(images ? { images } : {}),
    },
    twitter: twitterCard(`${p.name} | ${NEXT_EDITION.name}`, description, images),
  };
}

export default async function Performer2027Page({ params }: Props) {
  const { slug } = await params;
  const p = getPerformer2027(slug);
  if (!p) notFound();

  const [lead, ...more] = p.photos;
  const index = PERFORMERS_2027.findIndex((x) => x.slug === p.slug);
  const next = PERFORMERS_2027.length > 1 ? PERFORMERS_2027[(index + 1) % PERFORMERS_2027.length] : null;

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(performerJsonLd(p)).replace(/</g, '\\u003c') }}
      />
      <Section first className="pt-10 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          {lead ? (
            <figure className="m-0">
              <div className="overflow-hidden rounded-[14px] border-[1.5px] border-gold-500/60 shadow-hard bg-paper-200">
                <Image
                  src={lead.src}
                  width={lead.width}
                  height={lead.height}
                  alt={lead.alt}
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="block w-full h-auto"
                />
              </div>
              <figcaption className="mt-2 text-xs text-ink-muted">Photo: {lead.source}</figcaption>
            </figure>
          ) : null}

          <div className="min-w-0">
            <Eyebrow tone="denim">{NEXT_EDITION.name} &middot; Performer</Eyebrow>
            <h1 className="font-display font-normal text-[2.75rem] leading-[1.05] tracking-[-0.01em] sm:text-h1 mt-3 mb-3">
              {p.name}
            </h1>
            {p.tagline ? <p className="text-lg text-ink-secondary measure m-0">{p.tagline}</p> : null}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Badge tone="gold">{NEXT_EDITION.dateLabel}</Badge>
              <span className="text-sm text-ink-muted">
                {NEXT_EDITION.place}. Set times are not announced yet.
              </span>
            </div>

            {p.bio ? (
              <p className="mt-6 text-base text-ink-950 measure">{p.bio}</p>
            ) : null}

            {p.inTheirWords.length > 0 ? (
              <div className="mt-6 space-y-4">
                <Eyebrow>In {p.name}&apos;s words</Eyebrow>
                {p.inTheirWords.map((q) => (
                  <blockquote key={q.url} className="m-0 border-l-4 border-gold-400 pl-4">
                    <p className="m-0 text-base text-ink-950 measure">{q.text}</p>
                    <footer className="mt-1 text-xs text-ink-muted">
                      <a href={q.url} target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">
                        {q.source}
                      </a>
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : null}

            <nav aria-label={`${p.name} links`} className="mt-6 flex flex-wrap gap-2">
              {p.links.map((l) => (
                <Button key={l.url} href={l.url} external variant="secondary" size="sm">
                  {l.label}
                </Button>
              ))}
            </nav>
          </div>
        </div>
      </Section>

      {p.featured ? (
        <Section>
          <Card>
            <Eyebrow className="mb-3">Listen</Eyebrow>
            <PerformerEmbedFrame embed={p.featured} />
          </Card>
        </Section>
      ) : null}

      {p.releases.length > 0 ? (
        <Section>
          <h2 className="font-display text-3xl font-normal text-ink-950 mb-4">Featured releases</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
            {p.releases.map((r) => (
              <Card key={r.url} className="flex flex-col gap-3">
                <h3 className="font-display text-xl font-bold text-ink-950 m-0">{r.title}</h3>
                {r.embed ? <PerformerEmbedFrame embed={r.embed} /> : null}
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700"
                >
                  Open it &rarr;
                </a>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {more.length > 0 ? (
        <Section>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {more.map((ph) => (
              <figure key={ph.src} className="m-0">
                <div className="overflow-hidden rounded-[14px] border-[1.5px] border-gold-500/60 bg-paper-200">
                  <Image
                    src={ph.src}
                    width={ph.width}
                    height={ph.height}
                    alt={ph.alt}
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="block w-full h-auto"
                  />
                </div>
                <figcaption className="mt-2 text-xs text-ink-muted">Photo: {ph.source}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ) : null}

      <Section>
        <nav aria-label="2027 performers" className="flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
          <Link href="/2027/artists" className="text-ink-950 underline hover:no-underline">
            &larr; All {NEXT_EDITION.name} performers
          </Link>
          {next ? (
            <Link href={`/2027/artist/${next.slug}`} className="text-ink-950 underline hover:no-underline">
              Next: {next.name} &rarr;
            </Link>
          ) : null}
        </nav>
      </Section>
    </SiteShell>
  );
}
