import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../lib/meta';
import { Post } from '../lib/api';
import { useApi } from '../lib/useApi';
import { RichText } from '../lib/richtext';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug = '' } = useParams();
  const { data, loading, error } = useApi<Post>(`/posts/${encodeURIComponent(slug)}`);
  usePageMeta(data?.title ?? 'Blog', data?.excerpt ?? 'CyberSpark IT Solutions blog');
  if (loading) return <section className="section"><div className="container"><p className="status" role="status">Loading…</p></div></section>;
  if (error === 404 || !data) return error && error !== 404 ? <section className="section"><div className="container"><p className="status" role="alert">We could not load this article.</p></div></section> : <NotFound />;
  return (
    <>
      <section className="page-head"><div className="container"><h1>{data.title}</h1><p>{new Date(data.published_at).toLocaleDateString('en-NG', { dateStyle: 'long' })} · {Math.max(1, Math.round(data.body.split(/\s+/).length / 200))} min read · By CyberSpark IT Solutions</p></div></section>
      <section className="section"><article className="container prose">
        {data.banner_url && <img className="post-banner" src={data.banner_url} alt={data.title} />}
        <RichText text={data.body} />
        <p><Link to="/blog">← Back to blog</Link></p>
      </article></section>
    </>
  );
}
