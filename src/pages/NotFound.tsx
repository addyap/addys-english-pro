import React, { useEffect } from 'react';
import { useLocation, Link } from "react-router-dom";
import { Home, BookOpen, Laptop, Target, Mail } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { RoundelBadge3D } from '@/components/site/RoundelBadge3D';
import { trackEvent } from '@/lib/analytics';

type RecoveryAction = {
  href: string;
  label: string;
  icon: typeof Home;
  variant: 'default' | 'outline' | 'ghost';
  /** Forwarded apps (e.g. /listening) are served by another project, so they need a
      real page load, not a client-side <Link>. */
  external?: boolean;
};

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  // Mirrors the routes on the static public/404.html.
  const recoveryActions: RecoveryAction[] = [
    { href: '/', label: 'Accueil', icon: Home, variant: 'default' },
    { href: '/offres-de-formation', label: "Formations d'anglais", icon: BookOpen, variant: 'outline' },
    { href: '/cours-anglais-a-distance', label: 'Cours à distance', icon: Laptop, variant: 'outline' },
    { href: '/test-de-positionnement', label: 'Test de niveau', icon: Target, variant: 'outline' },
    { href: '/contact', label: 'Me contacter', icon: Mail, variant: 'ghost' },
  ];

  const onPick = (a: RecoveryAction) =>
    trackEvent('404_cta_click', {
      source: 'not_found_page',
      from: location.pathname,
      target: a.href,
      label: a.label,
    });

  return (
    <>
      <SEOHead
        title="Page introuvable — 404 | Antony Addy"
        description="Cette page n'existe pas ou a été déplacée. Retrouvez les formations d'anglais d'Antony Addy, le test de niveau gratuit, ou contactez-le directement."
        noIndex={true}
      />

      <section className="tone-paper section">
        <div className="container-narrow text-center">
          <RoundelBadge3D alt="" className="mx-auto mb-6 w-28 drop-shadow-xl sm:w-36" />
          <p className="eyebrow justify-center">Erreur 404 · Page introuvable</p>
          <h1 className="display mt-5">Mind the <span className="text-red">gap.</span></h1>
          <p className="lede mx-auto mt-6 max-w-md">
            Cette page n'existe pas ou a été déplacée. Choisissez l'une des options ci-dessous pour continuer.
          </p>
          <ul className="mx-auto mt-10 grid max-w-lg gap-3 sm:grid-cols-2">
            {recoveryActions.map((a) => {
              const cls = `btn w-full ${a.variant === 'default' ? 'btn-dark' : 'btn-outline'}`;
              const inner = <><a.icon className="h-4 w-4" aria-hidden="true" />{a.label}</>;
              return (
                <li key={a.href} className={a.variant === 'ghost' ? 'sm:col-span-2' : ''}>
                  {a.external
                    ? <a href={a.href} onClick={() => onPick(a)} className={cls}>{inner}</a>
                    : <Link to={a.href} onClick={() => onPick(a)} className={cls}>{inner}</Link>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
};

export default NotFound;
