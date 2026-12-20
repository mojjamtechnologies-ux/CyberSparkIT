import { ReactNode, useRef, useState } from 'react';
import { Bold, Code, Heading2, Heading3, Image as ImageIcon, Italic, Link2, List, ListOrdered, Minus, Quote, Strikethrough, Underline } from 'lucide-react';
import { RichText } from '../lib/richtext';
import '../enhancements.css';

type Props = { value: string; onChange: (v: string) => void; required?: boolean };

/** Word-style toolbar for blog articles. Writes simple formatting marks, shown as a live preview. */
export default function RichTextEditor({ value, onChange, required }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const edit = (fn: (before: string, sel: string, after: string) => { text: string; from: number; to: number }) => {
    const el = ta.current; if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const r = fn(value.slice(0, a), value.slice(a, b), value.slice(b));
    onChange(r.text);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.from, r.to); });
  };
  const wrap = (L: string, R = L, ph = 'text') => () => edit((bf, sel, af) => { const m = sel || ph; return { text: bf + L + m + R + af, from: bf.length + L.length, to: bf.length + L.length + m.length }; });
  const linePrefix = (prefix: string | ((i: number) => string)) => () => edit((bf, sel, af) => {
    const start = bf.lastIndexOf('\n') + 1, head = bf.slice(0, start), cur = bf.slice(start) + sel;
    const lines = (cur || 'text').split('\n').map((l, i) => (typeof prefix === 'function' ? prefix(i) : prefix) + l.replace(/^(#{1,3}\s+|[-*]\s+|\d+[.)]\s+|>\s?)/, ''));
    const text = lines.join('\n');
    return { text: head + text + af, from: head.length, to: head.length + text.length };
  });
  const link = () => { const url = window.prompt('Link address (https://…)', 'https://'); if (!url || url === 'https://') return; edit((bf, sel, af) => { const t = sel || 'link text'; const s = `[${t}](${url})`; return { text: bf + s + af, from: bf.length + 1, to: bf.length + 1 + t.length }; }); };
  const image = () => { const url = window.prompt('Image address (https://…)', 'https://'); if (!url || url === 'https://') return; const alt = window.prompt('Short description of the image (caption)', '') || ''; edit((bf, _s, af) => { const s = `\n\n![${alt}](${url})\n\n`; return { text: bf + s + af, from: bf.length + s.length, to: bf.length + s.length }; }); };
  const rule = () => edit((bf, _s, af) => { const s = '\n\n---\n\n'; return { text: bf + s + af, from: bf.length + s.length, to: bf.length + s.length }; });

  const onKey = (e: React.KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    const map: Record<string, () => void> = { b: wrap('**'), i: wrap('*'), u: wrap('++'), k: link };
    if (map[k]) { e.preventDefault(); map[k](); }
  };

  const B = (label: string, icon: ReactNode, run: () => void) => <button type="button" title={label} aria-label={label} onClick={run} disabled={preview}>{icon}</button>;
  return (
    <div className="rte">
      <div className="rte-bar" role="toolbar" aria-label="Text formatting">
        {B('Bold (Ctrl+B)', <Bold size={16} />, wrap('**'))}
        {B('Italic (Ctrl+I)', <Italic size={16} />, wrap('*'))}
        {B('Underline (Ctrl+U)', <Underline size={16} />, wrap('++'))}
        {B('Strikethrough', <Strikethrough size={16} />, wrap('~~'))}
        <span className="rte-sep" />
        {B('Heading', <Heading2 size={17} />, linePrefix('## '))}
        {B('Sub-heading', <Heading3 size={17} />, linePrefix('### '))}
        <span className="rte-sep" />
        {B('Bulleted list', <List size={17} />, linePrefix('- '))}
        {B('Numbered list', <ListOrdered size={17} />, linePrefix((i) => `${i + 1}. `))}
        {B('Quote', <Quote size={16} />, linePrefix('> '))}
        <span className="rte-sep" />
        {B('Link (Ctrl+K)', <Link2 size={16} />, link)}
        {B('Image', <ImageIcon size={16} />, image)}
        {B('Code', <Code size={16} />, wrap('`', '`', 'code'))}
        {B('Divider line', <Minus size={16} />, rule)}
        <span style={{ flex: 1 }} />
        <button type="button" className={preview ? 'on' : ''} aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button>
      </div>
      {preview
        ? <div className="rte-preview">{value.trim() ? <RichText text={value} /> : <p className="muted">Nothing to preview yet.</p>}</div>
        : <textarea ref={ta} value={value} required={required} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey} aria-label="Article text" />}
      <small>Select text, then use the buttons. Leave a blank line between paragraphs. Use Preview to see how readers will see it.</small>
    </div>
  );
}
