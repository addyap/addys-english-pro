import React from 'react';

/**
 * Hero kicker for the English training pages: the "Antony Addy Formations"
 * roundel from the business card, above the page's own kicker label.
 */
export const EnglishBrandKicker: React.FC<{
  label: React.ReactNode;
  /** "dark" for heroes on a navy background (light text). */
  tone?: 'light' | 'dark';
}> = ({ label, tone = 'light' }) => (
  <div className={`english-brand-kicker${tone === 'dark' ? ' english-brand-kicker--dark' : ''}`}>
    <img
      src="/brand/antony-addy-formations-roundel-160.webp"
      srcSet="/brand/antony-addy-formations-roundel-160.webp 160w, /brand/antony-addy-formations-roundel-240.webp 240w"
      sizes="64px"
      alt=""
      width={160}
      height={183}
      decoding="async"
    />
    <div>
      <strong className="font-heading">Antony Addy Formations</strong>
      <span className="inner-kicker">{label}</span>
    </div>
  </div>
);

export default EnglishBrandKicker;
