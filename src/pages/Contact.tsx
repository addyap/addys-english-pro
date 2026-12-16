import React, { useEffect, useState } from 'react';
import PhoneNumber from '@/components/PhoneNumber';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, Mail, Phone, MapPin, Clock, CheckCircle2, AlertCircle, Loader2, Instagram, Facebook } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/data/instagram';
import { FACEBOOK_HANDLE, FACEBOOK_URL } from '@/data/facebook';
import { BUSINESS_EMAIL, BUSINESS_PHONE, BUSINESS_NODE } from '@/lib/seo/business';
import SEOHead from '../components/SEOHead';
import { trackFormSubmission, trackFormError, trackWhatsAppClick, trackEmailClick, trackEvent } from '@/lib/analytics';
import { useScrollTracking } from '@/hooks/useScrollTracking';
import { useWhatsAppLink } from '@/hooks/useWhatsAppLink';
import { PageHero } from '@/components/site/PageHero';
import AssistantLink from '@/components/AssistantLink';
import { solveFormChallenge, type PowSolution } from '@/lib/formPow';
import { CONTACT_SOURCES } from '@/data/contactSources';
import { FUNDING_LINE } from '@/data/funding';
import { GROUP_SESSIONS, describeGroup, placesLeft } from '@/data/groupSessions';

const trainingTitles = new Set([
  'Anglais général',
  'Anglais professionnel',
  'Anglais téléphonique et email',
  'Anglais spécialisé',
  'Préparation à une certification',
  'Préparation aux entretiens en anglais'
]);

// English training and a catch-all. Website projects go to The Vitrine (see
// the note under the choices). `value` is what reaches the notification
// email's subject line; `key` is what links use to pre-select it:
// /contact?sujet=anglais|ia.
// 'ia' is unlisted: this site is about English only, but ia.antonyaddy.com
// (a separate business) sends its visitors here with ?sujet=ia, so the AI
// subject is shown only to visitors who arrive that way (see UNLISTED_SUBJECTS).
const SUBJECTS = [
  {
    key: 'anglais',
    value: 'Anglais professionnel',
    label: 'Anglais',
    detail: 'Cours et formations',
    training: true,
    hints: [
      'Votre niveau actuel (ou votre score au test de positionnement)',
      'Votre objectif : réunions, présentations, entretien, certification…',
      'Pour vous ou une équipe, en présentiel (Fréjus, Saint-Raphaël et alentours) ou à distance partout en France',
    ],
    placeholder: "Ex. : je dois animer des réunions en anglais d'ici trois mois. Niveau intermédiaire, à distance de préférence.",
  },
  {
    key: 'ia',
    value: 'IA générative',
    label: 'IA générative',
    detail: 'Formations et ateliers',
    training: true,
    hints: [
      'Votre métier ou secteur, et ce que vous voulez y gagner',
      'Les outils déjà utilisés (ChatGPT, Copilot…), ou aucun',
      'Seul ou en équipe — et combien de personnes',
    ],
    placeholder: 'Ex. : équipe commerciale de six personnes, nous voulons utiliser ChatGPT pour nos emails et nos propositions.',
  },
  {
    key: 'autre',
    value: 'Autre',
    label: 'Autre demande',
    detail: 'Ou plusieurs à la fois',
    training: false,
    hints: [],
    placeholder: 'Décrivez votre besoin en quelques lignes…',
  },
] as const;

// Heading for visitors who arrive from a service-specific link, so the page
// acknowledges what they chose instead of restarting with the general offer.
// Subjects shown only when the visitor's link pre-selected them.
const UNLISTED_SUBJECTS = new Set<string>(['ia']);

