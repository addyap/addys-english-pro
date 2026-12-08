# Test de positionnement — blueprint (draft, 8 December 2026)

The next version of `/test-de-positionnement`. Today's test is 60 grammar and
vocabulary questions (`src/data/positioningTest.ts`). This version keeps them
and adds needs, reading, listening and a recorded oral part that Antony
reviews.

## Decisions so far

| Question                 | Decision                                                                 |
| ------------------------ | ------------------------------------------------------------------------ |
| Who it's for             | Both: prospects from the site and enrolled learners (entry assessment). |
| Length                   | About 20 minutes.                                                        |
| Writing                  | Not tested. Checked in the first lesson for learners who need it.       |
| Oral                     | Yes: three recorded tasks, reviewed by Antony.                           |
| Automatic transcription  | No (a 250 MB model is too heavy for a public page).                      |
| Recordings kept          | 3 months.                                                                |
| Prices                   | Never shown. Recommendations say "sur devis" like the rest of the site. |

## The test at a glance

| #   | Section                        | Time   | Items                          | Scored by             |
| --- | ------------------------------ | ------ | ------------------------------ | --------------------- |
| 1   | Profile and needs              | 2 min  | 6 questions                    | Not scored            |
| 2   | Grammar and vocabulary         | 8 min  | Usually 20–30, adaptive        | Automatic             |
| 3   | Reading                        | 3 min  | 2 short texts, 3 questions each | Automatic             |
| 4   | Listening                      | 4 min  | 2 clips, 3 questions each      | Automatic             |
| 5   | Oral                           | 5 min  | 3 recorded tasks               | Antony, within 48 h   |

Sections 2–4 give an immediate result on screen. The oral result follows by
email from Antony.

## 1. Profile and needs (2 min)

Short, mostly one-click answers. They shape the recommendation and the
starting level of section 2.

1. **Votre situation:** salarié(e) / indépendant(e) / en recherche d'emploi /
   étudiant(e). Optional: job title and sector (free text).
2. **Pourquoi l'anglais maintenant ?** (several choices) réunions, appels,
   emails, présentations, négociation, voyages, certification, évolution de
   carrière, autre.
3. **Une certification visée ?** aucune / TOEIC / Linguaskill / CLOE /
   Bright / autre, plus a target date if any.
4. **Auto-évaluation:** one "I can…" statement per level (in French), the
   learner picks the one that fits best. Sets the starting level of section 2
   (default B1).
5. **Ce qui vous bloque le plus:** comprendre à l'oral / parler / écrire /
   grammaire / vocabulaire / confiance.
6. **Vous êtes déjà inscrit(e) à une formation ?** If yes: name, company and
   course. Pre-filled when the learner arrives from a link Antony sends
   (`?inscrit=<code>`), so enrolled learners don't have to type it.

## 2. Grammar and vocabulary (8 min, adaptive)

Uses the existing bank: 10 questions for each of A1, A2, B1, B1+, B2, C1.

**How it adapts.** The learner works through one level at a time (10
questions), starting at the level from their self-assessment.

- 7/10 or more: the level is passed, go up one level.
- 6/10: borderline, stop going up; this is the ceiling.
- 5/10 or less: go down one level (if not already passed).
- Stop when the ceiling is found: a passed level with the level above it
  failed, or A1 failed, or C1 passed.

Level reached = the highest level passed, with no failed level below it (the
same rule as `levelReached()` today). Most people answer 2–3 levels (20–30
questions); never more than 4 (40).

**Also:**

- Add a "Je ne sais pas" option to every question. It scores as wrong but
  cuts guessing (with 4 options, guessing alone gets 25%).
- Grow the bank to 20 questions per level over time, picking 10 at random,
  so people who retake the test don't see the same questions.

## 3. Reading (3 min)

- **Bank:** 4 bands (A2, B1, B2, C1), 2 short workplace texts per band:
  an email, a notice, a short article. 60–200 words depending on the band.
  3 questions per text. Total: 8 texts, 24 questions.
- **In the test:** one text at the band of the grammar level, one at the band
  above (two texts, 6 questions).
- **Result:** "au niveau" (5–6/6 on the text at their level), "en
  progression" (3–4), "à travailler" (0–2). With 6 questions, this is
  indicative, and the result page says so.

## 4. Listening (4 min)

