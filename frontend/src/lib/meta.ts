import { useEffect } from 'react';
import { SITE } from './site';

function setMeta(sel: string, val: string) {
  document.head.querySelector<HTMLMetaElement>(sel)?.setAttribute('content', val);
}
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`;
    document.title = full;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', full);
    setMeta('meta[property="og:description"]', description);
    const url = SITE.url + (window.location.pathname.replace(/\/+$/, '') || '/');
    setMeta('meta[property="og:url"]', url);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.head.appendChild(document.createElement('link')); link.rel = 'canonical'; }
    link.href = url;
  }, [title, description]);
}
