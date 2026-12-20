// Public API for "Limah", the website assistant.
// She answers from (1) what the admin taught her (chatbot_knowledge), (2) the site's own services, courses
// and FAQs, and (3) the contact details in site settings. No third-party AI service is needed.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../supabase.js';

const r = Router();

export const DEFAULTS = {
  enabled: true,
  name: 'Limah',
  greeting: 'Hello, I am Limah, your CyberSpark assistant.',
  intro: 'CyberSpark IT Solutions builds websites, mobile apps, custom business utility apps and AI-powered automations for growing businesses. I am ready to help. What would you like to know?',
  fallback: 'I am sorry, I do not have an answer for that yet. Please leave us a message or call us and a member of the team will gladly help.',
  suggestions: ['What services do you offer?', 'Do you offer training?', 'How do I get a quotation?', 'How can I contact you?'],
};

const STOP = new Set('a an the and or of to for in on at is are am be do does did can could would should will you your yours i me my we us our it its this that these those with about from by as if any some what which who whom how when where why please tell want need like have has had get got there their they them then than so not no yes just also very more most much many into out up'.split(' '));
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s+&/-]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (w) => (w.length > 3 ? w.replace(/(ing|ed|es|s)$/, '') : w);
const tokens = (s) => [...new Set(norm(s).split(' ').filter((w) => w.length > 1 && !STOP.has(w)).map(stem))];

// Friendly small talk that never needs the database.
const SMALL = [
  [/^(hi|hello|hey|good (morning|afternoon|evening)|howdy|greetings)\b/, 'Hello! I am Limah. Ask me about our services, training, pricing or how to reach us.'],
  [/^(thanks|thank you|thx|cheers|great|ok|okay|nice)\b/, 'You are most welcome! Is there anything else I can help you with?'],
  [/^(bye|goodbye|see you|good night)\b/, 'Goodbye, and thank you for visiting CyberSpark. Have a lovely day!'],
  [/\b(who are you|your name|what are you|are you (a )?(bot|robot|human|real))\b/, 'I am Limah, the virtual assistant for CyberSpark IT Solutions. I can answer questions about what we do, and point you to the right person when you need one.'],
];

let cache = { at: 0, cfg: null };
async function config() {
  if (cache.cfg && Date.now() - cache.at < 30_000) return cache.cfg;
  const { data } = await db.from('site_settings').select('key,value').in('key', ['chatbot', 'contact']);
  const m = Object.fromEntries((data || []).map((x) => [x.key, x.value]));
  cache = { at: Date.now(), cfg: { bot: { ...DEFAULTS, ...(m.chatbot || {}) }, contact: m.contact || null } };
  return cache.cfg;
}

r.get('/config', async (_req, res) => {
  try { res.json((await config()).bot); } catch { res.json(DEFAULTS); }
});

function score(q, qTokens, { text, keywords = '', boost = 1 }) {
  let s = 0;
  const kw = String(keywords).split(',').map(norm).filter(Boolean);
  for (const k of kw) if (k && (` ${q} `).includes(` ${k} `)) s += 4 * Math.max(1, k.split(' ').length);
  const t = tokens(text);
  let hit = 0;
  for (const w of qTokens) if (t.some((x) => x === w || (w.length >= 3 && x.length >= 3 && (x.startsWith(w) || w.startsWith(x))))) hit += 1;
  if (hit) s += hit * 3 + (hit === qTokens.length ? 2 : 0); // matching every word of the question counts extra
  return s * boost;
}

const askLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'You are asking very quickly. Please wait a moment.' } });

