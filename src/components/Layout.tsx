import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { t } from '@/i18n';
import { MessageCircle, Menu, X, ChevronDown, ExternalLink, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';
import { FORMATIONS, opensNewTab } from '@/data/formations';
import { MY_TOOLS, toolHref, toolOpensNewTab } from '@/data/platforms';
import { ScrollProgressBar } from '@/components/Effects';
import RemembranceBanner from '@/components/RemembranceBanner';
import PhoneNumber from '@/components/PhoneNumber';
import ChristmasTheme from '@/components/ChristmasTheme'; // TEMPORARY: remove after the holidays
import Breadcrumbs from '@/components/Breadcrumbs';
import VoiceAssistant from '@/components/VoiceAssistant';
import { trackEvent } from '@/lib/analytics';
import { useWhatsAppLink } from '@/hooks/useWhatsAppLink';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { INSTAGRAM_URL } from '@/data/instagram';

interface LayoutProps {
  children: React.ReactNode;
  breadcrumbTitle?: string;
  breadcrumbSection?: { label: string; path: string };
}

const FORMATION_LINKS = [
  { name: 'Toutes les formations', href: '/offres-de-formation', desc: 'Programmes, modalités et tarifs' },
  { name: 'Cours en petit groupe', href: '/cours-anglais-petit-groupe', desc: 'Fréjus et Saint-Raphaël, dès janvier 2027' },
  { name: 'Cours à distance', href: '/cours-anglais-a-distance', desc: "En visio, partout en France" },
];

const AUDIENCE_LINKS = [
  { name: 'Entreprises', href: '/anglais-entreprise' },
  { name: 'Cadres & dirigeants', href: '/anglais-cadres' },
  { name: 'Particuliers', href: '/anglais-particuliers' },
  { name: 'Étudiants', href: '/anglais-etudiants' },
  { name: 'Nautisme & yachting', href: '/anglais-nautisme-yachting' },
  { name: 'Hôtellerie & tourisme', href: '/anglais-hotellerie-tourisme' },
];

const RESOURCE_LINKS = [
  { name: 'Test de positionnement', href: '/test-de-positionnement', desc: 'Votre niveau, de A1 à C1, en 20 minutes' },
  { name: 'Plateformes Fluentory', href: '/ressources-en-ligne', desc: "Pour pratiquer entre deux séances" },
  { name: 'Blog', href: '/blog', desc: 'Conseils et anglais professionnel' },
];

const CITY_LINKS = [
  { name: 'Fréjus · Saint-Raphaël', href: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Cannes', href: '/cours-anglais-cannes' },
  { name: 'Antibes', href: '/cours-anglais-antibes' },
  { name: 'Nice', href: '/cours-anglais-nice' },
  { name: 'Sophia Antipolis', href: '/cours-anglais-sophia-antipolis' },
];

const navItemClass = (active: boolean) =>
  `relative inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 text-[.9375rem] font-medium transition-colors ${
    active ? 'text-ink after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-[2px] after:rounded-full after:bg-[hsl(var(--red))]' : 'text-ink/80 hover:text-ink hover:bg-[hsl(var(--ink)/.05)]'
  }`;

/**
 * Desktop nav dropdown. Click to toggle (works the same for mouse, touch and
 * keyboard); closes on Escape, outside click and on choosing an item.
 */
const NavDropdown: React.FC<{
  label: string;
  active?: boolean;
  children: (close: () => void) => React.ReactNode;
}> = ({ label, active = false, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = React.useId();
  const close = React.useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('button')?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-controls={panelId}
        aria-expanded={open}
        className={`${navItemClass(active)} ${open ? 'bg-[hsl(var(--ink)/.05)]' : ''}`}
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={panelId} className="card absolute left-0 top-full z-dropdown mt-2 w-80 p-2 shadow-[var(--shadow-floating)]">
          {children(close)}
        </div>
      )}
    </div>
  );
};

