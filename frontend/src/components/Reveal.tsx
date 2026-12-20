import type React from 'react';
import { ReactNode, useEffect, useRef } from 'react';
import '../enhancements.css';

export type Effect = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'flip' | 'rotate' | 'blur' | 'alt' | 'fan';

// One shared observer for every revealed element on the page.
let io: IntersectionObserver | null = null;
function observer() {
  if (!io) io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io?.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  return io;
}

const resolve = (effect: Effect, i: number): Exclude<Effect, 'alt' | 'fan'> =>
  effect === 'alt' ? (i % 2 ? 'right' : 'left') : effect === 'fan' ? (['left', 'up', 'right'] as const)[i % 3] : effect;

/** Slides/fades its child into view when scrolled to. `index` staggers neighbours in a grid or list. */
export default function Reveal({ effect = 'up', index = 0, block = false, as = 'div', className = '', children }: { effect?: Effect; index?: number; block?: boolean; as?: 'div' | 'li'; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as 'div';
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { el.classList.add('in'); return; }
    const o = observer(); o.observe(el);
    return () => o.unobserve(el);
  }, []);
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`rv rv-${resolve(effect, index)}${block ? ' rv-block' : ''}${as === 'li' ? ' rv-self' : ''} ${className}`} style={{ transitionDelay: `${(index % 6) * 90}ms` }}>{children}</Tag>;
}
