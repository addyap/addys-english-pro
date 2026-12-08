// Listening clips for the positioning test (/test-de-positionnement).
//
// ─── STATUS: draft by Claude, 2026-12-08, for Antony's review ──────────────
//
// HOW TO EDIT: the CORRECT answer is the FIRST option. After changing a
// script, record the audio again: `npm run audio:listening` (see
// scripts/record-listening.ts). The learner never sees the script.
//
// Voices are Kokoro voices (https://huggingface.co/hexgrad/Kokoro-82M):
// "bf_"/"bm_" British female/male, "af_"/"am_" American.
//
// Plain data, no '@/' imports: the API imports it too.

import type { Band, CompQuestion } from './positioningReading';

export interface SpokenLine {
  speaker: string;
  voice: string;
  text: string;
}

export interface ListeningClip {
  id: string;
  band: Band;
  /** Shown above the player, in French. */
  kind: string;
  /** One line of context, in French, so the learner knows who is speaking. */
  context: string;
  lines: SpokenLine[];
  questions: [CompQuestion, CompQuestion, CompQuestion];
}

/** Where the recorded clip is served from. */
export const clipUrl = (id: string) => `/audio/test-positionnement/${id}.mp3`;

/** Each clip can be played this many times. */
export const MAX_PLAYS = 2;

