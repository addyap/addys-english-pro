import React from 'react';
import { featuredTestimonials, type Testimonial } from '@/data/testimonials';

/* LinkedIn recommendations: no stars, no "vérifié" claim (art. L.111-7-2
   C. conso.). See src/pages/Testimonials.tsx. */

export const QuoteCard: React.FC<{ t: Testimonial; large?: boolean }> = ({ t, large = false }) => (
  <figure className="card card-pad flex h-full flex-col">
    <span className="font-heading text-5xl leading-none text-red" aria-hidden="true">“</span>
    <blockquote className={`mt-2 flex-1 text-ink ${large ? 'font-heading text-xl leading-snug sm:text-2xl' : 'leading-relaxed'}`}>
      {t.quote}
    </blockquote>
    <figcaption className="mt-5 border-t border-[hsl(var(--ink)/.1)] pt-4">
      <span className="block font-semibold text-ink">{t.name}</span>
      <span className="mt-0.5 block text-sm body-muted">{t.role}</span>
    </figcaption>
  </figure>
);

/** A row of short recommendations, for landing pages. */
export const QuoteRow: React.FC<{ count?: number; exclude?: string[]; className?: string }> = ({ count = 3, exclude = [], className = '' }) => {
  // Prefer short quotes: a row of cards reads badly when one runs to 150 words.
  const items = featuredTestimonials
    .filter((t) => !exclude.includes(t.name))
    .slice()
    .sort((a, b) => a.quote.length - b.quote.length)
    .slice(0, count);
  return (
    <div className={`grid gap-5 ${count >= 3 ? 'md:grid-cols-3' : count === 2 ? 'md:grid-cols-2' : ''} ${className}`}>
      {items.map((t) => <QuoteCard key={t.name} t={t} />)}
    </div>
  );
};

export default QuoteRow;
