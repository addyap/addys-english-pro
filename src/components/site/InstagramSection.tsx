import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Instagram, Layers, Play } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Section, SectionHeader } from '@/components/site/primitives';
import { trackEvent } from '@/lib/analytics';
import { INSTAGRAM_HANDLE, INSTAGRAM_POSTS, INSTAGRAM_URL } from '@/data/instagram';

/*
 * The Fluentory Instagram feed. Posts come from /api/instagram (latest posts,
 * images served from this domain); before it answers, or when it has nothing
 * (no token, `npm run dev`, an Instagram outage), the hand-picked posts in
 * src/data/instagram.ts are shown, and with none of those, a follow card.
 */

interface Post {
  url: string;
  image: string;
  alt: string;
  caption?: string;
  type?: 'image' | 'video' | 'carousel';
}

interface FeedPost {
  id: string;
  url: string;
  image: string;
  caption: string;
  type: 'image' | 'video' | 'carousel';
}

const altFor = (p: FeedPost) =>
  p.caption
    ? `${p.type === 'video' ? 'Reel' : 'Publication'} Instagram de @${INSTAGRAM_HANDLE} : ${p.caption}`
    : `${p.type === 'video' ? 'Reel' : 'Publication'} Instagram de @${INSTAGRAM_HANDLE}`;

// One request per page view, shared by every section on the page.
let feedRequest: Promise<Post[]> | null = null;
function loadFeed(): Promise<Post[]> {
  feedRequest ??= fetch('/api/instagram', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : { posts: [] }))
    .then((d: { posts?: FeedPost[] }) =>
      (d.posts ?? []).map((p) => ({ url: p.url, image: p.image, alt: altFor(p), caption: p.caption, type: p.type })),
    )
    .catch(() => []);
  return feedRequest;
}

const InstagramSection: React.FC<{
  page: string;
  tone?: 'paper' | 'sand' | 'white';
  limit?: number;
}> = ({ page, tone = 'white', limit = 6 }) => {
  const [feed, setFeed] = useState<Post[] | null>(null);

  useEffect(() => {
    let alive = true;
    loadFeed().then((posts) => alive && setFeed(posts));
    return () => { alive = false; };
  }, []);

  const posts: Post[] = (feed && feed.length > 0 ? feed : INSTAGRAM_POSTS).slice(0, limit);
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
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.url}>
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
                    {p.type === 'video' ? <Play className="h-4 w-4 fill-current" /> : p.type === 'carousel' ? <Layers className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </span>
                </span>
                {p.caption && <span className="mt-2 text-sm body-muted line-clamp-2">{p.caption}</span>}
                <span className="sr-only"> (Instagram, nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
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
