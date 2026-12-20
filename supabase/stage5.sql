-- Stage 5 migration (hero carousel, images, Limah chatbot).
-- Run in Supabase SQL Editor AFTER schema.sql, seed.sql and stage4.sql. Safe to run more than once.

-- Optional images
alter table services   add column if not exists cover_url  text;   -- covered background image for a service card / page header
alter table courses    add column if not exists image_url  text;   -- optional image on a training / mentorship card
alter table blog_posts add column if not exists banner_url text;   -- optional banner image for a blog post

-- Home page hero background carousel
create table if not exists hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt text,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Limah chatbot: what the admin teaches her
create table if not exists chatbot_knowledge (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  keywords text,              -- comma-separated extra words/phrases that should trigger this answer
  answer text not null,
  link_label text,            -- optional button under the answer, e.g. "See pricing"
  link_to text,               -- internal path (/contact) or https:// link
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- Questions Limah could not answer (question text only, no personal data) so the admin can teach her.
create table if not exists chatbot_logs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  created_at timestamptz not null default now()
);
create index if not exists chatbot_logs_created_idx on chatbot_logs(created_at desc);

insert into site_settings (key, value) values
 ('chatbot', '{"enabled":true,"name":"Limah","greeting":"Hello, I am Limah, your CyberSpark assistant.","intro":"CyberSpark IT Solutions builds websites, mobile apps, custom business utility apps and AI-powered automations for growing businesses. I am ready to help. What would you like to know?","fallback":"I am sorry, I do not have an answer for that yet. Please leave us a message or call us and a member of the team will gladly help.","suggestions":["What services do you offer?","Do you offer training?","How do I get a quotation?","How can I contact you?"]}')
on conflict (key) do nothing;

alter table hero_slides enable row level security;
alter table chatbot_knowledge enable row level security;
alter table chatbot_logs enable row level security;
