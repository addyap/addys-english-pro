import React from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { Reveal, RevealStagger } from '@/components/motion/Reveal';
import { Section, SectionHeader } from '@/components/site/primitives';
import { trackEvent } from '@/lib/analytics';
import { INSTAGRAM_HANDLE, INSTAGRAM_POSTS, INSTAGRAM_URL } from '@/data/instagram';

/*
 * Curated Instagram posts (src/data/instagram.ts), served from this site.
 * With no posts yet, it falls back to a single follow card.
 */
const InstagramSection: React.FC<{
  page: string;
  tone?: 'paper' | 'sand' | 'white';
  limit?: number;
}> = ({ page, tone = 'white', limit = 6 }) => {
  const posts = INSTAGRAM_POSTS.slice(0, limit);
  const id = `${page}-instagram`;
  const follow = (location: string) => () => trackEvent('instagram_follow_click', { page, location });

  const followButton = (
    <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline" onClick={follow('header')}>
      <Instagram className="h-4 w-4" aria-hidden="true" /> @{INSTAGRAM_HANDLE}
    </a>
  );

  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeader
        id={id}
        eyebrow="Instagram · Fluentory"
        title="Un peu d’anglais dans votre fil"
        lede="Les contenus Fluentory en format court, à suivre sur Instagram entre deux séances."
        action={posts.length > 0 ? followButton : undefined}
      />

      {posts.length > 0 ? (
        <RevealStagger as="ul" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <Reveal as="li" key={p.url}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                onClick={() => trackEvent('instagram_post_click', { page, post: p.url })}
              >
                <span className="photo relative block aspect-square shadow-[var(--shadow-card)]">
                  <img
                    src={p.image}
                    alt={p.alt}
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
                {p.caption && <span className="mt-2 block text-sm body-muted line-clamp-2">{p.caption}</span>}
                <span className="sr-only"> (Instagram, nouvel onglet)</span>
              </a>
            </Reveal>
          ))}
        </RevealStagger>
      ) : (
        <Reveal className="card flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-signal/10 text-red">
              <Instagram className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="h3">@{INSTAGRAM_HANDLE}</p>
              <p className="mt-1 body-muted">Retrouvez Fluentory sur Instagram.</p>
            </div>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-dark shrink-0" onClick={follow('card')}>
            Suivre sur Instagram <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </Reveal>
      )}
    </Section>
  );
};

export default InstagramSection;
