import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Section, Badge } from '@/components/poster';
import { truncateAtWord, twitterCard } from '@/lib/meta';
import { GENERAL_PERFORMERS, getGeneralPerformer } from '@/content/performers-general';
import { PerformerProfile } from '../../2027/artist/[slug]/PerformerProfile';

// /performer/<slug>: a performer's own page with no festival edition on it.
// Same layout as /2027/artist/<slug>. Every act here played ZAOstock 2026.

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return GENERAL_PERFORMERS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getGeneralPerformer(slug);
  if (!p) return { title: 'Artist not found' };
  const title = p.tagline ? `${p.name}, ${p.tagline}` : p.name;
  const description = truncateAtWord(p.bio ?? p.inTheirWords[0]?.text ?? title, 160);
  const photo = p.photos[0];
  const images = photo ? [{ url: photo.src, width: photo.width, height: photo.height, alt: photo.alt }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/performer/${p.slug}` },
    openGraph: {
      title,
      description,
      url: `https://zaostock.com/performer/${p.slug}`,
      type: 'profile',
      ...(images ? { images } : {}),
    },
    twitter: twitterCard(title, description, images),
  };
}

export default async function GeneralPerformerPage({ params }: Props) {
  const { slug } = await params;
  const p = getGeneralPerformer(slug);
  if (!p) notFound();

  return (
    <PerformerProfile
      p={p}
      path={`/performer/${p.slug}`}
      eyebrow="Performer"
      status={<Badge tone="gold">Played ZAOstock 2026</Badge>}
    >
      <Section>
        <nav aria-label="More performers" className="text-sm font-bold">
          <Link href="/artists" className="text-ink-950 underline hover:no-underline">
            &larr; ZAOstock artists
          </Link>
        </nav>
      </Section>
    </PerformerProfile>
  );
}
