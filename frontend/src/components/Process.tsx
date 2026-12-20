import { PROCESS } from '../lib/site';
import Reveal from './Reveal';
export default function Process() {
  return (
    <ol className="process">
      {PROCESS.map(([t, d], i) => (<Reveal as="li" effect="left" index={i} key={t}><span className="num">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></Reveal>))}
    </ol>
  );
}
