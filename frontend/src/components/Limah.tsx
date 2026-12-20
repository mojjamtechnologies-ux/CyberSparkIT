import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, MessageCircle, Send, Volume2, VolumeX, X } from 'lucide-react';
import { api, ChatConfig, ChatReply } from '../lib/api';
import { speak, stopSpeaking, voiceSupported } from '../lib/voice';
import '../enhancements.css';

type Msg = { from: 'bot' | 'me'; text: string; link?: ChatReply['link'] };
const FALLBACK: ChatConfig = {
  enabled: true, name: 'Limah', greeting: 'Hello, I am Limah, your CyberSpark assistant.',
  intro: 'CyberSpark IT Solutions builds websites, mobile apps, custom business utility apps and AI-powered automations for growing businesses. I am ready to help. What would you like to know?',
  fallback: 'I am sorry, I could not reach my notes just now. Please call us or leave a message.', suggestions: ['What services do you offer?', 'Do you offer training?', 'How can I contact you?'],
};
const VOICE_KEY = 'limah_voice';
const readVoicePref = () => { try { return localStorage.getItem(VOICE_KEY) !== 'off'; } catch { return true; } };

export default function Limah() {
  const [cfg, setCfg] = useState<ChatConfig>(FALLBACK);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [talking, setTalking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(readVoicePref);
  const [listening, setListening] = useState(false);
  const greeted = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cfgRef = useRef(cfg); cfgRef.current = cfg;
  const voiceRef = useRef(voiceOn); voiceRef.current = voiceOn;

  useEffect(() => { api.get<ChatConfig>('/chatbot/config').then((r) => setCfg({ ...FALLBACK, ...r.data })).catch(() => undefined); }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy]);
  useEffect(() => () => stopSpeaking(), []);

  const say = useCallback((t: string) => {
    if (!voiceRef.current || !voiceSupported) return;
    speak(t, () => setTalking(true)).finally(() => setTalking(false));
  }, []);

  const start = () => {
    setOpen(true);
    setTimeout(() => input.current?.focus(), 50);
    if (greeted.current) return;
    greeted.current = true;
    const c = cfgRef.current;
    setMsgs([{ from: 'bot', text: c.greeting }, ...(c.intro ? [{ from: 'bot' as const, text: c.intro }] : [])]);
    say(`${c.greeting} ${c.intro}`); // spoken straight after the click, which browsers require
  };
  const close = () => { setOpen(false); stopSpeaking(); setTalking(false); };
  const toggleVoice = () => {
    const on = !voiceOn; setVoiceOn(on);
    try { localStorage.setItem(VOICE_KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
    if (!on) { stopSpeaking(); setTalking(false); }
  };

  const ask = async (q: string) => {
    const message = q.trim(); if (!message || busy) return;
    stopSpeaking(); setTalking(false);
    setMsgs((m) => [...m, { from: 'me', text: message }]); setText(''); setBusy(true);
    try {
      const { data } = await api.post<ChatReply>('/chatbot/ask', { message });
      setMsgs((m) => [...m, { from: 'bot', text: data.answer, link: data.link }]); say(data.answer);
    } catch {
      const t = cfgRef.current.fallback;
      setMsgs((m) => [...m, { from: 'bot', text: t, link: { label: 'Contact us', to: '/contact' } }]); say(t);
    } finally { setBusy(false); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void ask(text); };

  const SR = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;
  const listen = () => {
    if (!SR || listening) return;
    stopSpeaking(); setTalking(false);
    const rec = new SR(); rec.lang = 'en-NG'; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false); rec.onerror = () => setListening(false);
    rec.onresult = (ev: any) => { const t = ev.results?.[0]?.[0]?.transcript; if (t) void ask(t); };
    try { rec.start(); } catch { setListening(false); }
  };

  if (!cfg.enabled) return null;
  return (
    <>
      {!open && (
        <button type="button" className="limah-fab" onClick={start} aria-label={`Chat with ${cfg.name}`}>
          <span className="limah-avatar"><MessageCircle size={26} aria-hidden="true" /></span>
          <span className="limah-fab-label">Chat with {cfg.name}</span>
        </button>
      )}
      {open && (
        <section className="limah-panel" role="dialog" aria-label={`${cfg.name} assistant`} onKeyDown={(e) => e.key === 'Escape' && close()}>
          <header className="limah-head">
            <span className={`limah-avatar sm${talking ? ' talking' : ''}`} aria-hidden="true">{cfg.name.charAt(0).toUpperCase()}</span>
            <div><strong>{cfg.name}</strong><small>{talking ? 'Speaking…' : listening ? 'Listening…' : 'CyberSpark assistant'}</small></div>
            <div className="limah-head-actions">
              {voiceSupported && <button type="button" onClick={toggleVoice} aria-pressed={voiceOn} aria-label={voiceOn ? 'Turn voice off' : 'Turn voice on'}>{voiceOn ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>}
              <button type="button" onClick={close} aria-label="Close chat"><X size={18} /></button>
            </div>
          </header>
          <div className="limah-log" ref={log} role="log" aria-live="polite">
            {msgs.map((m, k) => (
              <div key={k} className={`limah-msg ${m.from}`}>
                <p>{m.text}</p>
                {m.link && (/^https?:/i.test(m.link.to) ? <a className="limah-link" href={m.link.to} target="_blank" rel="noopener noreferrer">{m.link.label} →</a> : <Link className="limah-link" to={m.link.to} onClick={() => setOpen(false)}>{m.link.label} →</Link>)}
              </div>
            ))}
            {busy && <div className="limah-msg bot"><p className="limah-typing" aria-label="Limah is typing"><i /><i /><i /></p></div>}
            {msgs.length <= 2 && !busy && cfg.suggestions.length > 0 && <div className="limah-chips">{cfg.suggestions.map((s) => <button type="button" key={s} onClick={() => ask(s)}>{s}</button>)}</div>}
          </div>
          <form className="limah-form" onSubmit={submit}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Ask ${cfg.name} anything…`} maxLength={300} aria-label="Your message" />
            {SR && <button type="button" className={`limah-mic${listening ? ' on' : ''}`} onClick={listen} aria-label="Speak your question"><Mic size={18} /></button>}
            <button className="limah-send" disabled={busy || !text.trim()} aria-label="Send"><Send size={18} /></button>
          </form>
        </section>
      )}
    </>
  );
}
