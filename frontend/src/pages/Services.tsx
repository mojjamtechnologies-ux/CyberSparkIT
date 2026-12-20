import { usePageMeta } from '../lib/meta';
import { useServices } from '../lib/useServices';
import ServiceCard from '../components/ServiceCard';
import { Status } from '../components/Status';

export default function Services() {
  usePageMeta('Services', 'Website development, mobile apps, custom business apps, AI automation, APIs, e-commerce, UI/UX design, consultancy, support and training.');
  const { services, loading, error, retry } = useServices();
  return (
    <>
      <section className="page-head"><div className="container"><h1>Our Services</h1><p>Everything a growing business needs to go digital.</p></div></section>
      <section className="section"><div className="container">
        <Status loading={loading} error={error} retry={retry} />
        <div className="grid g3">{services.map((s, i) => <ServiceCard key={s.slug} s={s} index={i} effect="fan" />)}</div>
      </div></section>
    </>
  );
}
