// Makes the positioning-test link for an enrolled learner, so their name,
// company and course are filled in and the result reaches Antony flagged
// "Positionnement à l'entrée — à archiver (Qualiopi)".
//
//   bun scripts/lien-inscrit.ts "Marie Dupont" "ACME" "Anglais professionnel"
//
// The code is base64url JSON, not a secret: it only saves typing.

import { encodeEnrolled } from '../src/data/positioningLogic';

const [name, company = '', course = ''] = process.argv.slice(2).map((s) => s.trim());

if (!name) {
  console.error('Usage: bun scripts/lien-inscrit.ts "Nom Prénom" ["Entreprise"] ["Formation"]');
  process.exit(1);
}

const code = encodeEnrolled({ name, company, course });
console.log(`https://www.antonyaddy.com/test-de-positionnement?inscrit=${code}`);
