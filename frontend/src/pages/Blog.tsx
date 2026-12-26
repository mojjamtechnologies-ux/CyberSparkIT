import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/meta';
import { PostSummary } from '../lib/api';
import { useApi } from '../lib/useApi';
import Reveal from '../components/Reveal';
import { ClampText } from '../components/ClampText';

export default function Blog() {
  usePageMeta('Blog', 'Technology tips and updates for small businesses from CyberSpark IT Solutions.');
  const { data, loading, error, reload } = useApi<PostSummary[]>('/posts');
  return (
    <>
      <section className="page-head"><div className="container"><h1>Blog</h1><p>Practical guides from CyberSpark IT Solutions on business technology, digital tools and learning tech skills, for Nigerian business owners and beginners.</p></div></section>
      <section className="section"><div className="container">
        {loading && <p className="status" role="status">Loading…</p>}
        {error && <div className="status" role="alert"><p>We could not load the articles.</p><button className="btn btn-outline" onClick={reload}>Try again</button></div>}
        {data && data.length === 0 && <div className="status"><p>No articles have been published yet. Check back soon.</p><Link className="btn btn-outline" to="/contact">Ask us a question</Link></div>}
        <div className="grid g3">{(data ?? []).map((p, i) => (
          <Reveal effect="down" index={i} key={p.id}>
            <article className="card">
              {p.banner_url && <Link to={`/blog/${p.slug}`} tabIndex={-1} aria-hidden="true"><img src={p.banner_url} alt="" loading="lazy" className="card-img" /></Link>}
              <p className="tags">{new Date(p.published_at).toLocaleDateString('en-NG', { dateStyle: 'long' })}</p>
              <h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3>
              {p.excerpt && <ClampText text={p.excerpt} limit={110} />}
              <Link className="more" to={`/blog/${p.slug}`}>Read more →</Link>
            </article>
          </Reveal>))}</div>
      </div></section>
    </>
  );
}