const ARRIVAL_INTROS: Record<string, { title: string; lead: string }> = {
  anglais: {
    title: 'Votre projet de formation en anglais',
    lead: "Dites-moi en quelques lignes votre niveau, votre objectif et votre contexte. Je vous réponds sous 24 h ouvrées pour en discuter, puis je vous envoie une proposition adaptée.",
  },
  test: {
    title: 'Votre résultat au test de positionnement',
    lead: "Dites-moi votre objectif en quelques lignes : je vous confirme votre niveau, oral compris, et je vous propose un parcours adapté. Réponse sous 24 h ouvrées.",
  },
  sites: {
    title: 'Votre projet de site web',
    lead: "Quelques lignes suffisent pour commencer : votre activité, ce que le site doit faire, les langues de vos clients et votre échéance. Je vous réponds sous 24 h ouvrées.",
  },
  ia: {
    title: 'Votre projet de formation en IA générative',
    lead: "Dites-moi votre métier, vos outils actuels et ce que vous voulez y gagner. Je vous réponds sous 24 h ouvrées.",
  },
};

const Contact = () => {
  // One ContactPage (there used to be two), about the business the home page
  // declares, with its contact point (src/lib/seo/business.ts).
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": "https://www.antonyaddy.com/contact#page",
    "name": "Contact - Antony Addy",
    "description": "Contactez Antony Addy pour une formation en anglais, la création d'un site web ou d'un outil sur mesure",
    "url": "https://www.antonyaddy.com/contact",
    "inLanguage": "fr",
    "mainEntity": {
      ...BUSINESS_NODE,
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "email": BUSINESS_EMAIL,
        "telephone": BUSINESS_PHONE,
        "url": "https://www.antonyaddy.com/contact",
        "availableLanguage": ["French", "English"],
        "areaServed": "FR"
      }
    }
  };

  useScrollTracking('/contact');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [arrivalKey, setArrivalKey] = useState<string | null>(null);
  // Visitors sent by ia.antonyaddy.com get the AI WhatsApp message.
  const whatsappLink = useWhatsAppLink(arrivalKey === 'ia' ? 'ia' : 'default');

  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    sujet: '',
    message: '',
    connu: '', // Optional: how they found the site (src/data/contactSources.ts)
    honeypot: '' // Anti-spam field
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitErrorBanner, setSubmitErrorBanner] = useState<string | null>(null);
  const lastSubmitRef = React.useRef<number>(0);
  // How the message got there: real key presses (including mobile keyboards
  // and IME input) or a paste/drop. Scripts usually set the value in one go,
  // with neither. Only counts, never the keys themselves.
  const typingRef = React.useRef({ keys: 0, pasted: false });
  const MIN_SUBMIT_INTERVAL_MS = 10000; // rate limit: 1 submission per 10s

  // Proof of work (see src/lib/formPow.ts): solved in the background as soon
  // as the form loads, and again after every attempt (each one is single-use).
  const powRef = React.useRef<Promise<PowSolution | null> | null>(null);
  // When the current challenge was requested. The server refuses a solution
  // used less than 2 s after it issued the challenge (MIN_AGE_MS in
  // api/_lib/form-guard.ts), so a very fast send (browser autofill) waits out
  // the difference instead of being rejected as a bot. 3 s leaves room for
  // network delay on the challenge request.
  const powStartedRef = React.useRef<number>(0);
  const POW_MIN_WAIT_MS = 3000;
  const startPow = React.useCallback(() => {
    powStartedRef.current = Date.now();
    powRef.current = solveFormChallenge();
    powRef.current.catch(() => undefined); // surfaced at submit time
    return powRef.current;
  }, []);
  useEffect(() => { startPow(); }, [startPow]);

  // Pre-select from the link the visitor followed: ?sujet=anglais|ia|sites, or
  // ?formation=<title> from the training page. Applied after hydration — the
  // prerendered HTML has no query string, so reading it during render made the
  // server and client trees differ.
  useEffect(() => {
    const requestedTraining = searchParams.get('formation');
    const training = requestedTraining && trainingTitles.has(requestedTraining) ? requestedTraining : null;
    const subject = training ? SUBJECTS[0] : SUBJECTS.find((s) => s.key === searchParams.get('sujet') && s.key !== 'autre');
    if (!subject) return;
    // From the positioning test: a ready-made layout for the result, so the
    // visitor doesn't have to remember what to send.
    const fromTest = subject.key === 'anglais' && searchParams.get('test') === '1';
    // The quiz passes the level it found; only known values reach the message.
    const level = searchParams.get('niveau');
    // From a "Prochains départs" card on /cours-anglais-petit-groupe.
    const group = subject.key === 'anglais' ? GROUP_SESSIONS.find((g) => g.id === searchParams.get('groupe')) : undefined;
    const testLevel = level && ['pre-A1', 'A1', 'A2', 'B1', 'B1+', 'B2', 'C1'].includes(level)
      ? (level === 'pre-A1' ? 'A1 en cours' : level) : '';
    setArrivalKey(fromTest ? 'test' : subject.key);
    setFormData((prev) => ({
      ...prev,
      sujet: prev.sujet || subject.value,
      message: prev.message || (group
        ? (placesLeft(group) > 0
          ? `Bonjour, je souhaite réserver une place dans le groupe ${describeGroup(group)}.\n\nMon niveau et mon objectif : `
          : `Bonjour, je souhaite être inscrit(e) sur la liste d'attente du groupe ${describeGroup(group)}.\n\nMon niveau et mon objectif : `)
        : training
        ? `Bonjour, je souhaite en savoir plus sur la formation « ${training} ».\n\nMon besoin : `
        : fromTest
          ? `Bonjour, j'ai fait le test de positionnement.\n\nMon résultat : ${testLevel}\nMon objectif : `
          : ''),
    }));
  }, [searchParams]);

  const selectedSubject = SUBJECTS.find((s) => s.value === formData.sujet);

  // Strip CR/LF to prevent email header injection in subject/from/reply-to
  const stripHeaderChars = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.prenom.trim()) {
      newErrors.prenom = 'Le prénom est requis';
    }
    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Merci de saisir une adresse email valide';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Merci de saisir une adresse email valide';
    }
    if (!formData.sujet) {
      newErrors.sujet = 'Merci de choisir ce que concerne votre demande';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Merci de décrire votre demande en 20 caractères minimum';
    } else if (formData.message.trim().length < 20) {
      newErrors.message = 'Merci de décrire votre demande en 20 caractères minimum';
    }

    setErrors(newErrors);
    const firstInvalid = ['prenom', 'nom', 'email', 'sujet', 'message'].find((f) => newErrors[f]);
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check (spam prevention) — silently reject
    if (formData.honeypot) {
      trackFormError('contact', 'spam_detected');
      setSubmitSuccess(true); // fake success to deter bots
      return;
    }

    // Client-side rate limiting / debounce
    const now = Date.now();
    if (isSubmitting) return;
    if (now - lastSubmitRef.current < MIN_SUBMIT_INTERVAL_MS) {
      trackFormError('contact', 'rate_limited');
      setSubmitErrorBanner('⏳ Merci de patienter quelques secondes avant de renvoyer le formulaire.');
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    if (!validateForm()) {
      trackFormError('contact', 'validation_failed');
      return;
    }

    lastSubmitRef.current = now;
    setIsSubmitting(true);
    setSubmitErrorBanner(null);

    try {
      // Normally already solved while the visitor was typing.
      const pow = await (powRef.current ?? startPow()).catch(() => null);
      const wait = powStartedRef.current + POW_MIN_WAIT_MS - Date.now();
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      startPow();

      // Call the Vercel edge function to send email — sanitize header-bearing fields
      const res = await fetch('/api/send-contact-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prenom: stripHeaderChars(formData.prenom),
          nom: stripHeaderChars(formData.nom),
          email: stripHeaderChars(formData.email),
          sujet: stripHeaderChars(formData.sujet),
          message: formData.message.trim(),
          connu: formData.connu || undefined,
          _gotcha: formData.honeypot,
          pow,
          typing: typingRef.current
        })
      });
      const data = await res.json().catch(() => null);

      if (data?.error === 'email_domain') {
        trackFormError('contact', 'email_domain');
        setErrors({ email: "Cette adresse ne semble pas pouvoir recevoir d'email. Merci de la vérifier." });
        document.getElementById('email')?.focus();
        lastSubmitRef.current = 0; // let them correct it and resend at once
        return;
      }
      if (data?.error === 'rate_limited') {
        trackFormError('contact', 'rate_limited_server');
        setSubmitErrorBanner('⏳ Plusieurs messages viennent d\'être envoyés depuis votre connexion. Réessayez dans une minute, ou écrivez-moi sur WhatsApp.');
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        return;
      }
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Erreur lors de l\'envoi');
      }

      trackFormSubmission('contact', true);
      trackEvent('contact_submit_success', { page: 'contact', connu: formData.connu || 'non précisé' });

      setSubmitSuccess(true);
      // Captured before the reset below, so the thank-you page can follow the
      // service the visitor asked about.
      const sentSubjectKey = SUBJECTS.find((sub) => sub.value === formData.sujet)?.key ?? 'autre';
      setFormData({
        prenom: '',
        nom: '',
        email: '',
        sujet: '',
        message: '',
        connu: '',
        honeypot: ''
      });

      // Scroll to top so the persistent success banner is visible
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

      // Redirect to /thank-you after 2 seconds (banner stays visible until then)
      window.setTimeout(() => {
        navigate(`/thank-you?sujet=${sentSubjectKey}`);
      }, 2000);
    } catch (error) {
      console.error('Form submission error:', error);
      trackFormError('contact', 'submission_failed');
      trackEvent('contact_submit_error', { page: 'contact', reason: 'submission_failed' });
      const msg = '❌ Une erreur est survenue. Réessayez ou contactez-moi sur WhatsApp.';
      setErrors({ submit: 'Une erreur est survenue. Veuillez réessayer.' });
      setSubmitErrorBanner(msg);
      // Scroll to top so the error banner is visible
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Live inline validation: only re-validate fields that already showed an error
    setErrors(prev => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      const v = value.trim();
      if (name === 'email') {
        if (v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) delete next.email;
      } else if (name === 'message') {
        if (v.length >= 20) delete next.message;
      } else if (name === 'prenom' || name === 'nom' || name === 'sujet') {
        if (v) delete next[name];
      }
      return next;
    });
  };

  return <>
      <SEOHead 
        title="Contact : formation en anglais, devis gratuit"
        description="Formation ou cours d'anglais à Fréjus, Saint-Raphaël ou à distance : contactez Antony Addy. Premier échange gratuit, réponse sous 24 h ouvrées."
        keywords={["contact formateur anglais", "devis création site web", "devis formation", "WhatsApp", "email formations"]}
        canonicalUrl="https://www.antonyaddy.com/contact"
        image="/og/contact.jpg"
        imageAlt="Antony Addy — formateur d'anglais et créateur de sites web"
        enableWebSiteJsonLd
        jsonLd={contactJsonLd}
      />
      
      <PageHero
        roundel
        eyebrow="Contact · Premier échange gratuit"
        title={arrivalKey && ARRIVAL_INTROS[arrivalKey] ? ARRIVAL_INTROS[arrivalKey].title : 'Prenons contact'}
        lede={arrivalKey && ARRIVAL_INTROS[arrivalKey]
          ? ARRIVAL_INTROS[arrivalKey].lead
          : "Premier échange gratuit et sans engagement pour parler d'anglais ou d'un outil sur mesure. Je vous réponds sous 24 h ouvrées."}
      >
        <div className="assistant-links mt-4">
          <AssistantLink>Une question avant d'écrire ? Demandez à l'assistant</AssistantLink>
        </div>
      </PageHero>
      <section className="section-sm tone-sand">
        <div className="container-site">

          {/* Persistent top banners (success / error) */}
          {submitSuccess && (
            <div
              role="status"
              aria-live="polite"
              className="mb-6 flex items-center gap-3 rounded-xl border border-green-300 bg-green-50 p-4 text-green-900"
            >
              <CheckCircle2 className="h-6 w-6 shrink-0 text-green-700" aria-hidden="true" />
              <span className="font-medium">
                ✅ Message bien reçu ! Je vous réponds sous 24 h ouvrées.
              </span>
            </div>
          )}

          {submitErrorBanner && !submitSuccess && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive"
            >
              <AlertCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span className="font-medium">{submitErrorBanner}</span>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
            
            {/* Contact Form */}
            <div className="card card-pad">
              <h2 className="h3 mb-1">
                Envoyez-moi un message
              </h2>
              <p className="text-sm body-muted mb-6">Les champs marqués * sont obligatoires ; quelques lignes suffisent.</p>
              
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Honeypot field - hidden from real users */}
                <input
                  type="text"
                  name="honeypot"
                  value={formData.honeypot}
                  onChange={handleChange}
                  style={{ position: 'absolute', left: '-9999px' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prenom" className="field-label">
                      Prénom *
                    </label>
                    <input 
                      type="text" 
                      id="prenom" 
                      name="prenom" 
                      aria-invalid={!!errors.prenom}
                      aria-describedby={errors.prenom ? 'prenom-error' : undefined}
                      autoComplete="given-name"
                      maxLength={120}
                      value={formData.prenom} 
                      onChange={handleChange} 
                      required 
                      className={`field ${errors.prenom ? '!border-destructive' : ''}`}
                    />
                    {errors.prenom && <p id="prenom-error" className="text-destructive text-sm mt-1.5">{errors.prenom}</p>}
                  </div>
                  
                  <div>
                    <label htmlFor="nom" className="field-label">
                      Nom *
                    </label>
                    <input 
                      type="text" 
                      id="nom" 
                      name="nom" 
                      aria-invalid={!!errors.nom}
                      aria-describedby={errors.nom ? 'nom-error' : undefined}
                      autoComplete="family-name"
                      maxLength={120}
                      value={formData.nom} 
                      onChange={handleChange} 
                      required 
                      className={`field ${errors.nom ? '!border-destructive' : ''}`}
                    />
                    {errors.nom && <p id="nom-error" className="text-destructive text-sm mt-1.5">{errors.nom}</p>}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="email" className="field-label">
                    Email *
                  </label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    autoComplete="email"
                    maxLength={254}
                    value={formData.email} 
                    onChange={handleChange} 
                    required 
                    className={`field ${errors.email ? '!border-destructive' : ''}`}
                  />
                  {errors.email && <p id="email-error" className="text-destructive text-sm mt-1.5">{errors.email}</p>}
                </div>

                <fieldset aria-describedby={errors.sujet ? 'sujet-error' : undefined}>
                  <legend className="field-label">
                    Votre demande concerne *
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {SUBJECTS.filter((s) => !UNLISTED_SUBJECTS.has(s.key) || arrivalKey === s.key).map((subject, i) => {
                      const checked = formData.sujet === subject.value;
                      return (
                        <label
                          key={subject.key}
                          className={`flex min-h-[56px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-signal ${checked ? 'border-ink bg-sand' : errors.sujet ? 'border-destructive' : 'border-ink/15 hover:border-ink/40'}`}
                        >
                          <input
                            type="radio"
                            id={i === 0 ? 'sujet' : undefined}
                            name="sujet"
                            value={subject.value}
                            checked={checked}
                            onChange={handleChange}
                            className="mt-1 accent-[hsl(var(--red))]"
                          />
                          <span className="flex flex-col leading-tight">
                            <span className="font-semibold text-ink">{subject.label}</span>
                            <span className="text-xs text-muted-foreground mt-0.5">{subject.detail}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.sujet && <p id="sujet-error" className="text-destructive text-sm mt-1.5">{errors.sujet}</p>}
                  <p className="text-xs text-muted-foreground mt-2">
                    Un projet de site web ? Il se passe sur{' '}
                    <a href="https://thevitrine.fr/contact/" target="_blank" rel="noopener" className="underline underline-offset-2">thevitrine.fr</a>.
                  </p>
                </fieldset>

                <div>
                  <label htmlFor="message" className="field-label">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    aria-invalid={!!errors.message}
                    aria-describedby={[selectedSubject?.hints.length ? 'message-hints' : '', errors.message ? 'message-error' : ''].filter(Boolean).join(' ') || undefined}
                    maxLength={5000}
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    onKeyDown={() => { typingRef.current.keys++; }}
                    onCompositionEnd={() => { typingRef.current.keys++; }}
                    onPaste={() => { typingRef.current.pasted = true; }}
                    onDrop={() => { typingRef.current.pasted = true; }}
                    required
                    placeholder={selectedSubject?.placeholder ?? 'Décrivez votre besoin ou votre projet, et vos objectifs…'}
                    className={`field resize-y ${errors.message ? '!border-destructive' : ''}`}
                  />
                  {errors.message && <p id="message-error" className="text-destructive text-sm mt-1.5">{errors.message}</p>}
                  {selectedSubject && selectedSubject.hints.length > 0 && (
                    <div id="message-hints" className="mt-3 rounded-xl bg-sand px-4 py-3 text-sm body-muted">
                      <p className="font-medium text-ink">Pour une réponse précise, indiquez si possible :</p>
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                        {selectedSubject.hints.map((hint) => <li key={hint}>{hint}</li>)}
                      </ul>
                      {selectedSubject.training && (
                        <p className="mt-2 text-xs">
                          Financement : {FUNDING_LINE}.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Optional. With no analytics on the site, this is how enquiries
                    get traced back to a channel (docs/MEASUREMENT.md). */}
                <div>
                  <label htmlFor="connu" className="field-label">
                    Comment m’avez-vous connu ? <span className="font-normal text-muted-foreground">(facultatif)</span>
                  </label>
                  <select
                    id="connu"
                    name="connu"
                    value={formData.connu}
                    onChange={handleChange}
                    className="field"
                  >
                    <option value="">Choisir…</option>
                    {CONTACT_SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
                  </select>
                </div>

                {/* RGPD art. 13 — information must be given AT the point of
                    collection, not only in the footer policy. */}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Les informations saisies ci-dessus sont utilisées uniquement pour répondre à
                  votre demande et, le cas échéant, établir un devis. Elles ne sont ni vendues ni
                  cédées, et sont conservées au maximum 3 ans après notre dernier contact. Vous
                  disposez d'un droit d'accès, de rectification, d'effacement, d'opposition et de
                  portabilité, que vous pouvez exercer à{' '}
                  <a href="mailto:formations@antonyaddy.com" className="text-ink underline underline-offset-2">
                    formations@antonyaddy.com
                  </a>
                  . Détails dans la{' '}
                  <Link to="/politique-confidentialite" className="text-ink underline underline-offset-2">
                    politique de confidentialité
                  </Link>
                  .
                </p>

                {errors.submit && (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    {errors.submit}
                  </div>
                )}

                {/* The success confirmation is the banner at the top of the page,
                    which is where the form scrolls to on submit. A second inline
                    copy here meant two different success messages rendered at
                    once, in two different languages. */}

                <button
                  type="submit" 
                  disabled={isSubmitting}
                  className="btn btn-primary btn-lg w-full disabled:cursor-not-allowed disabled:opacity-50" 
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      Envoi en cours…
                    </span>
                  ) : (
                    'Envoyer mon message'
                  )}
                </button>
              </form>
              
              <p className="text-sm body-muted mt-4 text-center">
                Réponse sous 24 h ouvrées • Présentiel Fréjus, Saint-Raphaël et alentours • À distance partout en France
              </p>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              
              {/* WhatsApp CTA */}
              <div className="card card-pad tone-ink !bg-ink">
                <div className="flex items-center gap-3 mb-3">
                  <MessageSquare className="h-6 w-6 text-[hsl(var(--red-bright))]" aria-hidden="true" />
                  <h3 className="h3">
                    Contact rapide via WhatsApp
                  </h3>
                </div>
                <p className="body-muted mb-5">
                  Écrivez-moi directement sur WhatsApp. Réponse sous 24 h ouvrées.
                </p>
                <a
                  href={whatsappLink}
                  className="btn btn-whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ouvrir WhatsApp pour me contacter (nouvel onglet)"
                  onClick={(e) => {
                    trackWhatsAppClick();
                  }}
                >
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                  Ouvrir WhatsApp
                </a>
              </div>

              {/* Contact Details */}
              <div className="card card-pad">
                <h3 className="h3 mb-5">
                  Informations de contact
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Mail className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Email</p>
                      <a
                        href="mailto:formations@antonyaddy.com"
                        className="text-link text-ink [overflow-wrap:anywhere]"
                        onClick={trackEmailClick}
                      >
                        formations@antonyaddy.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <Phone className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Téléphone</p>
                      <PhoneNumber location="contact" className="text-link text-ink" />
                    </div>
                  </div>

                  <div className="flex items-start">
                    <Instagram className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Instagram</p>
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link text-ink [overflow-wrap:anywhere]"
                        onClick={() => trackEvent('instagram_follow_click', { page: 'contact', location: 'contact-details' })}
                      >
                        @{INSTAGRAM_HANDLE}<span className="sr-only"> (nouvel onglet)</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <Facebook className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Facebook</p>
                      <a
                        href={FACEBOOK_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link text-ink [overflow-wrap:anywhere]"
                        onClick={() => trackEvent('facebook_follow_click', { page: 'contact', location: 'contact-details' })}
                      >
                        {FACEBOOK_HANDLE}<span className="sr-only"> (nouvel onglet)</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Zone d'intervention</p>
                      <p className="body-muted">
                        Présentiel : Fréjus, Saint-Raphaël et alentours<br />
                        Centres de formation et écoles privées : de Toulon à Nice<br />
                        À distance : partout en France
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Clock className="h-5 w-5 shrink-0 text-red mr-3 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Horaires</p>
                      <p className="body-muted">
                        Lun-Ven : 9h-18h<br />
                        Réponse sous 24 h ouvrées
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust testimonial — placed at point of friction */}
              {/* The real LinkedIn recommendation from Loan MIRMONT, matching
                  /temoignages. It previously showed an English quote attributed to
                  "Loan Mirmont — Student / Professional learner" that exists nowhere
                  else on the site or in his actual recommendation, alongside a
                  5-star graphic that LinkedIn recommendations do not carry. */}
              <figure className="border-l-[3px] border-signal pl-5">
                <blockquote className="font-heading text-lg leading-snug text-ink">
                  «&nbsp;Antony est un super professeur. À l'écoute, dans l'échange et très
                  pédagogue, il s'adapte à nos besoins (anglais travail, anglais courant). Je
                  recommande vivement.&nbsp;»
                </blockquote>
                <figcaption className="mt-3 text-sm body-muted">
                  <span className="font-semibold text-ink">Loan MIRMONT</span> — Préparateur
                  physique, gérant de PPR-Formance ·{' '}
                  <Link to="/temoignages" className="text-link text-ink">
                    voir les autres recommandations
                  </Link>
                </figcaption>
              </figure>

            </div>
          </div>
        </div>
      </section>
    </>;
};

export default Contact;
