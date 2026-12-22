import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteShell, Section, Eyebrow, Badge, Card, Button } from '@/components/poster';
import { NEXT_EDITION } from '@/content/festival';
import { OG_IMAGE, twitterCard } from '@/lib/meta';
import { PERFORMERS_2027 } from '@/content/performers-2027';

// /2027/artists: the ZAOstock 2027 performer directory, one card per act in
// PERFORMERS_2027. The 2026 bill stays on /artists, which links here.

const description = `${NEXT_EDITION.name} performer profiles. ${NEXT_EDITION.dateLabel}. ${NEXT_EDITION.place}.`;

export const metadata: Metadata = {
  title: { absolute: `${NEXT_EDITION.name} performers` },
  description,
  alternates: { canonical: '/2027/artists' },
  openGraph: {
    title: `Performers · ${NEXT_EDITION.name}`,
    description,
    url: 'https://zaostock.com/2027/artists',
    images: [OG_IMAGE],
    type: 'website',
  },
  twitter: twitterCard(`Performers · ${NEXT_EDITION.name}`, description),
};

export default function Artists2027Page() {
  return (
    <SiteShell>
      <Section first className="pt-12 sm:pt-16">
        <div className="max-w-[760px]">
          <Eyebrow tone="denim">{NEXT_EDITION.name} &middot; {NEXT_EDITION.dateLabel}</Eyebrow>
          <h1 className="font-display font-normal text-[2.75rem] leading-[1.05] tracking-[-0.01em] sm:text-h1 mt-3 mb-4">
            The 2027 performers.
          </h1>
          <p className="text-lg text-ink-secondary measure m-0">
            Acts are added here as they are announced. {NEXT_EDITION.place}, and set times come later.
          </p>
        </div>
      </Section>

      <Section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {PERFORMERS_2027.map((p) => {
            const photo = p.photos[0];
            return (
              <Card key={p.slug} className="flex flex-col p-0 hover:border-gold-500/80 transition-colors">
                {photo ? (
                  <Image
                    src={photo.src}
                    width={photo.width}
                    height={photo.height}
                    alt={photo.alt}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="block w-full aspect-square object-cover"
                  />
                ) : null}
                <div className="p-6 flex flex-col gap-3">
                  <Badge tone="outline" className="self-start">{NEXT_EDITION.name}</Badge>
                  <h2 className="font-display text-2xl font-bold text-ink-950 m-0">{p.name}</h2>
                  {p.tagline ? <p className="text-sm text-ink-secondary m-0">{p.tagline}</p> : null}
                  <Link
                    href={`/2027/artist/${p.slug}`}
                    className="font-sans text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700 inline-flex items-center gap-1.5"
                  >
                    View artist profile &rarr;
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap gap-3">
          <Button href="/artists" variant="secondary" size="sm">
            The 2026 lineup
          </Button>
          <Button href="/musicians" variant="ghost" size="sm">
            Musicians: play ZAOstock
          </Button>
        </div>
      </Section>
    </SiteShell>
  );
}
