import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSlide } from '../lib/api';
import '../enhancements.css';

/** Cross-fading background images for the home hero. Renders nothing when there are no slides. */
export default function HeroCarousel({ slides, interval = 6500 }: { slides: HeroSlide[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number>();
  const n = slides.length;
  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => { slides.forEach((s) => { const im = new Image(); im.src = s.image_url; }); }, [slides]); // preload
  useEffect(() => {
    if (n < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = window.setTimeout(() => go(i + 1), interval);
    return () => window.clearTimeout(timer.current);
  }, [i, n, paused, interval, go]);

  if (!n) return null;
  return (
    <div className="hero-bg" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {slides.map((s, k) => <div key={s.id} className={`hero-slide${k === i ? ' on' : ''}`} style={{ backgroundImage: `url("${s.image_url}")` }} role="img" aria-label={s.alt || ''} aria-hidden={k !== i} />)}
      <div className="hero-veil" />
      {n > 1 && (
        <div className="hero-ctrl">
          <button type="button" aria-label="Previous image" onClick={() => go(i - 1)}><ChevronLeft size={18} /></button>
          <div className="hero-dots">{slides.map((s, k) => <button key={s.id} type="button" aria-label={`Show image ${k + 1}`} aria-current={k === i} className={k === i ? 'on' : ''} onClick={() => go(k)} />)}</div>
          <button type="button" aria-label="Next image" onClick={() => go(i + 1)}><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}