const PanelLink: React.FC<{ to: string; title: string; desc?: string; active: boolean; onClick: () => void }> = ({ to, title, desc, active, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={`block rounded-xl px-3.5 py-2.5 transition-colors ${active ? 'bg-sand' : 'hover:bg-sand'}`}
  >
    <span className="block text-[.9375rem] font-semibold text-ink">{title}</span>
    {desc && <span className="mt-0.5 block text-[.8125rem] leading-snug body-muted">{desc}</span>}
  </Link>
);

const Layout = ({ children, breadcrumbTitle, breadcrumbSection }: LayoutProps) => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const whatsappLink = useWhatsAppLink();
  const year = new Date().getFullYear();

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // The open phone menu covers the page below the header. Make that page inert meanwhile, so
  // Tab (and a screen reader's swipe) can't wander into content hidden behind the menu.
  useEffect(() => {
    const header = headerRef.current;
    if (!menuOpen || !header?.parentElement) return;
    const behind = Array.from(header.parentElement.children).filter((el) => el !== header && !el.hasAttribute('inert'));
    behind.forEach((el) => el.setAttribute('inert', ''));
    // Widening past the `nav` breakpoint (tailwind.config) hides the menu by CSS: close it too.
    const wide = window.matchMedia('(min-width: 80em)');
    const onWide = () => { if (wide.matches) setMenuOpen(false); };
    wide.addEventListener('change', onWide);
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'));
      wide.removeEventListener('change', onWide);
    };
  }, [menuOpen]);

  const trackWA = (loc: string) => () =>
    trackEvent('whatsapp_cta_click', { page: 'Layout', target: whatsappLink, location: loc, prefilled: true });

  const isOn = (href: string) => location.pathname === href;
  const formationsActive =
    FORMATION_LINKS.some((f) => isOn(f.href)) || AUDIENCE_LINKS.some((a) => isOn(a.href)) || CITY_LINKS.some((c) => isOn(c.href));
  const resourcesActive = RESOURCE_LINKS.some((r) => location.pathname.startsWith(r.href));

  return (
    <div className="min-h-screen bg-background font-body">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-toast focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        Aller au contenu principal
      </a>
      <ScrollProgressBar />
      <RemembranceBanner />
      <ChristmasTheme />

      <header ref={headerRef} className="sticky top-0 z-header border-b border-[hsl(var(--ink)/.08)] bg-[hsl(var(--paper)/.92)] backdrop-blur-md">
        <div className="container-site flex min-h-[72px] items-center justify-between gap-6 lg:min-h-[80px]">
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="Antony Addy — Accueil">
            <img src="/brand/antony-addy-logo.svg" alt="Antony Addy" width="86" height="44" className="h-10 w-auto lg:h-11" />
            <span className="hidden border-l border-[hsl(var(--ink)/.15)] pl-3 text-[.75rem] font-medium leading-tight tracking-wide body-muted sm:block">
              Formations<br />en anglais
            </span>
          </Link>

          <nav className="hidden items-center gap-1 nav:flex" aria-label="Navigation principale">
            <NavDropdown label="Formations" active={formationsActive}>
              {(close) => (
                <>
                  {FORMATION_LINKS.map((f) => (
                    <PanelLink key={f.href} to={f.href} title={f.name} desc={f.desc} active={isOn(f.href)} onClick={close} />
                  ))}
                  <p className="mt-2 border-t border-[hsl(var(--ink)/.08)] px-3.5 pb-1 pt-3 text-[.6875rem] font-semibold uppercase tracking-[.12em] body-muted">
                    Pour qui
                  </p>
                  <div className="grid grid-cols-2">
                    {AUDIENCE_LINKS.map((a) => (
                      <PanelLink key={a.href} to={a.href} title={a.name} active={isOn(a.href)} onClick={close} />
                    ))}
                  </div>
                </>
              )}
            </NavDropdown>
            <NavDropdown label="Ressources" active={resourcesActive}>
              {(close) => (
                <>
                  {RESOURCE_LINKS.map((r) => (
                    <PanelLink key={r.href} to={r.href} title={r.name} desc={r.desc} active={location.pathname.startsWith(r.href)} onClick={close} />
                  ))}
                </>
              )}
            </NavDropdown>
            <Link to="/qui-je-suis" className={navItemClass(isOn('/qui-je-suis'))} aria-current={isOn('/qui-je-suis') ? 'page' : undefined}>
              {t('nav.about')}
            </Link>
            <Link to="/temoignages" className={navItemClass(isOn('/temoignages'))} aria-current={isOn('/temoignages') ? 'page' : undefined}>
              {t('nav.testimonials')}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackWA('header')}
              className="btn btn-whatsapp btn-sm !px-3 sm:!px-4"
              aria-label="WhatsApp (nouvel onglet)"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <Link
              to="/contact"
              className="btn btn-primary btn-sm hidden sm:inline-flex"
              aria-current={isOn('/contact') ? 'page' : undefined}
            >
              {t('nav.contact')}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(var(--ink)/.2)] text-ink hover:bg-[hsl(var(--ink)/.05)] nav:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-[hsl(var(--ink)/.08)] bg-paper nav:hidden"
          >
            <nav className="container-site grid gap-6 py-6 sm:grid-cols-2" aria-label="Navigation principale">
              {[
                { heading: 'Formations', links: [...FORMATION_LINKS, ...AUDIENCE_LINKS] },
                { heading: 'Ressources', links: RESOURCE_LINKS },
                { heading: 'À propos', links: [{ name: t('nav.home'), href: '/' }, { name: t('nav.about'), href: '/qui-je-suis' }, { name: t('nav.testimonials'), href: '/temoignages' }, { name: t('nav.contact'), href: '/contact' }] },
              ].map((group) => (
                <div key={group.heading}>
                  <p className="eyebrow mb-2">{group.heading}</p>
                  <ul>
                    {group.links.map((l) => (
                      <li key={l.href}>
                        <Link
                          to={l.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={isOn(l.href) ? 'page' : undefined}
                          className={`flex min-h-[48px] items-center border-b border-[hsl(var(--ink)/.06)] text-[1.0625rem] font-medium ${isOn(l.href) ? 'text-red' : 'text-ink'}`}
                        >
                          {l.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link to="/contact" className="btn btn-primary btn-lg sm:col-span-2" onClick={() => setMenuOpen(false)}>
                Parler de ma formation <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      <Breadcrumbs customTitle={breadcrumbTitle} customSection={breadcrumbSection} />

      <main id="main-content" className="min-w-0 overflow-x-clip">{children}</main>

      <footer className="site-footer bg-[hsl(230_52%_9%)] text-sm text-white/70">
        <div className="container-site py-14 sm:py-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 [overflow-wrap:anywhere] md:grid-cols-12 md:gap-10 [&>*]:min-w-0">
            <div className="col-span-2 md:col-span-12 lg:col-span-4">
              <Link to="/" aria-label="Antony Addy — Accueil" className="inline-block">
                <img src="/brand/antony-addy-logo-white.svg" alt="Antony Addy" width="125" height="64" loading="lazy" className="h-14 w-auto" />
              </Link>
              <p className="mt-5 max-w-sm leading-relaxed">{t('footer.tagline', { years: EXPERIENCE_FLOOR })}</p>
              <ul className="mt-4 grid max-w-sm gap-2.5 leading-snug">
                {[
                  ['Cours en présentiel', 'Fréjus, Saint-Raphaël et alentours'],
                  ['Centres de formation et écoles privées', 'de Toulon à Nice'],
                  ['Cours à distance', 'partout en France'],
                ].map(([what, where]) => (
                  <li key={what} className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--red-bright))]" aria-hidden="true" />
                    <span>{what}&nbsp;: <span className="inline-block text-white">{where}</span></span>
                  </li>
                ))}
              </ul>
            </div>

            <nav className="md:col-span-3 lg:col-span-2" aria-label="Formations">
              <h2 className="mb-4 font-heading text-base font-semibold text-white">Formations</h2>
              <ul className="space-y-2.5">
                <li><Link to="/offres-de-formation" className="hover:text-white">Toutes les formations</Link></li>
                {AUDIENCE_LINKS.map((a) => <li key={a.href}><Link to={a.href} className="hover:text-white">{a.name}</Link></li>)}
                <li><Link to="/cours-anglais-petit-groupe" className="hover:text-white">Petit groupe</Link></li>
                <li><Link to="/cours-anglais-a-distance" className="hover:text-white">À distance</Link></li>
              </ul>
            </nav>

            <nav className="md:col-span-3 lg:col-span-2" aria-label="Près de chez vous">
              <h2 className="mb-4 font-heading text-base font-semibold text-white">Près de chez vous</h2>
              <ul className="space-y-2.5">
                {CITY_LINKS.map((c) => <li key={c.href}><Link to={c.href} className="hover:text-white">{c.name}</Link></li>)}
              </ul>
            </nav>

            <nav className="md:col-span-3 lg:col-span-2" aria-label="Ressources">
              <h2 className="mb-4 font-heading text-base font-semibold text-white">Ressources</h2>
              <ul className="space-y-2.5">
                <li><Link to="/test-de-positionnement" className="hover:text-white">Test de niveau</Link></li>
                <li><Link to="/ressources-en-ligne" className="hover:text-white">Fluentory</Link></li>
                <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link to="/qui-je-suis" className="hover:text-white">Qui je suis</Link></li>
                <li><Link to="/temoignages" className="hover:text-white">Témoignages</Link></li>
              </ul>
            </nav>

            <div className="md:col-span-3 lg:col-span-2">
              <h2 className="mb-4 font-heading text-base font-semibold text-white">Contact</h2>
              <ul className="space-y-2.5">
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden="true" /><PhoneNumber location="footer" className="font-semibold text-white hover:underline" /></li>
                <li><a href="mailto:formations@antonyaddy.com" className="inline-flex items-center gap-2 hover:text-white"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />Email</a></li>
                <li><a href={whatsappLink} target="_blank" rel="noopener noreferrer" onClick={trackWA('footer')} className="inline-flex items-center gap-2 hover:text-white"><MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />WhatsApp</a></li>
                <li><a href="https://linkedin.com/in/antonyaddy" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">LinkedIn <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></li>
                <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('instagram_follow_click', { page: 'footer', location: 'footer' })} className="inline-flex items-center gap-2 hover:text-white">Instagram <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></li>
                <li><Link to="/contact" className="inline-flex items-center gap-1 font-semibold text-white hover:underline">Formulaire <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-6 text-[.8125rem]">
            <span className="text-white/50">Aussi&nbsp;:</span>
            {FORMATIONS.filter((f) => f.external).map((f) => (
              <a
                key={f.key}
                href={f.href}
                target={opensNewTab(f.href) ? '_blank' : undefined}
                rel={opensNewTab(f.href) ? 'noopener' : undefined}
                onClick={() => trackEvent('footer_formation_click', { formation: f.key, target: f.href })}
                className="inline-flex items-center gap-1 hover:text-white"
              >
                {f.navLabel}{opensNewTab(f.href) && <ExternalLink className="h-3 w-3" aria-hidden="true" />}
              </a>
            ))}
            {MY_TOOLS.map((p) => (
              <a
                key={p.name}
                href={toolHref(p)}
                target={toolOpensNewTab(p) ? '_blank' : undefined}
                rel={toolOpensNewTab(p) ? 'noopener' : undefined}
                onClick={() => trackEvent('footer_platform_click', { platform: p.name })}
                className="hover:text-white"
              >
                {p.name}
              </a>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-4 text-xs leading-relaxed text-white/55 md:flex-row md:justify-between">
            <div className="max-w-3xl space-y-1.5">
              {/* The HTML is prerendered, so after 1 January it still holds last
                  year until the next build. Without suppressHydrationWarning that
                  one mismatch makes React throw away and redraw the whole page. */}
              <p>© <span suppressHydrationWarning>{year}</span> Antony Addy · Déclaration d'activité n° 93830738883 auprès de la DREETS PACA. Cet enregistrement ne vaut pas agrément de l'État.</p>
              <p>Hébergeur : Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis · <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">vercel.com</a> · Site réalisé par <a href="https://thevitrine.fr/" target="_blank" rel="noopener" className="underline hover:text-white">The Vitrine</a></p>
            </div>
            <nav aria-label="Informations légales" className="flex shrink-0 flex-wrap gap-x-4 gap-y-2">
              <Link to="/mentions-legales" className="hover:text-white">Mentions légales</Link>
              <Link to="/politique-confidentialite" className="hover:text-white">Confidentialité</Link>
              <Link to="/cgv" className="hover:text-white">CGV</Link>
            </nav>
          </div>
        </div>
      </footer>

      <VoiceAssistant suppressed={menuOpen} />
    </div>
  );
};

export default Layout;
