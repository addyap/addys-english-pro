// Reading texts for the positioning test (/test-de-positionnement).
//
// ─── STATUS: draft by Claude, 2026-12-08, for Antony's review ──────────────
//
// HOW TO EDIT: as in positioningTest.ts, the CORRECT answer is the FIRST
// option; the test shuffles them on screen. Keep 3 questions per text and
// 2 texts per band. A text's id must not change once people have taken the
// test (it is stored in their browser and in Antony's email).
//
// Plain data, no '@/' imports: the API imports it too.

export const BANDS = ['A2', 'B1', 'B2', 'C1'] as const;
export type Band = (typeof BANDS)[number];

export interface CompQuestion {
  id: string;
  prompt: string;
  /** options[0] is the correct answer. */
  options: [string, string, string, string];
}

export interface ReadingText {
  id: string;
  band: Band;
  /** Shown above the text, in French: "Email", "Affiche"… */
  kind: string;
  title: string;
  /** Paragraphs separated by a blank line; single line breaks are kept. */
  body: string;
  questions: [CompQuestion, CompQuestion, CompQuestion];
}

export const READING: ReadingText[] = [
  {
    id: 'R-A2-1',
    band: 'A2',
    kind: 'Email',
    title: 'Subject: New office from Monday',
    body: `Hi everyone,

From Monday 12 January, the sales team will work on the third floor, in room 3.14. Please take your laptop and personal things home on Friday evening. The IT team will move your screen and phone over the weekend.

The kitchen on the third floor is smaller, so please don't leave food in the fridge after Friday. If you have a problem on Monday morning, call Paul on extension 214.

Thanks,
Linda – Office Manager`,
    questions: [
      { id: 'R-A2-1-1', prompt: 'What must the sales team do on Friday?', options: ['Take their laptop and personal things home', 'Move their screens and phones to room 3.14', 'Call Paul to check their new desk number', 'Clean the third-floor kitchen and the fridge'] },
      { id: 'R-A2-1-2', prompt: 'Who will move the screens?', options: ['The IT team', 'The sales team', 'Linda', 'Paul'] },
      { id: 'R-A2-1-3', prompt: 'Why should people not leave food in the fridge after Friday?', options: ['The new kitchen is smaller', 'The fridge is broken', 'The kitchen closes on Monday', 'Paul asked them not to'] },
    ],
  },
  {
    id: 'R-A2-2',
    band: 'A2',
    kind: 'Affiche',
    title: 'FIRST AID TRAINING',
    body: `Thursday 22 January, 9:00–12:30, Meeting Room B

The training is free and open to all staff. There are only 12 places, so please book before Friday 16 January on the intranet (Training > Book a course).

Lunch is not included, but coffee and tea are available from 8:45. Please wear comfortable clothes: there are practical exercises on the floor.

Questions? Write to hr@northbay.example`,
    questions: [
      { id: 'R-A2-2-1', prompt: 'How many people can do the training?', options: ['12', '16', '22', '9'] },
      { id: 'R-A2-2-2', prompt: 'What do you need to do before 16 January?', options: ['Book a place on the intranet', 'Pay for the course online', 'Send an email to the HR team', 'Choose a date for the training'] },
      { id: 'R-A2-2-3', prompt: 'Why should people wear comfortable clothes?', options: ['There are practical exercises', 'The meeting room is quite cold', 'The training is in the garden', 'It is a casual dress day at work'] },
    ],
  },
  {
    id: 'R-B1-1',
    band: 'B1',
    kind: 'Email client',
    title: 'Subject: Order 4471 – delivery date',
    body: `Dear Mr Martin,

Thank you for your email of 3 March. I understand that the machines we ordered will now arrive on 24 March instead of 10 March. I'm afraid this is a problem for us, because our new production line is due to start on 17 March and our staff have already been trained.

Would it be possible to send part of the order earlier? If we could receive two of the four machines by the 14th, we could start production on time, even at a lower speed. We would of course pay any extra delivery costs.

Could you let me know by Friday whether this is possible?

Best regards,
Sandra Kowalski
Purchasing Manager, Delta Foods`,
    questions: [
      { id: 'R-B1-1-1', prompt: 'Why is the new delivery date a problem for Delta Foods?', options: ['Their production line should start before the machines arrive', 'Their staff still need to be trained on the new machines', 'They need all four machines by 14 March', 'The new date means paying much higher delivery costs'] },
      { id: 'R-B1-1-2', prompt: 'What does Sandra suggest?', options: ['Delivering some of the machines earlier', 'Cancelling the order and buying elsewhere', 'Starting production later, on 24 March', 'Sending two extra machines in the spring'] },
      { id: 'R-B1-1-3', prompt: 'What does she offer to do?', options: ['Pay any extra delivery costs', 'Buy two more of the machines', 'Call Mr Martin back on Friday', 'Run the new line at full speed'] },
    ],
  },
  {
    id: 'R-B1-2',
    band: 'B1',
    kind: 'Article de la newsletter interne',
    title: 'Fewer cars, happier staff?',
    body: `Last spring, our Lyon site started a "cycle to work" scheme. Staff can borrow an electric bike for six months, and the company pays for repairs. Twenty-eight people joined in the first month – more than double what the organisers expected.

The results after one year are encouraging. The car park, which was always full, now has free spaces every day, and the people who cycle say they arrive at work less stressed. Not everything has been easy, though: the showers are too small for the number of users, and several people stopped cycling in winter.

Because of this success, the scheme will start at our Nantes site in April. Managers there have already asked for bigger showers.`,
    questions: [
      { id: 'R-B1-2-1', prompt: 'How many people joined in the first month, compared with what was expected?', options: ['More than twice as many', 'Exactly the number expected', 'About half as many as planned', 'A few fewer than they hoped for'] },
      { id: 'R-B1-2-2', prompt: 'What problem has the scheme had?', options: ['The showers are too small', 'Many bikes broke down', 'The car park became too full', 'Staff had to pay for repairs'] },
      { id: 'R-B1-2-3', prompt: 'What will happen in April?', options: ['The scheme will start at another site', 'Lyon will build bigger showers for staff', 'Staff will have to give their bikes back', 'The scheme will stop until next winter'] },
    ],
  },
  {
    id: 'R-B2-1',
    band: 'B2',
    kind: 'Email interne',
    title: 'Subject: Hybrid working – what changes in February',
    body: `Dear all,

Following the consultation in November, I'd like to explain how our hybrid working policy will change. First, the good news: the two-day minimum in the office stays, but you'll be able to choose which days, rather than following a team rota. Several of you told us the rota made it harder to organise childcare, and we've listened.

However, we're also introducing one "anchor day" per team, on which everyone is expected to be in. Managers will set these days by the end of January. The idea is not to monitor attendance, but to make sure that time in the office is spent with colleagues rather than on video calls from a different desk.

Finally, the desk booking system will be replaced, since fewer than half of you found it reliable. Until the new one is ready, desks will be first come, first served.

Thank you to everyone who took part in the consultation.

Rachel`,
    questions: [
      { id: 'R-B2-1-1', prompt: 'What is the main change for staff?', options: ['They can choose which days they come to the office', 'They must now come to the office three days a week', 'They can work from home full-time if they prefer', 'They have to follow a new rota set by their team'] },
      { id: 'R-B2-1-2', prompt: 'What is the purpose of the "anchor day"?', options: ['To make time in the office more collaborative', 'To check which members of staff come to the office', 'To reduce the number of video calls made from home', 'To help staff organise childcare during the week'] },
      { id: 'R-B2-1-3', prompt: 'Why is the desk booking system being replaced?', options: ["Many staff said it didn't work well", 'It cost the company too much money', 'Managers wanted to monitor the desks', 'There are now fewer desks in the office'] },
    ],
  },
  {
    id: 'R-B2-2',
    band: 'B2',
    kind: 'Article',
    title: 'Why your meetings overrun',
    body: `A study of 1,200 managers published last month suggests that most meetings run late not because there is too much to discuss, but because nobody is clearly in charge of the clock. In meetings where one person was explicitly asked to keep time, the average overrun fell from fourteen minutes to under four.

The researchers also found that agendas, often presented as the solution, made surprisingly little difference on their own. Teams that circulated an agenda but did not assign a timekeeper finished late almost as often as those with no agenda at all.

What did help was ending each item with a decision or a named owner. "Meetings drift when the discussion has no destination," explains the study's lead author. "If people know that a topic will end with someone taking responsibility, they get to the point faster."

The authors admit their sample was limited to office-based companies, and they plan to study remote teams next year.`,
    questions: [
      { id: 'R-B2-2-1', prompt: 'According to the study, what is the main reason meetings overrun?', options: ['No one is responsible for keeping time', 'There are too many topics to discuss', 'The agendas sent before meetings are too long', 'Managers often arrive late to their own meetings'] },
      { id: 'R-B2-2-2', prompt: 'What does the study say about agendas?', options: ["On their own, they don't solve the problem", 'They are the most effective solution available', 'They tend to make meetings last even longer', 'Most of the teams studied never used one at all'] },
      { id: 'R-B2-2-3', prompt: 'What is one limitation of the study?', options: ['It only looked at office-based companies', 'It only observed a small number of meetings', 'It only included junior staff, not managers', 'Its results have not been published yet'] },
    ],
  },
  {
    id: 'R-C1-1',
    band: 'C1',
    kind: "Tribune d'opinion",
    title: 'The quiet cost of "carbon neutral"',
    body: `For a decade, "carbon neutral" has been the label of choice for companies keen to signal their green credentials. Yet the term is coming under increasing scrutiny, and not only from activists. Regulators in several European countries have begun to question whether a product can honestly be described as neutral when the claim rests almost entirely on offsets purchased elsewhere.

The difficulty is not that offsetting is inherently fraudulent – some projects deliver genuine, measurable benefits – but that the label collapses a complicated story into a single, reassuring word. A firm that has halved its own emissions and one that has reduced them not at all may carry the same badge, provided the latter has bought enough credits.

Some businesses have pre-empted the regulators by dropping the term altogether in favour of more granular reporting: what they have cut, what remains, and what they are funding to compensate. It is a less marketable message, admittedly. But as consumers grow more sceptical, precision may prove to be the more durable selling point.`,
    questions: [
      { id: 'R-C1-1-1', prompt: 'What is the writer\'s main criticism of the "carbon neutral" label?', options: ['It can hide very different levels of real effort', 'Offsetting projects never deliver real benefits', 'It was invented by activists to attack companies', 'European regulators have already made it illegal'] },
      { id: 'R-C1-1-2', prompt: '"Some businesses have pre-empted the regulators" means that these businesses…', options: ['acted before they were forced to', 'decided to ignore the new rules', 'asked the regulators for advice first', 'were fined by regulators for misleading claims'] },
      { id: 'R-C1-1-3', prompt: 'What does the writer suggest in the last paragraph?', options: ['Detailed reporting may serve companies better in the long run', 'Consumers will always prefer a simple and reassuring label', 'Companies should stop funding offset projects altogether', 'Marketing teams should avoid making any environmental claims'] },
    ],
  },
  {
    id: 'R-C1-2',
    band: 'C1',
    kind: 'Email à un partenaire',
    title: 'Subject: Re: Joint proposal for the Bergen tender',
    body: `Dear Marc,

Many thanks for sending over the draft so promptly, and for the obvious effort your team has put into it. I've now had a chance to go through it with Ingrid and Tom.

We remain very keen on the idea of bidding together, and the technical sections are, if anything, stronger than we'd hoped. Where we're less comfortable is the pricing. As it stands, the margin on the maintenance contract leaves us little room to absorb any delays on site, and given our experience in Stavanger last year, I suspect our board would be reluctant to sign off on it.

Rather than send back a heavily marked-up version, it might be more productive to talk this through. Would you be free for a call early next week? I'd also suggest we bring in someone from your finance team, so we can look at the figures together rather than trading spreadsheets.

I appreciate the deadline is tight, so I'll keep Tuesday and Wednesday morning free.

Kind regards,
Anna`,
    questions: [
      { id: 'R-C1-2-1', prompt: "What is Anna's main concern?", options: ['The price leaves too little margin if things go wrong', 'The technical sections need much more detail', 'Her team has decided it no longer wants to bid', 'The deadline for the tender has already passed'] },
      { id: 'R-C1-2-2', prompt: 'Why does Anna mention Stavanger?', options: ['A past project suggests delays are a real risk', 'The tender is for a new project in Stavanger', 'Her board was very pleased with that project', "Marc's team managed that project successfully"] },
      { id: 'R-C1-2-3', prompt: 'How would you describe the tone of the email?', options: ['Positive, but firm about a problem', 'Angry and impatient about the delay', 'Unsure what to do and rather confused', 'Very formal, distant and unfriendly'] },
    ],
  },
];
