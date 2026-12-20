import { Faq } from '../lib/api';
import { useApi } from '../lib/useApi';
import Reveal from './Reveal';

export default function Faqs() {
  const { data } = useApi<Faq[]>('/faqs');
  if (!data?.length) return null;
  return (
    <section className="section"><div className="container prose">
      <h2 className="h2">Frequently asked questions</h2>
      {data.map((f, i) => <Reveal block effect="alt" index={i} key={f.id}><details className="faq"><summary>{f.question}</summary><p>{f.answer}</p></details></Reveal>)}
    </div></section>
  );
}
