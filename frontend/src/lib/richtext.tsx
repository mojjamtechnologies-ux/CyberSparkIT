import { ReactNode } from 'react';
import '../enhancements.css';

/*
 * Small, safe formatter for blog articles (no HTML is ever injected).
 * Supported:  ## Heading   ### Sub-heading   **bold**   *italic*   ++underline++   ~~strike~~   `code`
 *             [link text](https://…)   ![alt](https://image)   - bullet   1. numbered   > quote   ---  divider
 * Older posts (plain paragraphs and "## " headings) keep working unchanged.
 */
const safeHref = (u: string) => (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u.trim()) ? u.trim() : null);
const INLINE = /(`[^`]+`)|(\*\*[^*]+?\*\*)|(~~[^~]+?~~)|(\+\+[^+]+?\+\+)|(\*[^*\s](?:[^*]*[^*\s])?\*)|(\[[^\]]+\]\([^)\s]+\))/;

function inline(s: string, k = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = s, n = 0;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index) out.push(rest.slice(0, m.index));
    const t = m[0], key = `${k}${n++}`;
    if (t.startsWith('`')) out.push(<code key={key}>{t.slice(1, -1)}</code>);
    else if (t.startsWith('**')) out.push(<strong key={key}>{inline(t.slice(2, -2), key)}</strong>);
    else if (t.startsWith('~~')) out.push(<s key={key}>{inline(t.slice(2, -2), key)}</s>);
    else if (t.startsWith('++')) out.push(<u key={key}>{inline(t.slice(2, -2), key)}</u>);
    else if (t.startsWith('*')) out.push(<em key={key}>{inline(t.slice(1, -1), key)}</em>);
    else {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t)!;
      const href = safeHref(lm[2]);
      const ext = href && /^https?:/i.test(href);
      out.push(href ? <a key={key} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inline(lm[1], key)}</a> : lm[1]);
    }
    rest = rest.slice(m.index + t.length);
  }
  return out;
}

export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0, key = 0;
  const para: string[] = [];
  const flush = () => {
    if (!para.length) return;
    blocks.push(<p key={key++}>{para.flatMap((l, j) => (j ? [<br key={`b${j}`} />, ...inline(l, `p${key}-${j}`)] : inline(l, `p${key}-${j}`)))}</p>);
    para.length = 0;
  };
  while (i < lines.length) {
    const l = lines[i], t = l.trim();
    let m: RegExpExecArray | null;
    if (!t) { flush(); i++; continue; }
    if ((m = /^(#{1,3})\s+(.+)$/.exec(t))) { flush(); blocks.push(m[1].length === 3 ? <h3 key={key++}>{inline(m[2])}</h3> : <h2 key={key++}>{inline(m[2])}</h2>); i++; continue; }
    if (/^(-{3,}|\*{3,})$/.test(t)) { flush(); blocks.push(<hr key={key++} />); i++; continue; }
    if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t))) {
      flush(); const src = safeHref(m[2]);
      if (src) blocks.push(<figure key={key++}><img src={src} alt={m[1]} loading="lazy" />{m[1] && <figcaption>{m[1]}</figcaption>}</figure>);
      i++; continue;
    }
    if (t.startsWith('>')) { flush(); const q: string[] = []; while (i < lines.length && lines[i].trim().startsWith('>')) q.push(lines[i++].trim().replace(/^>\s?/, '')); blocks.push(<blockquote key={key++}>{q.map((x, j) => <p key={j}>{inline(x)}</p>)}</blockquote>); continue; }
    if (/^[-*]\s+/.test(t)) { flush(); const it: string[] = []; while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) it.push(lines[i++].trim().replace(/^[-*]\s+/, '')); blocks.push(<ul key={key++}>{it.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>); continue; }
    if (/^\d+[.)]\s+/.test(t)) { flush(); const it: string[] = []; while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) it.push(lines[i++].trim().replace(/^\d+[.)]\s+/, '')); blocks.push(<ol key={key++}>{it.map((x, j) => <li key={j}>{inline(x)}</li>)}</ol>); continue; }
    para.push(t); i++;
  }
  flush();
  return <div className={`rt ${className}`}>{blocks}</div>;
}
