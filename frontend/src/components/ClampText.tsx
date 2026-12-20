import { useState } from 'react';
import '../enhancements.css';

/** Long text collapsed to `limit` characters with a "Show more / Show less" link. */
export function ClampText({ text, limit = 120, pre = false, className }: { text: string; limit?: number; pre?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit + 20; // do not hide a handful of words
  const shown = !long || open ? text : `${text.slice(0, limit).replace(/\s+\S*$/, '')}…`;
  return (
    <p className={className} style={pre ? { whiteSpace: 'pre-line' } : undefined}>
      {shown}
      {long && <> <button type="button" className="clamp-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Show more'}</button></>}
    </p>
  );
}

/** A bullet list that shows the first few items, then "Show N more". */
export function ClampList({ items, limit = 3 }: { items: string[]; limit?: number }) {
  const [open, setOpen] = useState(false);
  const long = items.length > limit + 1;
  const shown = !long || open ? items : items.slice(0, limit);
  return (
    <>
      <ul className="plain">{shown.map((f) => <li key={f}>{f}</li>)}</ul>
      {long && <button type="button" className="clamp-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${items.length - limit} more`}</button>}
    </>
  );
}
