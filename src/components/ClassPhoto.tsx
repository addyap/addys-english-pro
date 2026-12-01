import React from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { Eyebrow } from '@/components/site/primitives';

/**
 * A real group photo from a finished course, credited as such. Individuals are
 * deliberately not named.
 */
interface ClassPhotoProps {
  heading?: string;
  className?: string;
}

export const ClassPhoto: React.FC<ClassPhotoProps> = ({
  heading = 'Derrière les avis, des personnes',
  className = '',
}) => (
  <Reveal as="figure" variant="scale" className={`grid items-center gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12 ${className}`}>
    <div className="photo aspect-[1600/913] shadow-[var(--shadow-floating)]">
      <img
        src="/photos/groupe-capg-grasse-2026-1600.webp"
        srcSet="/photos/groupe-capg-grasse-2026-600.webp 600w, /photos/groupe-capg-grasse-2026-800.webp 800w, /photos/groupe-capg-grasse-2026-1600.webp 1600w"
        sizes="(max-width: 1023px) 92vw, 660px"
        width={1600}
        height={913}
        loading="lazy"
        decoding="async"
        alt="Onze participants souriants posent en groupe devant une haie de palmiers et de lierre, à l'issue de leur formation d'anglais professionnel à la CAPG, à Grasse."
      />
    </div>
    <figcaption>
      <Eyebrow>Fin de formation · novembre 2026</Eyebrow>
      <strong className="h3 mt-3 block font-heading text-ink">{heading}</strong>
      <span className="mt-3 block leading-relaxed body-muted">
        Le groupe d'agents de la CAPG, à Grasse, le jour où ils ont terminé leur formation
        d'anglais professionnel, menée en partenariat avec{' '}
        <a href="https://www.itec06.fr/" target="_blank" rel="noopener noreferrer" className="text-link text-ink">
          l'Association ITEC
        </a>
        . Une vraie photo de groupe, pas une image d'illustration.
      </span>
    </figcaption>
  </Reveal>
);

export default ClassPhoto;
