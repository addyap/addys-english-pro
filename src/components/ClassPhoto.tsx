import React from 'react';
import { Reveal } from '@/components/motion/Reveal';

/**
 * A real group photo from a finished course. Unlike the Pexels illustrations
 * used in page heroes, this is an actual class, so it is credited as such.
 * Individuals are deliberately not named.
 */
interface ClassPhotoProps {
  heading?: string;
  className?: string;
}

export const ClassPhoto: React.FC<ClassPhotoProps> = ({
  heading = 'Derrière les avis, des personnes',
  className = '',
}) => (
  <Reveal as="figure" variant="scale" className={`class-photo ${className}`}>
    <div className="class-photo__frame">
      <img
        src="/photos/groupe-capg-grasse-2026-1600.webp"
        srcSet="/photos/groupe-capg-grasse-2026-600.webp 600w, /photos/groupe-capg-grasse-2026-800.webp 800w, /photos/groupe-capg-grasse-2026-1600.webp 1600w"
        sizes="(max-width: 1120px) 100vw, 1088px"
        width={1600}
        height={913}
        loading="lazy"
        decoding="async"
        alt="Onze participants souriants posent en groupe devant une haie de palmiers et de lierre, à l'issue de leur formation d'anglais professionnel à la CAPG, à Grasse."
      />
    </div>
    <figcaption className="class-photo__caption">
      <span className="class-photo__kicker">Fin de formation · novembre 2026</span>
      <strong className="class-photo__heading font-heading">{heading}</strong>
      <span className="class-photo__text">
        Le groupe d'agents de la CAPG, à Grasse, le jour où ils ont terminé leur formation
        d'anglais professionnel, menée en partenariat avec{' '}
        <a
          href="https://www.itec06.fr/"
          target="_blank"
          rel="noopener noreferrer"
          className="class-photo__link"
        >
          l'Association ITEC
        </a>
        . Une vraie photo de groupe, pas une image d'illustration.
      </span>
    </figcaption>
  </Reveal>
);

export default ClassPhoto;
