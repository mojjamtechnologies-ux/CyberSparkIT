import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api, ChatReply } from '../lib/api';
import Modal from '../components/Modal';
import ResourceManager from './ResourceManager';
import { useAuth } from './auth';
import { adminApi, errMsg } from './adminApi';
import '../enhancements.css';

type Unanswered = { question: string; count: number; ids: string[]; last: string };
const DEFAULT = { enabled: true, name: 'Limah', greeting: '', intro: '', fallback: '', suggestions: '' };

export default function ChatbotAdmin() {
  const isAdmin = useAuth().user?.role === 'admin';
  const [s, setS] = useState(DEFAULT);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const [un, setUn] = useState<Unanswered[]>([]);
  const [teach, setTeach] = useState<{ ids: string[]; question: string; keywords: string; answer: string } | null>(null);
  const [teachErr, setTeachErr] = useState('');
  const [ver, setVer] = useState(0);
  const [probe, setProbe] = useState(''); const [reply, setReply] = useState<ChatReply | null>(null);

  const loadUn = useCallback(() => { adminApi.get('/admin/chatbot/unanswered').then((r) => setUn(r.data)).catch(() => undefined); }, []);
  useEffect(() => {
    adminApi.get('/admin/settings').then((r) => { const c = r.data.chatbot; if (c) setS({ ...DEFAULT, ...c, suggestions: (c.suggestions || []).join('\n') }); else api.get('/chatbot/config').then((d) => setS({ ...DEFAULT, ...d.data, suggestions: (d.data.suggestions || []).join('\n') })); }).catch((e) => setErr(errMsg(e)));
    loadUn();
  }, [loadUn]);

  const save = async (e: FormEvent) => {
    e.preventDefault(); setMsg(''); setErr('');
    try {
      await adminApi.put('/admin/settings/chatbot', { enabled: s.enabled, name: s.name, greeting: s.greeting, intro: s.intro, fallback: s.fallback, suggestions: s.suggestions.split('\n').map((x) => x.trim()).filter(Boolean) });
      setMsg('Saved. Limah uses the new wording within a minute.');
    } catch (x) { setErr(errMsg(x, 'Could not save. Check that no field is empty.')); }
  };
  const saveTeach = async (e: FormEvent) => {
    e.preventDefault(); if (!teach) return; setTeachErr('');
    try {
      await adminApi.post('/admin/chatbot/knowledge', { question: teach.question, keywords: teach.keywords, answer: teach.answer, published: true });
      if (teach.ids.length) await adminApi.post('/admin/chatbot/unanswered/dismiss', { ids: teach.ids });
      setTeach(null); setVer((v) => v + 1); loadUn();
    } catch (x) { setTeachErr(errMsg(x, 'Could not save')); }
  };
  const dismiss = async (u: Unanswered) => { try { await adminApi.post('/admin/chatbot/unanswered/dismiss', { ids: u.ids }); loadUn(); } catch (x) { setErr(errMsg(x)); } };
  const test = async (e: FormEvent) => { e.preventDefault(); if (!probe.trim()) return; try { setReply((await api.post<ChatReply>('/chatbot/ask', { message: probe })).data); loadUn(); } catch { setReply({ answer: 'Could not reach the server.', matched: false }); } };

  return (
    <>
      <h1>Limah chatbot</h1>
      <p className="muted">Limah greets visitors with a female voice, introduces CyberSpark and answers questions. She learns from the questions and answers you add below, and also uses your services, courses, FAQs and contact details automatically.</p>
      {msg && <p className="ok" role="status">{msg}</p>}{err && <p className="err" role="alert">{err}</p>}
      {!isAdmin && <p className="muted">You have view-only access.</p>}
      <div className="split">
        <form className="card form" onSubmit={save}>
          <h2>Greeting &amp; behaviour</h2>
          <label className="check"><input type="checkbox" checked={s.enabled} disabled={!isAdmin} onChange={(e) => setS({ ...s, enabled: e.target.checked })} /><span>Show Limah on the website</span></label>
          <label>Name<input value={s.name} maxLength={30} required disabled={!isAdmin} onChange={(e) => setS({ ...s, name: e.target.value })} /></label>
          <label>Greeting (spoken first)<textarea rows={2} required value={s.greeting} disabled={!isAdmin} onChange={(e) => setS({ ...s, greeting: e.target.value })} /></label>
          <label>Short introduction of the app (spoken after the greeting)<textarea rows={4} value={s.intro} disabled={!isAdmin} onChange={(e) => setS({ ...s, intro: e.target.value })} /></label>
          <label>When she does not know the answer<textarea rows={3} required value={s.fallback} disabled={!isAdmin} onChange={(e) => setS({ ...s, fallback: e.target.value })} /></label>
          <label>Suggested questions (one per line, up to 6)<textarea rows={4} value={s.suggestions} disabled={!isAdmin} onChange={(e) => setS({ ...s, suggestions: e.target.value })} /></label>
          {isAdmin && <button className="btn btn-blue">Save</button>}
        </form>
        <div className="card">
          <h2>Try Limah</h2>
          <form className="form" onSubmit={test}><label>Ask a question<input value={probe} onChange={(e) => setProbe(e.target.value)} placeholder="e.g. Do you build mobile apps?" /></label><button className="btn btn-outline">Ask</button></form>
          {reply && <p className="msg" style={{ marginTop: '.8rem' }}>{reply.answer}<br /><small>{reply.matched ? '✔ Answered from her knowledge' : '✘ Not known yet. It is now listed below so you can teach her.'}</small></p>}
          <h2 style={{ marginTop: '1.4rem' }}>Questions she could not answer</h2>
          <p className="muted">Only the question text is saved, never names or contact details. Teach her an answer, or dismiss it.</p>
          {un.length === 0 ? <p className="status">Nothing waiting. Limah is coping well.</p> : un.map((u) => (
            <div className="teach" key={u.ids[0]}><span>{u.question}{u.count > 1 && <small> · asked {u.count} times</small>}</span>
              {isAdmin && <><button className="btn btn-blue" onClick={() => { setTeachErr(''); setTeach({ ids: u.ids, question: u.question, keywords: '', answer: '' }); }}>Teach</button><button className="btn btn-outline" onClick={() => dismiss(u)}>Dismiss</button></>}</div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: '2rem' }}>
        <ResourceManager key={ver} title="What Limah knows" endpoint="/admin/chatbot/knowledge" toggleKey="published"
          blank={{ question: '', keywords: '', answer: '', link_label: '', link_to: '', published: true, sort: 0 }}
          note="Add a question and its answer. Keywords are extra words visitors might use (comma-separated), for example: price, cost, how much."
          fields={[
            { name: 'question', label: 'Question (as a visitor might ask it)', type: 'text', required: true },
            { name: 'keywords', label: 'Keywords (comma-separated, optional)', type: 'text' },
            { name: 'answer', label: 'Answer', type: 'textarea', required: true },
            { name: 'link_label', label: 'Button text under the answer (optional)', type: 'text' },
            { name: 'link_to', label: 'Button link, e.g. /contact or https://… (optional)', type: 'text' },
            { name: 'sort', label: 'Order', type: 'number' }, { name: 'published', label: 'Limah may use this', type: 'checkbox' },
          ]}
          cols={[{ h: 'Question', cell: (r) => r.question }, { h: 'Answer', cell: (r) => String(r.answer).slice(0, 90) }, { h: 'Keywords', cell: (r) => r.keywords || '-' }]} />
      </div>
      <Modal open={!!teach} onClose={() => setTeach(null)} title="Teach Limah">
        {teach && (
          <form className="form" onSubmit={saveTeach}>
            <label>Question *<input required minLength={3} value={teach.question} onChange={(e) => setTeach({ ...teach, question: e.target.value })} /></label>
            <label>Answer *<textarea rows={4} required value={teach.answer} onChange={(e) => setTeach({ ...teach, answer: e.target.value })} /></label>
            <label>Keywords (comma-separated, optional)<input value={teach.keywords} onChange={(e) => setTeach({ ...teach, keywords: e.target.value })} /></label>
            {teachErr && <p className="err" role="alert">{teachErr}</p>}
            <button className="btn btn-primary">Save answer</button>
          </form>
        )}
      </Modal>
    </>
  );
}
