import React from 'react';

/**
 * Hero kicker for the English training pages: the "Antony Addy Formations"
 * roundel from the business card, above the page's own kicker label.
 */
export const EnglishBrandKicker: React.FC<{ label: React.ReactNode }> = ({ label }) => (
  <div className="english-brand-kicker">
    <img
      src="/brand/antony-addy-formations-roundel-160.webp"
      srcSet="/brand/antony-addy-formations-roundel-160.webp 1x, /brand/antony-addy-formations-roundel-320.webp 2x"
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
