import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';

/*
 * Layout primitives for every page. Keep pages to these and the component
 * classes in index.css (.btn, .card, .chip, .eyebrow, .faq, .line-steps…), so
 * the site reads as one system.
 */

type Tone = 'paper' | 'sand' | 'white' | 'ink';

export const Section: React.FC<{
  tone?: Tone;
  size?: 'md' | 'sm';
  width?: 'site' | 'narrow';
  className?: string;
  innerClassName?: string;
  id?: string;
  children: React.ReactNode;
  'aria-labelledby'?: string;
  'aria-label'?: string;
}> = ({ tone = 'paper', size = 'md', width = 'site', className = '', innerClassName = '', id, children, ...aria }) => (
  <section id={id} className={`${size === 'sm' ? 'section-sm' : 'section'} tone-${tone} ${className}`} {...aria}>
    <div className={`${width === 'narrow' ? 'container-narrow' : 'container-site'} ${innerClassName}`}>{children}</div>
  </section>
);

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`eyebrow ${className}`}>{children}</p>
);

/** Eyebrow + h2 + optional lede (+ optional action aligned right on wide screens). */
export const SectionHeader: React.FC<{
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  id?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  as?: 'h2' | 'h3';
  className?: string;
}> = ({ eyebrow, title, lede, id, align = 'left', action, as: H = 'h2', className = '' }) => {
  const centered = align === 'center';
  return (
    <Reveal className={`mb-10 sm:mb-12 ${action ? 'flex flex-col gap-6 md:flex-row md:items-end md:justify-between' : ''} ${className}`}>
      <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
        {eyebrow && <Eyebrow className={centered ? 'justify-center' : ''}>{eyebrow}</Eyebrow>}
        <H id={id} className={`h2 ${eyebrow ? 'mt-3' : ''}`}>{title}</H>
        {lede && <p className="lede mt-4">{lede}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
};

/** Internal link styled as an arrow link. */
export const ArrowLink: React.FC<{ to: string; children: React.ReactNode; className?: string; onClick?: () => void }> = ({ to, children, className = '', onClick }) => (
  <Link to={to} className={`link-arrow ${className}`} onClick={onClick}>
    {children} <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </Link>
);

/** Ticked benefit list. */
export const CheckList: React.FC<{ items: React.ReactNode[]; className?: string; columns?: 1 | 2 }> = ({ items, className = '', columns = 1 }) => (
  <ul className={`grid gap-x-8 gap-y-4 ${columns === 2 ? 'sm:grid-cols-2' : ''} ${className}`}>
    {items.map((item, i) => (
      <li key={i} className="flex items-start gap-3">
        <span className="mt-[.45rem] h-2.5 w-2.5 shrink-0 rounded-full border-[2.5px] border-[hsl(var(--red))]" aria-hidden="true" />
        <span className="leading-relaxed">{item}</span>
      </li>
    ))}
  </ul>
);

/** Native <details> FAQ list: accessible and works without JavaScript. */
export const FaqList: React.FC<{ items: { q: string; a: React.ReactNode }[]; className?: string }> = ({ items, className = '' }) => (
  <div className={`faq ${className}`}>
    {items.map((f) => (
      <details key={f.q}>
        <summary>{f.q}</summary>
        <div>{typeof f.a === 'string' ? <p>{f.a}</p> : f.a}</div>
      </details>
    ))}
  </div>
);

/** A labelled fact grid (dl). */
export const FactGrid: React.FC<{ items: { label: string; value: React.ReactNode }[]; columns?: 2 | 3; className?: string }> = ({ items, columns = 3, className = '' }) => (
  <dl className={`grid gap-x-8 gap-y-6 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''} [overflow-wrap:anywhere] [&>*]:min-w-0 ${className}`}>
    {items.map((item) => (
      <div key={item.label} className="border-t border-[hsl(var(--ink)/.12)] pt-4">
        <dt className="text-xs font-semibold uppercase tracking-[.12em] text-red">{item.label}</dt>
        <dd className="mt-2 leading-relaxed text-ink">{item.value}</dd>
      </div>
    ))}
  </dl>
);
