import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { db } from './supabase.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import contentRoutes from './routes/content.js';
import adminContent from './routes/adminContent.js';
import automationRoutes from './routes/automation.js';
import chatbotRoutes from './routes/chatbot.js';

const app = express();
app.set('trust proxy', 1); // Render sits behind one proxy; needed for correct client IPs
app.get('/sitemap.xml', async (_req, res) => {
  const { data, error } = await db.from('blog_posts').select('slug').eq('published', true);
  if (error) return res.status(503).end(); // never serve a partial sitemap
  const paths = ["/", "/about", "/services", "/solutions", "/ai-automation", "/portfolio", "/training", "/blog", "/contact", "/privacy", "/terms", "/services/website-development", "/services/mobile-app-development", "/services/custom-business-apps", "/services/ai-business-automation", "/services/workflow-automation", "/services/api-development", "/services/ecommerce-development", "/services/database-business-systems", "/services/ui-ux-design", "/services/software-consultancy", "/services/maintenance-support", "/services/training-mentorship", "/resources", "/cookies", "/disclaimer"].concat((data ?? []).map((p) => `/blog/${p.slug}`));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>https://cybersparkit.site${p}</loc></url>`).join('')}</urlset>`);
});

app.use(helmet());
app.use((req, res, next) => { // minimal request log (no query strings, no personal data)
  const t = Date.now();
  res.on('finish', () => req.path !== '/api/health' && console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - t}ms`));
  next();
});

const origins = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => (!origin || origins.includes(origin) ? cb(null, true) : cb(new Error('Origin not allowed'))),
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
}));
app.use(express.json({ limit: '50kb' }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', publicRoutes);
app.use('/api', contentRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminContent);
app.use('/api/automation', automationRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.message === 'Origin not allowed' ? 403 : 500).json({ error: err.message === 'Origin not allowed' ? err.message : 'Server error' });
});

export default app;
