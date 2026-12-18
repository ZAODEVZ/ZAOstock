import { embedSrc, embedHeight, type PerformerEmbed } from '@/content/performers-2027';

// One player for a 2027 performer page. YouTube sits in a 16:9 box; Spotify at
// its own player height. Hosts are on next.config.ts frame-src, checked by
// src/content/csp-frame-src.test.ts through performers-2027.test.ts.
export function PerformerEmbedFrame({ embed }: { embed: PerformerEmbed }) {
  const height = embedHeight(embed);
  if (height === null) {
    return (
      <div className="relative w-full overflow-hidden rounded-[10px] bg-ink-950" style={{ aspectRatio: '16 / 9' }}>
        <iframe
          src={embedSrc(embed)}
          title={embed.title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }
  return (
    <iframe
      src={embedSrc(embed)}
      title={embed.title}
      loading="lazy"
      height={height}
      allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      className="block w-full rounded-[12px] border-0"
    />
  );
}
