import { Link } from 'react-router-dom';
import type { Service } from '../lib/api';
import Icon from './Icon';
import Reveal, { Effect } from './Reveal';
import { ClampText } from './ClampText';

/** Service card. When the service has a cover image it becomes the card's background. */
export default function ServiceCard({ s, index, effect = 'up' }: { s: Service; index: number; effect?: Effect }) {
  const cover = s.cover_url;
  return (
    <Reveal effect={effect} index={index}>
      <article className={`card${cover ? ' has-cover' : ''}`} style={cover ? { backgroundImage: `url("${cover}")` } : undefined}>
        <div className="badge"><Icon name={s.icon} /></div>
        <h3><Link to={`/services/${s.slug}`}>{s.title}</Link></h3>
        <ClampText text={s.summary} limit={100} />
        <Link className="more" to={`/services/${s.slug}`}>Learn More →</Link>
      </article>
    </Reveal>
  );
}
