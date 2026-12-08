import { ASSURANCES, OFFERINGS, PROCESS, STATS, TRAINING } from '@/content/offerings';
import { PROGRAMS, programEnquiryHref } from '@/content/training';
import { faqs } from '@/lib/faqs';
import { CONTACT_EMAIL, PHONES, PHONE_DISPLAY, WHATSAPP_NUMBER } from '@/lib/site';
import { contactHref, suggestServices } from '@/lib/service-match';

/**
 * The chat assistant's brain: it runs in the browser and answers only from
 * the site's own content modules. No API, no cost, no data leaves the page,
 * and it never invents an answer: when nothing matches it says so and hands
 * over to the team.
 */

export interface Action {
  label: string;
  href: string;
}

export interface Reply {
  text: string;
  bullets?: string[];
  actions?: Action[];
  /** Suggested next questions. */
  chips?: string[];
  /** What the conversation is now about, so follow-ups resolve. */
  topic?: string;
}

interface Entry {
  id: string;
  /** Title and phrases visitors use; matches here count most. */
  keywords: string;
  /** Supporting text; matches here count less. */
  body: string;
  reply: Reply;
  /** The question to offer when this entry is a near miss. */
  ask: string;
}

export const whatsappHref = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message.slice(0, 500))}`;

const CONTACT: Action = { label: 'Book a free call', href: '/contact' };
const HUMAN: Action = { label: 'Chat on WhatsApp', href: whatsappHref('Hi Krudex, I was on your website and would like to talk.') };

const ASK = {
  services: 'What services do you offer?',
  price: 'How much does a project cost?',
  time: 'How long does a project take?',
  process: 'How do you work?',
  ip: 'Who owns the source code?',
  training: 'What can students learn?',
  fees: 'What are the training fees?',
  human: 'Talk to a person',
};

// Extra words visitors use for each service, beyond what the content says.
const SERVICE_WORDS: Record<string, { words: string; contact: string[] }> = {
  'saas-web': { words: 'website web site webapp app application saas software portal dashboard crm erp ecommerce store shop booking platform backend frontend api hosting', contact: ['Web platform'] },
  mobile: { words: 'mobile app apps application ios iphone android phone flutter react native play store', contact: ['Mobile app'] },
  ai: { words: 'ai artificial intelligence ml machine learning chatbot bot gpt llm rag automation automate computer vision model assistant agent', contact: ['AI integration'] },
  design: { words: 'design designer ui ux logo brand branding figma prototype redesign identity pitch deck', contact: ['UI/UX design'] },
  'digital-marketing': { words: 'marketing google ads adwords ppc seo search ranking social media instagram facebook meta content leads traffic campaign analytics', contact: ['Google Ads', 'Digital marketing'] },
};

const PRICE: Reply = {
  text: "We don't publish fixed prices, because cost depends on scope. It starts with a free 30-minute scoping call, and you get a statement of work before any code is written. Product builds typically start at 4–6 weeks.",
  actions: [CONTACT],
  chips: [ASK.time, ASK.process, ASK.ip],
};

const FEES: Reply = {
  text: "Training fees, dates and format are shared when you enquire, so you always get the current ones. We reply within one business day.",
  actions: [{ label: 'Enquire about training', href: programEnquiryHref() }],
  chips: [ASK.training, 'How do I enrol?'],
};

const FAQ_WORDS: Record<string, string> = {
  international: 'abroad overseas usa uk us dubai europe country countries global worldwide remote timezone',
  Google: 'google ads marketing seo',
  engagement: 'process work steps start begin onboarding methodology',
  maintenance: 'support maintenance warranty after launch bugs fix retainer updates',
  IP: 'own owns ownership code source ip rights copyright lock vendor',
  minimum: 'minimum smallest small size project budget',
  messy: 'messy data incomplete clean dataset',
  security: 'security secure privacy nda gdpr hipaa soc compliance confidential encryption safe',
};

const ENTRIES: Entry[] = [
  ...OFFERINGS.map((o): Entry => ({
    id: o.id,
    keywords: `${o.title} ${o.tags.join(' ')} ${SERVICE_WORDS[o.id]?.words ?? ''}`,
    body: `${o.description} ${o.capabilities.join(' ')}`,
    ask: `Tell me about ${o.title}`,
    reply: {
      text: o.summary,
      bullets: [...o.highlights],
      actions: [
        { label: o.cta, href: o.href },
        { label: 'Discuss a project', href: contactHref(SERVICE_WORDS[o.id]?.contact ?? []) },
      ],
      chips: ['What tech do you use?', ASK.price, ASK.time],
      topic: o.id,
    },
  })),
  ...PROGRAMS.map((p): Entry => ({
    id: `program-${p.id}`,
    keywords: `${p.title} ${p.shortTitle} training course program class syllabus learn`,
    body: `${p.description} ${p.stack.join(' ')} ${p.modules.map((m) => m.title).join(' ')}`,
    ask: `Tell me about the ${p.title} course`,
    reply: {
      text: `${p.tagline} ${p.forWho}`,
      bullets: p.modules.map((m) => m.title),
      actions: [
        { label: 'See the program', href: `/training#program-${p.id}` },
        { label: 'Enquire', href: programEnquiryHref(p.id) },
      ],
      chips: ['What tech will I use?', ASK.fees, 'How do I enrol?'],
      topic: `program-${p.id}`,
    },
  })),
  {
    id: 'training',
    keywords: 'student students training course courses learn class classes program programs knowvation learnings college fresher teach',
    body: TRAINING.summary,
    ask: ASK.training,
    reply: {
      text: TRAINING.summary,
      actions: [{ label: 'See all programs', href: '/training' }],
      chips: [...PROGRAMS.map((p) => `Tell me about the ${p.title} course`), ASK.fees],
      topic: 'training',
    },
  },
  {
    id: 'enrol',
    keywords: 'enrol enroll enrollment admission join register apply signup',
    body: 'student training',
    ask: 'How do I enrol?',
    reply: {
      text: 'Enrolling takes three steps:',
      bullets: [...TRAINING.steps],
      actions: [{ label: 'Start your enquiry', href: programEnquiryHref() }],
      chips: [ASK.training, ASK.fees],
      topic: 'training',
    },
  },
  {
    id: 'services',
    keywords: 'services service offer offering provide build do capabilities',
    body: '',
    ask: ASK.services,
    reply: {
      text: 'We build products, bring them customers, and train students:',
      bullets: [...OFFERINGS.map((o) => o.title), TRAINING.title],
      actions: [{ label: 'See all services', href: '/services' }],
      chips: OFFERINGS.slice(0, 3).map((o) => `Tell me about ${o.title}`),
    },
  },
  {
    id: 'price',
    keywords: 'price prices pricing cost costs charge charges quote estimate budget rate rates expensive cheap money pay payment rupees',
    body: 'project minimum',
    ask: ASK.price,
    reply: PRICE,
  },
  {
    id: 'fees',
    keywords: 'fee fees training course cost price students batch schedule dates duration',
    body: '',
    ask: ASK.fees,
    reply: { ...FEES, topic: 'training' },
  },
  {
    id: 'time',
    keywords: 'time timeline long duration deadline weeks months fast quick quickly delivery turnaround when finish take',
    body: 'project',
    ask: ASK.time,
    reply: {
      text: 'Product builds typically start at 4–6 weeks, and larger systems take longer. You get a scope and plan after the scoping call, before any code is written.',
      actions: [CONTACT],
      chips: [ASK.process, ASK.price],
    },
  },
  {
    id: 'process',
    keywords: 'process work works working steps start begin started engagement methodology onboarding',
    body: PROCESS.map((p) => `${p.title} ${p.text}`).join(' '),
    ask: ASK.process,
    reply: {
      text: 'Four stages, from first call to launch:',
      bullets: PROCESS.map((p) => `${p.title}: ${p.text}`),
      actions: [CONTACT],
      chips: [ASK.price, ASK.ip, 'Do you offer support after launch?'],
    },
  },
  {
    id: 'contact',
    keywords: 'contact email mail phone call number whatsapp reach talk speak meeting appointment schedule',
    body: '',
    ask: 'How do I contact you?',
    reply: {
      text: `Email ${CONTACT_EMAIL} or call or WhatsApp ${PHONE_DISPLAY}. We reply within one business day.`,
      actions: [CONTACT, HUMAN, { label: 'Call us', href: `tel:${PHONES[0]}` }],
    },
  },
  {
    id: 'location',
    keywords: 'location located where office address city hyderabad telangana india based visit',
    body: '',
    ask: 'Where are you based?',
    reply: {
      text: "We're based in Hyderabad, Telangana, India, and work with clients worldwide.",
      chips: ['Do you work with international clients?', 'How do I contact you?'],
    },
  },
  {
    id: 'about',
    keywords: 'krudex company about firm agency team why choose trust different',
    body: 'who are you experience clients',
    ask: 'What makes Krudex different?',
    reply: {
      text: 'Krudex Global is an engineering firm in Hyderabad covering software, AI, design and digital marketing under one roof. What you can count on:',
      bullets: [...ASSURANCES, `${STATS[0].value} ${STATS[0].label.toLowerCase()}`],
      actions: [{ label: 'About Krudex', href: '/about' }],
      chips: [ASK.services, ASK.process],
    },
  },
  // The FAQ: engagement and training/marketing questions are covered by the
  // richer entries above, the rest answer directly.
  ...faqs
    .filter((f) => !/engagement|training for students|Google Ads/.test(f.question))
    .map((f): Entry => {
      const key = Object.keys(FAQ_WORDS).find((k) => f.question.includes(k));
      return {
        id: f.question,
        keywords: `${f.question} ${key ? FAQ_WORDS[key] : ''}`,
        body: f.answer,
        ask: f.question,
        reply: { text: f.answer, actions: [CONTACT], chips: [ASK.process, ASK.price] },
      };
    }),
];