- **Bank:** same 4 bands, 2 clips each: a voicemail, a meeting excerpt, a
  short announcement, an interview. 25–60 seconds, 3 questions each. Total: 8
  clips, 24 questions.
- **Audio:** recorded ahead of time with Kokoro (free, already set up in
  cloe-prep-path), mixing British and American voices.
- **In the test:** one clip at the grammar band and one above. Each clip
  plays at most twice.
- **Result:** same three labels as reading, also marked as indicative.

## 5. Oral (5 min, reviewed by Antony)

| Task                | Prompt (example)                                                                         | Time     | Shows       |
| ------------------- | ---------------------------------------------------------------------------------------- | -------- | ----------- |
| 1. Introduce yourself | "Tell me about yourself and your job."                                                   | 30–45 s  | A1–A2       |
| 2. Tell a story     | "Tell me about a problem you solved at work recently."                                    | 60 s     | B1          |
| 3. Give an opinion  | "Your company wants everyone to work from home full-time. Are you for or against? Why?" | 60–90 s  | B2–C1       |

- Prompts in English, with a French translation under them for learners
  below B1.
- 20 seconds to prepare before each task, with a visible countdown.
- Each recording can be played back and redone once before sending.
- Task 3 is skipped below A2 (grammar result), so beginners aren't put on
  the spot.
- No microphone, or access refused: the learner can skip this part; the
  result says the oral level wasn't assessed.
- 2–3 prompts per task in the bank, picked at random.

**Consent (checkbox before the first recording):** "J'accepte que mes
enregistrements soient envoyés à Antony Addy pour évaluer mon niveau à
l'oral. Ils sont supprimés au bout de 3 mois." The privacy page gets a
matching line.

**Antony's marking grid** (in the email, next to the recordings): rate each
from A1 to C1 using the CEFR speaking criteria: range, accuracy, fluency,
coherence, pronunciation. The oral level is where most ratings fall.

## Results

**On screen, immediately:**

- A level per skill: grammar and vocabulary (e.g. B1+), reading and
  listening (the three labels, marked indicative).
- "Antony écoute votre oral et vous répond sous 48 h."
- A recommended format, based on level and needs (e.g. the January small
  group, one-to-one, certification prep). No prices.
- One next step: book a call.

**Emails:**

- **To the learner:** the written results, and confirmation that the oral
  part was received. The email address is asked for at the oral step, where
  the reason is obvious (Antony needs it to reply).
- **To Antony:** profile and needs, every section's score, the three
  recordings as attachments (under 1 MB each), the marking grid, and a flag
  when the learner is enrolled: "Positionnement à l'entrée — à archiver
  (Qualiopi)".
- **Antony's reply** gives the oral level and a personal recommendation.

## Technical notes

- Builds on the existing quiz (`src/components/positioning/PositioningQuiz.tsx`)
  and email route (`api/send-test-result.ts`, Resend), keeping its guards:
  origin check, proof of work, honeypot, rate limit, MX check.
- Recordings go as email attachments, so nothing is stored on a server.
  They then live in Antony's mailbox: deleting them after 3 months is a
  manual step, or a mail rule.
- Progress is saved in the browser, as today, so a reload doesn't lose
  answers (except recordings not yet sent).
- Recording uses MediaRecorder (WebM, or MP4 on Safari).
- Log answers anonymously, question by question, to see which questions are
  too easy, too hard or misleading once 50+ people have taken the test.

## Making it accurate

1. **Pilot:** 15–20 current or former students take it. Compare the results
   with the level Antony knows they have, and adjust the pass marks until
   they agree.
2. **Item analysis** after about 50 takers: drop or rewrite questions almost
   everyone gets right, almost no one gets right, or that strong learners
   miss more than weak ones.
3. **Review the oral prompts** after the first 20 recordings: do they draw
   out enough speech at each level?

## Plan

1. Blueprint agreed (this document).
2. Content, drafted by Claude and reviewed by Antony: profile questions in
   French, 8 reading texts, 8 listening scripts, 6–9 oral prompts, result
   texts and emails.
3. Record the listening clips with Kokoro.
4. Build: adaptive section, reading, listening, oral recorder, emails,
   result page, privacy page update.
5. Pilot with students, adjust, then launch.

## Open questions

- Which recommendations to offer on the result page (the formats and their
  names).
- Whether enrolled learners get the same 20-minute test or a longer one.
- Booking: which link the "book a call" button goes to.
