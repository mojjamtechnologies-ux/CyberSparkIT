import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/meta';

const CHECKS = [
 [
  "Online presence",
  "Can customers find your address, hours and prices online?",
  "Claim your Google Business Profile and keep hours, phone and prices current."
 ],
 [
  "Payments",
  "Can customers pay by transfer, card or POS, and do you confirm each payment before release?",
  "Verify payments in your bank or gateway dashboard, never from a screenshot."
 ],
 [
  "Customers",
  "Are customer contacts and order history kept in one place?",
  "Start one shared sheet or CRM with name, phone, last order and follow-up date."
 ],
 [
  "Stock",
  "Do you know what is in stock without counting shelves?",
  "Record every purchase and sale, then count a few items weekly to catch differences."
 ],
 [
  "Automation",
  "Are repeat messages such as order updates sent without retyping?",
  "Save message templates first, then automate the most frequent one."
 ],
 [
  "Security",
  "Do staff have their own logins, with two-step verification on?",
  "Stop sharing passwords and switch on two-step verification for email and banking."
 ],
 [
  "Backup",
  "Could you recover your records if a phone or laptop were lost today?",
  "Turn on automatic cloud backup and test restoring one file."
 ]
];
const TERMS = [
 [
  "API",
  "A set of rules that lets one program request data or actions from another. A shop website uses a payment API to start a card payment."
 ],
 [
  "Artificial intelligence",
  "Software that performs tasks needing judgement, such as understanding text or recognising images. Its output still needs checking."
 ],
 [
  "Automation",
  "Making software carry out a repeated step, such as sending a receipt after payment."
 ],
 [
  "Backend",
  "The server side of an application: business rules, logins and data access."
 ],
 [
  "Cloud computing",
  "Renting computing power and storage over the internet instead of owning the servers."
 ],
 [
  "Cybersecurity",
  "Protecting devices, accounts and data from theft, damage or unauthorised access."
 ],
 [
  "Database",
  "An organised store of records, such as products, customers and sales, that can be searched and updated."
 ],
 [
  "Domain",
  "The address people type to reach a website, such as cybersparkit.site. You renew it periodically."
 ],
 [
  "Framework",
  "Ready-made structure and tools for building software, such as Django or React Native."
 ],
 [
  "Frontend",
  "The part of a website or app that people see and use."
 ],
 [
  "Hosting",
  "The service that keeps a website’s files and programs running and reachable online."
 ],
 [
  "Machine learning",
  "A branch of AI in which a program learns patterns from examples rather than fixed rules."
 ]
];

export default function Resources() {
  usePageMeta('Free Business Tech Resources', 'A digital readiness checklist for small businesses and a searchable glossary of technology terms.');
  const [done, setDone] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const found = TERMS.filter((t) => t.join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <section className="page-head"><div className="container"><h1>Free resources</h1><p>Check how digital your business is, and look up the terms.</p></div></section>
      <section className="section"><div className="container prose">
        <h2>Business digital readiness checklist</h2>
        <p>Tick what is already true. Your answers stay on this page and are not sent to us.</p>
        {CHECKS.map(([area, question]) => (
          <p key={area}><label><input type="checkbox" checked={done.includes(area)} onChange={() => setDone(done.includes(area) ? done.filter((a) => a !== area) : [...done, area])} /> <strong>{area}:</strong> {question}</label></p>
        ))}
        <h3 aria-live="polite">{done.length} of {CHECKS.length} in place</h3>
        {done.length < CHECKS.length ? <><p>Next steps, in order:</p><ol>{CHECKS.filter(([a]) => !done.includes(a)).map(([a, , tip]) => <li key={a}>{tip}</li>)}</ol></> : <p>The basics are covered. Review them every few months.</p>}
        <p><Link to="/contact">Ask us about any of these</Link></p>
        <h2>Technology glossary</h2>
        <p><label>Search terms <input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label></p>
        <dl>{found.map(([term, meaning]) => <div key={term}><dt><strong>{term}</strong></dt><dd>{meaning}</dd></div>)}</dl>
        {!found.length && <p role="status">No term matches. Try a shorter word.</p>}
      </div></section>
    </>
  );
}
