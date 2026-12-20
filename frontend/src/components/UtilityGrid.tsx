import { useState } from 'react';
import { useServices } from '../lib/useServices';
import Icon from './Icon';
import Modal from './Modal';
import EnquiryForm from './EnquiryForm';
import Reveal, { Effect } from './Reveal';
import { ClampText } from './ClampText';
import { Status } from './Status';

export default function UtilityGrid({ limit, effect = 'zoom' }: { limit?: number; effect?: Effect }) {
  const { utilities, loading, error, retry } = useServices();
  const [pick, setPick] = useState<{ slug: string; title: string } | null>(null);
  if (loading || error) return <Status loading={loading} error={error} retry={retry} />;
  return (
    <>
      <div className="grid g3">
        {(limit ? utilities.slice(0, limit) : utilities).map((s, i) => (
          <Reveal effect={effect} index={i} key={s.slug}>
            <article className={`card${s.cover_url ? ' has-cover' : ''}`} style={s.cover_url ? { backgroundImage: `url("${s.cover_url}")` } : undefined}>
              <div className="badge"><Icon name={s.icon} /></div>
              <h3>{s.title}</h3>
              <ClampText text={s.summary} limit={100} />
              <button className="btn btn-blue" onClick={() => setPick({ slug: s.slug, title: s.title })}>Request This Solution</button>
            </article>
          </Reveal>
        ))}
      </div>
      <Modal open={!!pick} onClose={() => setPick(null)} title={pick ? `Request: ${pick.title}` : ''}>
        {pick && <EnquiryForm defaultService={pick.slug} />}
      </Modal>
    </>
  );
}
