import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Section, Badge } from '@/components/poster';
import { NEXT_EDITION } from '@/content/festival';
import { truncateAtWord, twitterCard } from '@/lib/meta';
import {
  PERFORMERS_2027,
  getPerformer2027,
  type Performer2027,
} from '@/content/performers-2027';
import { PerformerProfile } from './PerformerProfile';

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

  const index = PERFORMERS_2027.findIndex((x) => x.slug === p.slug);
  const next = PERFORMERS_2027.length > 1 ? PERFORMERS_2027[(index + 1) % PERFORMERS_2027.length] : null;

  return (
    <PerformerProfile
      p={p}
      path={`/2027/artist/${p.slug}`}
      eyebrow={<>{NEXT_EDITION.name} &middot; Performer</>}
      status={
        <>
          <Badge tone="gold">{NEXT_EDITION.dateLabel}</Badge>
          <span className="text-sm text-ink-muted">
            {NEXT_EDITION.place}. Set times are not announced yet.
          </span>
        </>
      }
    >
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
    </PerformerProfile>
  );
}
