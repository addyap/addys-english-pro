import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Eyebrow } from './primitives';
import { useWhatsAppLink } from '@/hooks/useWhatsAppLink';
import { trackEvent } from '@/lib/analytics';

/*
 * The closing band on every page that sells something: same words, same two
 * ways to reach Antony, same place. "Terminus" of the line.
 */
export const CtaBand: React.FC<{
  page: string;
  title?: React.ReactNode;
  lede?: React.ReactNode;
  contactHref?: string;
  contactLabel?: string;
  showTest?: boolean;
}> = ({
  page,
  title = <>Mind the gap.<br />Parlons de votre anglais.</>,
  lede = "Dites-moi où vous en êtes et où vous voulez aller. Je vous réponds sous 24 h ouvrées avec une proposition adaptée.",
  contactHref = '/contact?sujet=anglais',
  contactLabel = 'Parler de ma formation',
  showTest = true,
}) => {
  const whatsappLink = useWhatsAppLink('anglais');
  return (
    <section className="tone-ink relative overflow-hidden section" aria-labelledby="cta-band-title">
      {/* The line runs off the edge of the page: a red rail with the terminus roundel. */}
      <span className="pointer-events-none absolute left-0 right-0 top-0 h-1 bg-[hsl(var(--red))]" aria-hidden="true" />
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          <Eyebrow>Premier échange gratuit</Eyebrow>
          <h2 id="cta-band-title" className="h2 mt-4">{title}</h2>
          <p className="lede mt-5">{lede}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to={contactHref}
              className="btn btn-primary btn-lg"
              onClick={() => trackEvent('cta_band_contact_click', { page, target: contactHref })}
            >
              {contactLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-light btn-lg"
              onClick={() => trackEvent('whatsapp_cta_click', { page, location: 'cta-band', target: whatsappLink, prefilled: true })}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </a>
          </div>
          <p className="mt-5 text-sm body-muted">
            Sans engagement · Réponse sous 24 h ouvrées
            {showTest && (
              <>
                {' · '}
                <Link to="/test-de-positionnement" className="text-link text-white">Tester mon niveau d'abord</Link>
              </>
            )}
          </p>
        </div>
        <img
          src="/brand/antony-addy-formations-roundel-320.webp"
          srcSet="/brand/antony-addy-formations-roundel-240.webp 240w, /brand/antony-addy-formations-roundel-320.webp 320w"
          sizes="200px"
          alt=""
          width={320}
          height={365}
          loading="lazy"
          decoding="async"
          className="hidden w-44 opacity-95 lg:block"
        />
      </div>
    </section>
  );
};

export default CtaBand;
