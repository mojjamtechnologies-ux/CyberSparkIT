# CyberSpark update: carousel, effects, images, rich blog text, Limah chatbot

## 1. Run the database migration first
Supabase > SQL Editor > run `supabase/stage5.sql` (safe to run twice). The new site code reads the new columns,
so run this **before** deploying the backend.

## 2. Deploy
Copy the files in this zip over your project (same folder structure), then redeploy the backend and the frontend.
No new npm packages are needed.

## What changed
| # | Request | Where |
|---|---------|-------|
| 1 | Home hero background image carousel | `components/HeroCarousel.tsx`, `pages/Home.tsx`. Manage in **Admin > Hero images** (add 3-6 wide photos). With none added, the current blue gradient shows. |
| 2 | Different slide effects per page | `components/Reveal.tsx` + `enhancements.css`. Home: up / flip / fan / blur; Services: fan; Solutions: zoom; Portfolio: rotate; Training: alternate left-right; Blog: drop-down; About: left-right. Respects "reduce motion". |
| 3 | "Show more" on long card text | `components/ClampText.tsx` (cards on Home, Services, Solutions, Portfolio, Training, Blog) |
| 4 | Optional image on Training cards | Admin > Courses > "Card image URL" |
| 5 | Optional blog banner | Admin > Blog > "Banner image URL" (shown on the list card and top of the post) |
| 6 | Optional covered background on Services | Admin > Services > "Cover background image URL" (service cards + top of the service page; also works for utility apps) |
| 7 | Formatted article text | Admin > Blog has a toolbar: bold, italic, underline, strikethrough, headings, bullet/numbered lists, quote, link, image, code, divider, live Preview. Old posts display unchanged. |
| 8 | Limah chatbot | `components/Limah.tsx`, `lib/voice.ts`, `backend/src/routes/chatbot.js`. Admin > **Limah chatbot** |

## Limah, in short
* Click the floating button: she greets in a female voice, introduces CyberSpark, and is ready for questions (typed or by microphone).
* The voice uses the visitor's browser voices. The code prefers a female English voice (Nigerian, then British, then American). Which voices exist depends on the visitor's device, and Chrome/Edge/Safari usually have good ones. The speaker button turns the voice off.
* **Training her:** Admin > Limah chatbot. Edit the greeting/introduction, add question-and-answer pairs (with optional keywords and a button link), and teach her from the "questions she could not answer" list. She also answers automatically from your services, courses, FAQs and contact settings.
* No paid AI service is used. Only the text of unanswered questions is stored (no personal data).

## Notes
* Image fields take full https:// URLs, like the existing Portfolio image field.
* Tests: `backend` tests pass (3 new), frontend type-check and build pass.