export const LISTENING: ListeningClip[] = [
  {
    id: 'L-A2-1',
    band: 'A2',
    kind: 'Message vocal',
    context: 'Un imprimeur laisse un message sur votre répondeur.',
    lines: [
      { speaker: 'Mark', voice: 'bm_george', text: "Hello, this is Mark Evans from Atlas Printing. I'm calling about your order of business cards. They're ready, but there's a small problem: the phone number on the cards is different from the one on your website. Can you check it and call me back before Thursday? We close at half past five. My number is oh one six three two, nine six oh, four one eight. Thanks, bye." },
    ],
    questions: [
      { id: 'L-A2-1-1', prompt: 'Why is Mark calling?', options: ['There is a problem with a phone number', 'The business cards will arrive late', 'The order has been cancelled by mistake', 'The price of the cards has gone up'] },
      { id: 'L-A2-1-2', prompt: 'When should the listener call back?', options: ['Before Thursday', 'On Thursday afternoon', 'After half past five', 'Next week'] },
      { id: 'L-A2-1-3', prompt: 'What time does the shop close?', options: ['5:30', '5:00', '4:30', '6:30'] },
    ],
  },
  {
    id: 'L-A2-2',
    band: 'A2',
    kind: "À l'accueil",
    context: "Julien arrive à l'accueil d'une entreprise pour un rendez-vous.",
    lines: [
      { speaker: 'Receptionist', voice: 'bf_isabella', text: 'Good morning, can I help you?' },
      { speaker: 'Julien', voice: 'bm_fable', text: "Yes, I have a meeting with Ms Taylor at ten. My name's Julien Moreau." },
      { speaker: 'Receptionist', voice: 'bf_isabella', text: "Let me check… Yes, Mr Moreau. I'm afraid Ms Taylor is running a bit late. Her train was delayed. She'll be here in about twenty minutes." },
      { speaker: 'Julien', voice: 'bm_fable', text: 'Oh, no problem. Is there somewhere I can wait?' },
      { speaker: 'Receptionist', voice: 'bf_isabella', text: "Of course. There's a café on the first floor. You can wait there, and I'll call you when she arrives. Can I have your mobile number?" },
      { speaker: 'Julien', voice: 'bm_fable', text: "Sure, it's oh six, twelve, thirty-four, fifty-six, seventy-eight." },
      { speaker: 'Receptionist', voice: 'bf_isabella', text: "Thank you. And here's your visitor badge." },
    ],
    questions: [
      { id: 'L-A2-2-1', prompt: 'Why is Ms Taylor late?', options: ['Her train was delayed', 'She is in another meeting', 'She forgot the meeting', 'She is stuck in traffic'] },
      { id: 'L-A2-2-2', prompt: 'Where will Julien wait?', options: ['In the café on the first floor', 'At the reception desk downstairs', "In Ms Taylor's office upstairs", 'Outside the front of the building'] },
      { id: 'L-A2-2-3', prompt: 'What does the receptionist give Julien?', options: ['A visitor badge', 'A coffee', "Ms Taylor's number", 'A map of the building'] },
    ],
  },
  {
    id: 'L-B1-1',
    band: 'B1',
    kind: 'Réunion',
    context: "Kate et Tom organisent leur présence à un salon professionnel.",
    lines: [
      { speaker: 'Kate', voice: 'bf_emma', text: "OK, so the trade fair in Frankfurt. We've got the stand for three days, but only two of us can go. Tom, are you still free?" },
      { speaker: 'Tom', voice: 'bm_george', text: "I can do the first two days, but I've got the client visit in Leeds on the Thursday, so I'd have to fly back on Wednesday night." },
      { speaker: 'Kate', voice: 'bf_emma', text: 'Hmm. Could Priya cover the last day?' },
      { speaker: 'Tom', voice: 'bm_george', text: "She could, but she's never done a fair before. Maybe she could come for the whole time instead of me, and I just join for the first day to help set up?" },
      { speaker: 'Kate', voice: 'bf_emma', text: "That's not a bad idea. It'd be good experience for her. But we'd need to book another hotel room." },
      { speaker: 'Tom', voice: 'bm_george', text: "I'll ask the travel desk this afternoon. The prices go up after Friday." },
    ],
    questions: [
      { id: 'L-B1-1-1', prompt: "What is Tom's problem?", options: ['He has a client visit on the last day of the fair', "He doesn't want to travel to Frankfurt this year", 'He has never worked on a stand at a trade fair', 'The hotel near the fair is already fully booked'] },
      { id: 'L-B1-1-2', prompt: 'What does Tom suggest?', options: ['Priya goes for the whole fair and he helps on the first day', 'Kate goes to Frankfurt instead of him for all three days', 'They cancel the stand and visit the fair as guests', 'Priya joins them for the last day and he flies home early'] },
      { id: 'L-B1-1-3', prompt: 'Why will Tom contact the travel desk this afternoon?', options: ['Prices go up after Friday', 'The flights are nearly full', 'Kate asked him to do it on Friday', 'Priya needs a visa'] },
    ],
  },
  {
    id: 'L-B1-2',
    band: 'B1',
    kind: 'Appel au support technique',
    context: 'Une cliente appelle le support technique.',
    lines: [
      { speaker: 'Daniel', voice: 'am_michael', text: 'TechHelp, this is Daniel speaking. How can I help?' },
      { speaker: 'Customer', voice: 'af_heart', text: "Hi. My laptop stopped charging this morning. I've tried a different cable, but nothing happens." },
      { speaker: 'Daniel', voice: 'am_michael', text: 'OK. Is the light on the side of the laptop on when you plug it in?' },
      { speaker: 'Customer', voice: 'af_heart', text: 'No, it stays off.' },
      { speaker: 'Daniel', voice: 'am_michael', text: "Right. It's probably the charging port, not the cable. The laptop is still under guarantee, so the repair is free. We can collect it tomorrow, but it usually takes about a week to fix." },
      { speaker: 'Customer', voice: 'af_heart', text: 'A week? I really need it for a presentation on Monday.' },
      { speaker: 'Daniel', voice: 'am_michael', text: "In that case, we can lend you a replacement laptop while yours is being repaired. I'll send you an email with the details." },
    ],
    questions: [
      { id: 'L-B1-2-1', prompt: 'What does Daniel think the problem is?', options: ['The charging port', 'The charging cable', 'The laptop battery', 'The power socket'] },
      { id: 'L-B1-2-2', prompt: 'Why is the repair free?', options: ['The laptop is still under guarantee', 'It was a mistake made by TechHelp', 'The customer pays a monthly service fee', 'The problem is only a broken cable'] },
      { id: 'L-B1-2-3', prompt: 'How will the customer manage on Monday?', options: ['With a replacement laptop', 'The repair will be finished by then', "By borrowing a colleague's laptop", 'By cancelling the presentation'] },
    ],
  },
  {
    id: 'L-B2-1',
    band: 'B2',
    kind: 'Interview à la radio',
    context: "Le dirigeant d'une entreprise passée à la semaine de quatre jours répond à une journaliste.",
    lines: [
      { speaker: 'Host', voice: 'bf_emma', text: 'So, your company moved to a four-day week eighteen months ago. Has productivity actually held up?' },
      { speaker: 'Guest', voice: 'bm_fable', text: "Broadly, yes – though I'd be wary of anyone who tells you it's simple. Our output per person is roughly where it was, and sick days are down by about a third. But that didn't happen automatically. We had to cut a lot of internal meetings, and some teams found that harder than others." },
      { speaker: 'Host', voice: 'bf_emma', text: 'Which teams struggled?' },
      { speaker: 'Guest', voice: 'bm_fable', text: "Customer support, mainly. Clients don't stop calling on Fridays, so we had to stagger days off, which made scheduling a real headache at first. We're still adjusting it, to be honest." },
      { speaker: 'Host', voice: 'bf_emma', text: 'Would you go back to five days?' },
      { speaker: 'Guest', voice: 'bm_fable', text: 'Not a chance. Recruitment alone has made it worthwhile – we used to struggle to fill engineering roles, and now we get three times as many applications.' },
    ],
    questions: [
      { id: 'L-B2-1-1', prompt: 'What does the guest say about productivity?', options: ['It has stayed about the same', 'It has gone up by a third', 'It fell at first, then recovered', "It's impossible to measure"] },
      { id: 'L-B2-1-2', prompt: 'Why was it harder for customer support?', options: ['Clients still call on every weekday', 'The team had far too many meetings', 'Staff in that team took more sick days', 'The team refused the new four-day week'] },
      { id: 'L-B2-1-3', prompt: 'What benefit does the guest mention at the end?', options: ["It's easier to recruit", 'Salaries are now lower', 'Fewer clients call on Fridays', 'Meetings are much shorter'] },
    ],
  },
  {
    id: 'L-B2-2',
    band: 'B2',
    kind: 'Négociation',
    context: 'Une acheteuse discute du devis d\'un fournisseur.',
    lines: [
      { speaker: 'Buyer', voice: 'af_heart', text: "We've looked at your quote, and to be frank, it's about twelve percent above what we budgeted." },
      { speaker: 'Supplier', voice: 'bm_george', text: "I understand. The main difference is the cost of raw materials – it's gone up sharply since we last worked together." },
      { speaker: 'Buyer', voice: 'af_heart', text: "I appreciate that, but we're talking about a three-year contract. Surely there's some flexibility on volume pricing?" },
      { speaker: 'Supplier', voice: 'bm_george', text: 'There could be, if you committed to the higher volume from the start rather than increasing it gradually. That would let us plan production more efficiently.' },
      { speaker: 'Buyer', voice: 'af_heart', text: "That's a big commitment for us. What if we agreed to the higher volume from year two, with a review after the first six months?" },
      { speaker: 'Supplier', voice: 'bm_george', text: "I'd need to run that past my director, but I think we could meet you halfway on the price. I'll come back to you by Thursday." },
    ],
    questions: [
      { id: 'L-B2-2-1', prompt: "Why is the supplier's price higher than before?", options: ['Raw materials cost more', 'The contract is longer', 'The volumes are lower', 'The director changed the price'] },
      { id: 'L-B2-2-2', prompt: 'What does the supplier want in exchange for a lower price?', options: ['A commitment to higher volumes from the start', 'A shorter contract of one year instead of three', 'Payment in advance for the first six months', 'A review of the price every six months'] },
      { id: 'L-B2-2-3', prompt: 'What is the most likely outcome?', options: ['A compromise on price, if the director agrees', "The buyer accepts the supplier's original quote", 'The talks end on Thursday without any agreement', 'The buyer starts looking for a cheaper supplier'] },
    ],
  },
  {
    id: 'L-C1-1',
    band: 'C1',
    kind: 'Intervention',
    context: "Une consultante parle du feedback dans les équipes internationales.",
    lines: [
      { speaker: 'Speaker', voice: 'bf_isabella', text: "One of the things I've noticed, working with international teams, is that \"direct feedback\" means very different things depending on where you're from. A Dutch colleague once told me my presentation was \"not convincing\", and I spent the rest of the day assuming the project was dead. In fact, by her standards, she was being rather encouraging – she'd taken the time to tell me how to fix it. The British habit of wrapping criticism in layers of politeness – \"it's an interesting idea, perhaps worth revisiting\" – can be just as confusing in the other direction. Colleagues take it at face value and carry on, completely unaware that they've been told, quite firmly, to start again. So the lesson isn't that one style is better. It's that if you work across cultures, you need to make your intentions explicit, and occasionally check what was actually heard." },
    ],
    questions: [
      { id: 'L-C1-1-1', prompt: "How did the speaker first react to the Dutch colleague's comment?", options: ['They assumed the project would be dropped', 'They felt encouraged and ready to improve it', 'They asked the colleague for more detailed advice', 'They ignored it and carried on as before'] },
      { id: 'L-C1-1-2', prompt: 'What problem can British-style feedback cause?', options: ['People may not realise they are being criticised', 'It can sound far too direct to other cultures', 'It takes a very long time to give properly', 'Many colleagues find it rude and aggressive'] },
      { id: 'L-C1-1-3', prompt: "What is the speaker's main point?", options: ['Make your meaning clear and check how it was understood', 'Direct feedback works better than polite feedback in every case', 'British-style politeness should be avoided in international teams', 'Important feedback should always be given in writing, not orally'] },
    ],
  },
  {
    id: 'L-C1-2',
    band: 'C1',
    kind: 'Discussion stratégique',
    context: "Un directeur et une responsable discutent d'une expansion en Espagne.",
    lines: [
      { speaker: 'Director', voice: 'bm_fable', text: "I'm not entirely convinced we should be expanding into Spain this year. The numbers look promising on paper, but we've barely stabilised the Italian operation." },
      { speaker: 'Manager', voice: 'af_heart', text: "I take your point, but if we wait another year, we risk losing the distribution deal. They've made it fairly clear they're talking to our competitors as well." },
      { speaker: 'Director', voice: 'bm_fable', text: 'Have they actually said that, or is it a negotiating tactic?' },
      { speaker: 'Manager', voice: 'af_heart', text: "It's hard to say. But I'd rather not find out the hard way. What if we ran a limited launch – two regions, one product line – and kept the Italian team's budget ring-fenced?" },
      { speaker: 'Director', voice: 'bm_fable', text: "That's more palatable. Although I'd want clear criteria for pulling out if it isn't working by, say, the third quarter." },
      { speaker: 'Manager', voice: 'af_heart', text: "That seems entirely reasonable. I'll draft something along those lines for the board." },
    ],
    questions: [
      { id: 'L-C1-2-1', prompt: 'Why does the director hesitate?', options: ["The Italian business isn't stable yet", 'The sales figures for Spain look poor', 'The board has already said no to it', 'The distribution deal has now ended'] },
      { id: 'L-C1-2-2', prompt: 'What does the director suspect about the distributor?', options: ['It may be mentioning competitors to put on pressure', 'It has already signed a deal with a competitor', 'It cannot afford the terms of the proposed deal', 'It wants to delay the launch until next year'] },
      { id: 'L-C1-2-3', prompt: 'What do they agree on?', options: ['A smaller launch, with conditions for stopping', 'Waiting another year before entering Spain', 'A full launch across every region of Spain', "Moving the Italian team's budget to Spain"] },
    ],
  },
];
