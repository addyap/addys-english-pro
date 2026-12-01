import React from 'react';
import { Eyebrow } from './primitives';

/** Same frame for Mentions légales, Confidentialité and CGV. */
export const LegalShell: React.FC<{ title: string; version: React.ReactNode; children: React.ReactNode }> = ({ title, version, children }) => (
  <>
    <header className="tone-paper border-b border-ink/10">
      <div className="container-narrow py-12 sm:py-16">
        <Eyebrow>Informations légales</Eyebrow>
        <h1 className="h1 mt-4">{title}</h1>
        <p className="mt-4 text-sm body-muted">{version}</p>
      </div>
    </header>
    <div className="tone-white">
      <div className="container-narrow py-12 sm:py-16">
        <div className="prose max-w-none text-[hsl(var(--ink-soft))] prose-headings:font-heading prose-headings:tracking-tight prose-headings:text-ink prose-strong:text-ink prose-a:text-[hsl(var(--red-deep))] prose-li:marker:text-signal">
          {children}
        </div>
      </div>
    </div>
  </>
);

export default LegalShell;