const byId = new Map(ENTRIES.map((e) => [e.id, e]));
/** Suggested questions go straight to their answer, with no matching involved. */
const byAsk = new Map(ENTRIES.map((e) => [e.ask.toLowerCase(), e]));
const entry = (id: string, topic?: string): Reply => {
  const reply = byId.get(id)!.reply;
  return { ...reply, topic: reply.topic ?? topic };
};

/* ── Text matching ───────────────────────────────────────────────────── */

const STOP = new Set(
  'a an and any are as at be been but by can could did do does for from get give go had has have how i if in into is it its just know let like looking me my need of on one or our please show so some something tell than that the their them there they this to us use want was we were what which who will with would you your about also really im id ive u ur pls plz krudex'.split(' ')
);

const stem = (w: string) =>
  w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '') : w.length === 4 ? w.replace(/s$/, '') : w;

const tokens = (text: string) => text.toLowerCase().replace(/['’]/g, '').match(/[a-z0-9]+/g) ?? [];
const terms = (text: string) => [...new Set(tokens(text).filter((w) => !STOP.has(w)).map(stem))];

const INDEX = ENTRIES.map((e) => ({ e, kw: new Set(terms(e.keywords)), body: new Set(terms(e.body)) }));

const DF = new Map<string, number>();
for (const d of INDEX) for (const t of new Set([...d.kw, ...d.body])) DF.set(t, (DF.get(t) ?? 0) + 1);
// Whole words visitors are expected to use; misspellings snap to these.
const VOCAB = [...new Set(tokens(ENTRIES.map((e) => e.keywords).join(' ')))].filter((w) => w.length > 4 && !STOP.has(w));
// Rare words say more about what someone is asking than common ones.
const weight = (t: string) => Math.log(1 + INDEX.length / (DF.get(t) ?? 1));

/** True when the words differ by one typo: insert, delete, replace or swap. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x: string, n: number) => x.slice(i + n);
  return (
    rest(a, 1) === rest(b, 1) ||
    rest(a, 1) === rest(b, 0) ||
    rest(a, 0) === rest(b, 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, 2) === rest(b, 2))
  );
}

const correct = (w: string) =>
  w.length < 5 || STOP.has(w) || DF.has(stem(w)) ? w : (VOCAB.find((v) => v[0] === w[0] && oneTypo(w, v)) ?? w);

function rank(query: string) {
  const q = terms(query);
  const total = q.reduce((n, t) => n + weight(t), 0);
  if (!total) return [];
  return INDEX.map(({ e, kw, body }) => ({
    e,
    score: q.reduce((n, t) => n + weight(t) * (kw.has(t) ? 1 : body.has(t) ? 0.4 : 0), 0) / total,
  }))
    .filter((r) => r.score > 0.15)
    .sort((a, b) => b.score - a.score);
}

/* ── Conversation ────────────────────────────────────────────────────── */

export const STARTERS = {
  build: 'I want to build a product',
  grow: 'Tell me about Google Ads & Digital Marketing',
  learn: ASK.training,
  price: ASK.price,
};

const isTraining = (topic?: string) => topic === 'training' || !!topic?.startsWith('program-');

/** Follow-ups that only make sense given what we were just talking about. */
function followUp(text: string, topic?: string): Reply | null {
  if (!topic) return null;
  if (isTraining(topic) && /\b(fees?|cost|price|pricing|how much|dates?|duration|how long|schedule|batch)\b/.test(text)) {
    return { ...FEES, topic };
  }
  if (!/\b(tech|technology|technologies|stack|tools?|languages?|framework|more|details?|include[sd]?)\b/.test(text)) return null;
  // "more about SEO" names a new subject, so leave it to the search.
  const rest = text.replace(/\b(tech|technology|technologies|stack|tools?|languages?|frameworks?|more|details?|included?|includes|learn)\b/g, '');
  if (terms(rest).length) return null;

  const offering = OFFERINGS.find((o) => o.id === topic);
  if (offering) {
    return { text: `${offering.title} covers:`, bullets: offering.capabilities, actions: [{ label: offering.cta, href: offering.href }], chips: [ASK.price, ASK.process], topic };
  }
  const program = PROGRAMS.find((p) => `program-${p.id}` === topic);
  if (program) {
    return { text: `You'll work with ${program.stack.join(', ')}. ${program.capstone}`, actions: [{ label: 'See the program', href: `/training#program-${program.id}` }], chips: [ASK.fees, 'How do I enrol?'], topic };
  }
  return null;
}

export function answer(input: string, topic?: string): Reply {
  const text = tokens(input).map(correct).join(' ');
  const short = text.split(' ').length <= 5;

  if (/\S+@\S+\.\w+/.test(input) || /(?:\d[\s-]?){9,}/.test(input)) {
    return {
      text: "Thanks, but this chat doesn't save or send anything, so our team won't see those details. Please use one of these instead:",
      actions: [CONTACT, HUMAN],
      topic,
    };
  }
  if (/\b(human|real person|someone|agent|representative)\b/.test(text) && /\b(talk|speak|chat|connect|human|person)\b/.test(text) || /\btalk to a person\b/.test(text)) {
    return { text: 'Of course. Pick whichever is easier, and our team replies within one business day.', actions: [HUMAN, CONTACT, { label: 'Call us', href: `tel:${PHONES[0]}` }], topic };
  }
  if (/\b(are you|is this) (a |an )?(bot|robot|ai|human|real)\b|\bwho are you\b/.test(text)) {
    return { text: "I'm an automated assistant. I answer from the information on this website, and I can connect you with our team for anything else.", chips: [ASK.services, ASK.human], topic };
  }
  if (short && /^(hi|hii+|hello|hey+|hlo|namaste|good (morning|afternoon|evening))\b/.test(text) && terms(text.replace(/^(hii*|hello|hey+|hlo|namaste|good (morning|afternoon|evening))( there)?/, '')).length === 0) {
    return { text: 'Hello! What can I help you with?', chips: [STARTERS.build, ASK.services, ASK.training], topic };
  }
  if (short && /\b(thanks?|thank you|thx|great|awesome|perfect|cool)\b/.test(text) && text.split(' ').length <= 3) {
    return { text: "You're welcome! Anything else?", chips: [ASK.services, ASK.human], topic };
  }
  if (short && /^(bye|goodbye|see you|ok bye)\b/.test(text)) {
    return { text: 'Thanks for stopping by. We are one message away whenever you need us.', actions: [CONTACT], topic };
  }
  if (text === tokens(STARTERS.build).join(' ')) {
    return {
      text: "Great. Tell me in a sentence what you'd like to build, and I'll point you to the right services. Or pick one:",
      chips: OFFERINGS.slice(0, 4).map((o) => `Tell me about ${o.title}`),
    };
  }

  const exact = byAsk.get(input.trim().toLowerCase());
  if (exact) return entry(exact.id, topic);

  const follow = followUp(text, topic);
  if (follow) return follow;

  // "I want an app for my gym": a project brief rather than a question.
  if (/\b(i|we|my|our)\b/.test(text) && /\b(want|need|build|create|make|develop|launch|looking for|have an idea|redesign|grow|improve)\b/.test(text) && !/\b(learn|study|student|course|training|how (much|long)|who owns)\b/.test(text)) {
    const services = suggestServices(input);
    if (services.length) {
      return {
        text: 'That sounds like a good fit for us. Based on what you said, this would cover it:',
        bullets: services,
        actions: [
          { label: 'Start your inquiry', href: contactHref(services) },
          { label: 'Send on WhatsApp', href: whatsappHref(`Hi Krudex, ${input}`) },
        ],
        chips: [ASK.price, ASK.time, ASK.process],
        topic: OFFERINGS.find((o) => SERVICE_WORDS[o.id].contact.includes(services[0]))?.id ?? topic,
      };
    }
  }

  // Broad intents that share too many words with other topics to rank well.
  if (/\b(how much|pric(e|es|ing)|costs?|quote|quotation|estimate|budget|fees?|charges?)\b/.test(text)) {
    return entry(/\b(course|training|student|class|fees?|learn)\b/.test(text) ? 'fees' : 'price', topic);
  }
  if (/\bhow long\b/.test(text)) return entry('time', topic);
  if (/\b(what|which) (tech|technology|technologies|tech stack|stack|tools?|languages?|frameworks?)\b/.test(text)) {
    return {
      text: 'It depends on what we are building. Which area are you interested in?',
      chips: OFFERINGS.slice(0, 4).map((o) => `Tell me about ${o.title}`),
      topic,
    };
  }
  if (/\bwhat (do|can) (you|u|krudex) (guys )?(do|offer|build|make)\b|^(tell me )?more$/.test(text)) return entry('services', topic);
  if (/\b(start|begin|kick ?off)\b.*\bproject\b|\bget started\b/.test(text)) return entry('process', topic);

  const ranked = rank(text);
  const [best] = ranked;
  if (best && best.score >= 0.45) return entry(best.e.id, topic);

  if (best) {
    return {
      text: "I'm not sure I have that one. Did you mean:",
      chips: ranked.slice(0, 3).map((r) => r.e.ask),
      actions: [{ label: 'Ask our team', href: whatsappHref(`Hi Krudex, I have a question: ${input}`) }],
      topic,
    };
  }
  return {
    text: "I don't have an answer for that, but our team will. You can send them your question as it is:",
    actions: [{ label: 'Send on WhatsApp', href: whatsappHref(`Hi Krudex, I have a question: ${input}`) }, { label: 'Contact form', href: '/contact' }],
    chips: [ASK.services, ASK.training],
    topic,
  };
}

