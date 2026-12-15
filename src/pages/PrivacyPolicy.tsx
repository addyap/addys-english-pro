
import React from 'react';
import { Link } from 'react-router-dom';
import LegalShell from '@/components/site/LegalShell';
import SEOHead from '../components/SEOHead';

/**
 * Date of the privacy policy version currently published. Bump by hand in the
 * same commit as any change to what is collected, why, or by whom.
 */
const PRIVACY_VERSION_DATE = '29 novembre 2026';

const PrivacyPolicy = () => {
  return (
    <>
      <SEOHead
        title="Politique de confidentialité"
        description="Politique de confidentialité et gestion des données personnelles conformément au RGPD sur antonyaddy.com."
        canonicalUrl="https://www.antonyaddy.com/politique-confidentialite"
        keywords={["politique confidentialité", "RGPD", "données personnelles", "vie privée"]}
      />
      
      <LegalShell title="Politique de confidentialité" version={<>Version du {PRIVACY_VERSION_DATE}.</>}>
            <div>
              <p className="text-lg mb-6">
                La présente politique décrit les données personnelles que ce site collecte, pourquoi,
                comment elles sont traitées et les droits dont vous disposez.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Responsable du traitement</h2>
              <p className="mb-6">
                Antony Addy, formateur d'anglais (auto-entrepreneur), 135 rue Henri Vadon, 83600 Fréjus,
                France. Contact : <strong>formations@antonyaddy.com</strong>.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Données collectées</h2>
              <p className="mb-4">
                Les données personnelles ne sont collectées que lorsque vous me les transmettez volontairement :
              </p>
              <ul className="list-disc list-inside mb-4 space-y-2">
                <li><strong>Formulaire de contact</strong> : prénom, nom, adresse email et le contenu de votre message.</li>
                <li>
                  <strong>Adresse IP</strong> : lors de l'envoi du formulaire uniquement, votre
                  adresse IP est enregistrée quelques heures afin de limiter le nombre d'envois par
                  visiteur. Cette mesure anti-spam est nécessaire : chaque envoi déclenche deux
                  emails, dont un vers l'adresse saisie, ce qui sans garde-fou permettrait à un
                  robot de se servir du formulaire pour relayer du courrier. L'adresse IP n'est
                  associée ni à votre message ni à votre identité, et sert exclusivement à ce
                  comptage.
                </li>
                <li>
                  <strong>Test de positionnement</strong> : si vous faites la partie orale du test,
                  vos enregistrements, vos réponses au test et votre adresse email me sont envoyés
                  par email (via Resend), uniquement pour évaluer votre niveau et vous répondre. Ils
                  sont conservés 3 mois au maximum, puis supprimés. Pour m'aider à les évaluer, je
                  peux les transcrire en texte sur mon propre ordinateur, sans les envoyer à aucun
                  service extérieur ; c'est moi qui les écoute et qui décide de votre niveau. Les autres parties du test ne
                  quittent pas votre navigateur (stockage local, pour reprendre le test plus tard),
                  sauf si vous demandez à recevoir votre résultat par email : votre adresse et vos
                  résultats servent alors à vous l'envoyer, et ne me sont transmis que si vous
                  cochez la case demandant à être recontacté ou si vous êtes déjà inscrit(e) à une
                  formation. Dans tous les cas où des résultats sont envoyés, je reçois aussi vos
                  réponses question par question sous forme anonyme (sans adresse, nom ni texte
                  saisi), uniquement pour repérer les questions trop faciles, trop difficiles ou
                  ambiguës et améliorer le test. Rien n'est conservé par le site lui-même.
                </li>
                <li><strong>Échanges directs</strong> : les informations que vous communiquez par email ou WhatsApp.</li>
                <li>
                  <strong>Assistant vocal</strong> : si vous cliquez sur « Parler à l'assistant » et
                  acceptez les conditions affichées, vous échangez avec un assistant automatique (IA).
                  Ce que vous dites ou écrivez est transcrit et traité par ElevenLabs pour vous
                  répondre. Votre voix n'est pas enregistrée ; la transcription est conservée 90 jours
                  au maximum, puis supprimée. À la fin de chaque échange, je reçois par email un
                  résumé et, si vous les avez donnés pour être recontacté(e), votre prénom et vos
                  coordonnées. L'assistant connaît la page sur laquelle vous vous trouvez, pour
                  adapter ses réponses. Rien n'est chargé depuis ElevenLabs tant que vous n'avez
                  pas cliqué sur un bouton de l'assistant.
                </li>
              </ul>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Finalité et base légale</h2>
              <p className="mb-6">
                Ces données sont utilisées uniquement pour répondre à vos demandes, établir un devis et organiser
                une éventuelle formation. La base légale est votre consentement et l'exécution de mesures
                précontractuelles prises à votre demande. Aucune prospection commerciale automatisée ni profilage
                n'est réalisé.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Hébergement et sous-traitants</h2>
              <p className="mb-4">
                Vos données ne sont ni vendues ni louées. Elles sont uniquement traitées par les prestataires
                techniques suivants, agissant pour mon compte et selon mes instructions :
              </p>
              <ul className="list-disc list-inside mb-6 space-y-2">
                <li><strong>Vercel Inc.</strong> (États-Unis) — hébergement du site.</li>
                <li><strong>Resend</strong> — acheminement des emails de notification et de confirmation.</li>
                <li><strong>Supabase</strong> — base de données hébergeant le compteur anti-spam décrit ci-dessus (adresses IP uniquement, à durée de vie très courte).</li>
                <li><strong>ElevenLabs</strong> — assistant vocal du site (reconnaissance vocale, réponses et synthèse vocale), uniquement si vous l'utilisez.</li>
              </ul>
              <p className="mb-6">
                Certains de ces prestataires sont situés hors de l'Union européenne ; les transferts éventuels sont
                encadrés par les garanties appropriées prévues par le RGPD.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Services tiers vers lesquels ce site peut vous rediriger</h2>
              <p className="mb-4">
                Certaines pages proposent des liens vers des services extérieurs. Dès que vous les
                utilisez, vos données sont traitées par ces services selon <em>leurs</em> propres
                politiques, sur lesquelles je n'ai pas la main :
              </p>
              <ul className="list-disc list-inside mb-6 space-y-2">
                <li>
                  <strong>WhatsApp (Meta Platforms Ireland Ltd.)</strong> — si vous me contactez via
                  les boutons WhatsApp du site. Votre numéro de téléphone et le contenu de vos
                  messages transitent alors par Meta.
                </li>
              </ul>
              <p className="mb-6">
                Aucune de ces redirections n'est automatique : elles n'ont lieu que si vous cliquez
                sur le lien correspondant.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Durée de conservation</h2>
              <p className="mb-6">
                Les données de contact sont conservées le temps nécessaire au traitement de
                votre demande puis, le cas échéant, pendant la durée de notre collaboration, et au maximum 3 ans après
                le dernier contact, sauf obligation légale contraire.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Cookies et mesures d'audience</h2>
              <p className="mb-6">
                Ce site n'utilise aucun cookie publicitaire, aucun traceur à des fins de profilage et
                aucun outil de mesure d'audience. C'est pourquoi aucune bannière cookies ne vous est
                présentée. Seul un stockage technique strictement nécessaire au fonctionnement du site
                (préférences, langue) peut être utilisé.
              </p>

              <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Vos droits</h2>
              <p className="mb-4">
                Conformément au Règlement Général sur la Protection des Données (RGPD), vous pouvez à tout moment :
              </p>
              <ul className="list-disc list-inside mb-6 space-y-2">
                <li>Demander l'accès à vos données personnelles</li>
                <li>Demander leur rectification ou leur suppression</li>
                <li>Vous opposer à leur traitement ou en demander la limitation</li>
                <li>Demander la portabilité de vos données</li>
                <li>Retirer votre consentement à tout moment</li>
              </ul>
              <p className="mb-6">
                Pour exercer ces droits, contactez <strong>formations@antonyaddy.com</strong>. Vous disposez
                également du droit d'introduire une réclamation auprès de la CNIL (www.cnil.fr).
              </p>

              <p className="text-sm text-muted-foreground">
                Hébergement du site : Vercel Inc. — 340 S Lemon Ave #4133, Walnut, CA 91789, USA — vercel.com
              </p>

              {/* Internal Links */}
              <div className="mt-8 pt-6 border-t border-border">
                <h2 className="text-xl font-semibold text-foreground mb-3">
                  Explorer le site
                </h2>
                <div className="flex flex-wrap gap-4 text-sm">
                  <Link to="/" className="underline underline-offset-2">Accueil</Link>
                  <Link to="/contact" className="underline underline-offset-2">Contact</Link>
                  <Link to="/mentions-legales" className="underline underline-offset-2">Mentions légales</Link>
                  <Link to="/offres-de-formation" className="underline underline-offset-2">Formations</Link>
                </div>
              </div>
            </div>
      </LegalShell>
    </>
  );
};

export default PrivacyPolicy;