r.post('/ask', askLimiter, async (req, res) => {
  const p = z.object({ message: z.string().trim().min(1).max(300) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Please type a question.' });
  const raw = p.data.message, q = norm(raw), qTokens = tokens(raw);
  try {
    const { bot, contact } = await config();
    if (bot.enabled === false) return res.json({ answer: bot.fallback, matched: false });
    for (const [re, a] of SMALL) if (re.test(q) && qTokens.length <= 3) return res.json({ answer: a, matched: true });

    const [kn, sv, co, fq] = await Promise.all([
      db.from('chatbot_knowledge').select('question,keywords,answer,link_label,link_to').eq('published', true).limit(500),
      db.from('services').select('slug,kind,title,summary').eq('published', true),
      db.from('courses').select('title,description,duration,mode,fee_ngn,category').eq('published', true),
      db.from('faqs').select('question,answer').eq('published', true),
    ]);
    const cands = [];
    for (const k of kn.data || []) cands.push({ s: score(q, qTokens, { text: k.question, keywords: k.keywords, boost: 1.6 }), answer: k.answer, link: k.link_to ? { label: k.link_label || 'Open', to: k.link_to } : null });
    for (const f of fq.data || []) cands.push({ s: score(q, qTokens, { text: f.question }), answer: f.answer });
    for (const s of sv.data || []) cands.push({ s: score(q, qTokens, { text: s.title, keywords: s.slug.replace(/-/g, ' ') }), answer: `${s.title}: ${s.summary}`, link: s.kind === 'service' ? { label: 'Learn more', to: `/services/${s.slug}` } : { label: 'See our solutions', to: '/solutions' } });
    for (const c of co.data || []) {
      const fee = c.fee_ngn != null ? ` Fee: ₦${Number(c.fee_ngn).toLocaleString('en-NG')}.` : '';
      cands.push({ s: score(q, qTokens, { text: `${c.title} ${c.category || ''}`, keywords: 'course training class' }) * 0.9, answer: `${c.title}${c.duration ? ` (${c.duration})` : ''}: ${c.description.slice(0, 220)}${c.description.length > 220 ? '…' : ''}${fee}`, link: { label: 'View training', to: '/training' } });
    }
    // Generic questions about the lists themselves.
    if (/\b(service|services|offer|do you do|what do you)\b/.test(q) && (sv.data || []).some((s) => s.kind === 'service')) {
      cands.push({ s: 5, answer: `We offer: ${(sv.data || []).filter((s) => s.kind === 'service').map((s) => s.title).join(', ')}.`, link: { label: 'View all services', to: '/services' } });
    }
    if (/\b(train|training|course|courses|learn|mentor|mentorship|class|classes)\b/.test(q)) {
      const names = (co.data || []).map((c) => c.title);
      cands.push({ s: 5, answer: names.length ? `Our current training programmes: ${names.join(', ')}. They run onsite or online.` : 'We run onsite and online technology training and mentorship. Dates are announced on the Training page.', link: { label: 'View training', to: '/training' } });
    }
    if (/\b(contact|call|phone|number|email|mail|address|location|located|office|where|reach|whatsapp)\b/.test(q) && contact) {
      cands.push({ s: 6, answer: `You can reach us on ${contact.phones.join(' or ')}, by email at ${contact.email}. Our office is at ${contact.address}`, link: { label: 'Contact us', to: '/contact' } });
    }
    if (/\b(quote|quotation|price|pricing|cost|how much|budget|estimate|consult|consultation|book|appointment)\b/.test(q)) {
      cands.push({ s: 4, answer: 'Pricing depends on what you need. Tell us about your business and we will prepare a clear quotation, or book a free consultation and we will talk it through with you.', link: { label: 'Get a free consultation', to: '/contact?intent=consultation' } });
    }
    cands.sort((a, b) => b.s - a.s);
    const best = cands[0];
    if (best && best.s >= 4) return res.json({ answer: best.answer, link: best.link || null, matched: true });

    db.from('chatbot_logs').insert({ question: raw.slice(0, 300) }).then(() => undefined, () => undefined); // question text only
    res.json({ answer: bot.fallback, link: { label: 'Contact us', to: '/contact' }, matched: false });
  } catch (e) {
    console.error('chatbot:', e?.message);
    res.json({ answer: DEFAULTS.fallback, link: { label: 'Contact us', to: '/contact' }, matched: false });
  }
});

export default r;
