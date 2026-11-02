# Meridian

A gamified preparation environment for **INAIO (Indian National AI Olympiad) Stage 1**.

The official Stage 1 syllabus is mapped as a *field* of 32 stations across three sections. You survey each station: lesson, knowledge check, drills. Spaced repetition brings back what you are about to forget, and a timed exam room simulates the paper. XP, levels, missions, streaks and insignia are earned only through real study activity.

> Meridian is independent and not affiliated with INAIO, ACM India or ACM IKDD.

---

## Quick start

```bash
npm install
npm run build
npm start            # http://localhost:3000
```

Development: `npm run dev`.

With no environment variables set, the app runs fully in **guest mode**:

- Progress is stored in IndexedDB, and the app works offline once loaded.
- The companion answers from the bundled lesson library.

Everything else works.

## Environment variables

Copy `.env.example` to `.env.local`. All variables are optional.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. Enables accounts, cloud sync and the opt-in leaderboard. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key. Safe in the browser; Row Level Security protects data. |
| `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL` | AI companion and mock debrief. Any OpenAI-compatible chat-completions provider; `AI_BASE_URL` defaults to Groq. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Used for quotas, entitlements and webhooks. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_PLAN_PRO_MONTHLY`, `RAZORPAY_PLAN_ELITE_MONTHLY` | Payments. See `.env.example`. |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_OPERATOR_NAME`, `ADMIN_EMAIL` | Site, legal pages and admin access to `/audit`. |

### Supabase setup

1. Create a Supabase project.
2. Apply `supabase/migrations/20261102000000_init.sql`, either with `supabase db push` or by pasting it into the SQL editor. The migration creates:
   - `learner_state`: one JSON document per user, owner-only RLS.
   - `public_profiles`: an owner-only, opt-in table.
   - `leaderboard`: a view exposing only call sign, level and XP.
3. Under Authentication → URL configuration, add your site URL. Email/password and magic link both work.
4. Set the two `NEXT_PUBLIC_SUPABASE_*` variables.

When a guest signs in, local progress is **merged** into the account (`src/lib/merge.ts`), not overwritten. Activity logs are unioned by id. Profile and singleton fields come from the side that was updated more recently.

## Plans and billing

Plans, prices and limits live in one file: `src/lib/plans.ts`.

| | Cadet (Free) | Navigator (Pro) | Architect (Elite) |
| --- | --- | --- | --- |
| Monthly | ₹0 | ₹99 | ₹199 |
| Stage 1 Pass (one-time, valid to 14 Dec 2026) | – | ₹149 | ₹249 |
| AI companion messages per day | 0 (offline library) | 15 | 60 |

**Enforcement.** Every paid capability is checked on the server; client gates only render upgrade cards.

| Capability | Where it is enforced |
| --- | --- |
| AI companion, AI debrief | API routes check the session (`getUser()`), tier and the daily quota (`consume_ai_quota` SQL function) |
| Premium questions, paid mocks | `/api/bank` and `/api/mock` serve only Pro and Elite |
| Cloud sync | `learner_state` writes require `tier_of(auth.uid())` in Pro or Elite (RLS) |
| Leaderboard | `/api/leaderboard` reads and `public_profiles` writes require Elite |

The premium question text is not shipped to the browser. `npm run check:bundle` fails if any of it appears in `.next/static`. Only `src/content/free-bank.generated.json` (lesson checks plus one case study) ships; regenerate it with `npm run gen:bank`.

**Razorpay.**

| Product | Mechanism | Setup |
| --- | --- | --- |
| Monthly plans | Subscriptions | Create the plans once per mode with `npm run razorpay:plans` |
| Stage 1 Pass | Orders, one-time | No setup |

Routes:

- `POST /api/billing/checkout`: login required; creates the subscription or order.
- `POST /api/billing/confirm`: verifies the Checkout signature for instant activation.
- `POST /api/billing/webhook`: the source of truth. Verifies `X-Razorpay-Signature`, de-duplicates by event id in `billing_events`, and never downgrades an active better plan.
- `POST /api/billing/cancel`: cancels at the end of the current period.

Webhook events to enable:

- `subscription.activated`
- `subscription.charged`
- `subscription.cancelled`
- `subscription.halted`
- `subscription.pending`
- `payment.captured`

**Migrations.** Apply all files in `supabase/migrations` in filename order.

## Deploying to Vercel

1. Import the repository. The framework is detected as Next.js.
2. Add the environment variables above, if wanted.
3. Deploy. All pages prerender statically. `/api/companion` is the only server function.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `src` and `tests` |
| `npm test` | Vitest unit tests: content integrity, answer recomputation, engine logic |
| `npm run test:e2e` | Playwright against a production server (`npm run build` first; it starts `next start` on port 3200) |
| `npm run check` | typecheck + lint + unit tests |

---

## What is in it

### Educational engine

- **Syllabus**: all Stage 1 bullets from the official document linked on inaio.in, as 32 stations:
  - Foundations: 18 stations
  - ML theoretical foundations: 4 stations
  - Algorithms: 10 stations

  Stage 2 material is excluded.
- **Lessons**: every station has objectives, prerequisites, explanations, worked examples (step-by-step reveal), formulas, common mistakes and a 3-question knowledge check. There are 12 interactive instruments:
  - Quadratic explorer, Bayes population grid, threshold to confusion matrix, ROC sweep
  - KNN, K-means stepper, least-squares fitter, base converter, series partial sums
  - PageRank power iteration, gradient descent, matrix transform
- **Question bank**: about 190 original items in three formats: multiple choice, numeric (fractions and percentages accepted, with tolerance) and multi-select. Each has a hint, an explanation, topic, subtopic, difficulty, verification status and an internal provenance record. Four case-study sets support Section-B-style mock questions. Provenance is visible at `/audit`, never in the solving UI.
- **Practice (Drill)**:
  - Modes: by station, mixed, wrong answers, bookmarked, Targeted
  - Difficulty filter and optional timer
  - Question history and session summaries
- **Mock exams (Chamber)**:
  - Full paper (120 min) or short paper (45 min)
  - Navigator, mark for review, autosave to IndexedDB, survives reload, warnings at 10 min and 1 min, automatic submission
  - Report by station, difficulty and section, plus question review with explanations
- **Targeted Practice**: unlocks after the first mock. Each station gets a transparent weighted weakness score (`src/lib/engine/analysis.ts`):

  | Signal | Weight |
  | --- | --- |
  | Mock misses | 0.40 |
  | Recent misses | 0.25 |
  | Repeated mistakes | 0.15 |
  | Slowness | 0.10 |
  | Unseen questions | 0.10 |

  Every factor is shown in the UI. Difficulty-specific accuracy and time-management stats from the last mock are shown too.
- **Recall**: an SM-2-style scheduler.
  - A wrong answer comes back in 10 minutes. Correct answers come back after 1 day, 3 days, then the interval times an ease factor.
  - Queue priority: most lapses first.
  - A reinforcement set covers strong stations that have gone quiet.
  - Also shows a retention estimate and a 7-day forecast.

### Gamification (`src/lib/engine/core.ts`)

**XP economy**. XP is paid only for real activity. Repetition pays nothing.

| Activity | XP |
| --- | --- |
| Lesson, first completion | 60 |
| Knowledge check, first pass | 40 |
| First correct answer to a question | 6 / 10 / 14 by difficulty |
| Correct answer to a revision card that is due | 8 |
| Mock exam | 0 unless at least half the paper is answered. Then scaled by share answered plus 2 per percentage point scored. First qualifying mock per day only. |
| Focus session of 20+ minutes | 20, up to 3 per day |
| Trials | First run of each trial per day only |

Using a hint halves question XP.

**Levels**: reaching level L takes `50·L·(L−1)` XP in total. Five ranks, from Cadet to Architect.

**Missions**: three per day, deterministic for that date:

- one learning mission
- one practice mission (your weakest station, or revision)
- one stretch mission (accuracy, mock or focus), weighted by days to the exam

Each mission has an objective, XP reward, estimated duration, difficulty and live progress.

**Other systems**:

- **Streaks**: one grace day per rolling week. Today being inactive never breaks a streak. Milestone rewards at 3, 7, 14, 30, 60 and 100 days. Weekly consistency is shown against your target days.
- **Mastery**: recency- and difficulty-weighted accuracy times an evidence term, with gentle decay after 14 idle days. Five tiers, with one-time XP rewards.
- **Insignia**: 14 achievements with original SVG artwork.
- **Unlocks**: cosmetic only, plus optional challenge modes (avatar parts, Field retention overlay, Speed round, Gauntlet). No lesson or question is ever locked.

### Everything else

- **Bridge**: daily briefing, the Field map, missions, level, streak, weakest station, recall queue, exam milestones, next unlock.
- **Companion**: drawer available everywhere.
  - With `AI_API_KEY` and `AI_MODEL` set: an LLM via any OpenAI-compatible provider, grounded in lesson excerpts. It is instructed never to invent official facts or questions.
  - Without a key, or offline: library retrieval plus question hints and explanations.
- **Calendar**: month grid, manual sessions (validated with React Hook Form and Zod), automatic study plan (prerequisite order, daily-minute budget, revision every third day, weekly mocks in the final month), mission deadlines, weekly load chart.
- **Archive**: notes and formula cards with KaTeX preview and station links; bookmarked questions and lessons; search.
- **Trials**: speed, precision, cross-field, Gauntlet and per-station mastery challenges.
- **Focus**: full-screen work and break timer, objective, session summary.
- **Crew** (optional): opt-in leaderboard; shared challenge codes that work offline (same code, same questions).
- **Operator**: avatar editor, rank ladder, insignia, settings (theme, motion, cursor, smooth scroll, exam date, daily minutes), export, import, delete-all.
- **Log**: 20-week consistency heatmap, weekly accuracy, mastery by station, mock trend, speed per section, revision accuracy, full XP ledger.
- **Legal**: Terms (`/terms`), Privacy (`/privacy`) and Content audit (`/audit`).

### Design system

| Element | Choice |
| --- | --- |
| Typography | Instrument Serif (display), Familjen Grotesk (body), Martian Mono (labels and numerals) |
| Palette | Graphite night shift and warm-paper day shift. One warm accent (signal amber) for action and reward; one cool accent (survey teal) for mastery and correctness; rust for errors. |
| Icons and art | Custom SVG glyph set, insignia and avatar. No icon library. |
| Surfaces | Hairline borders, 2px radius, registration-mark corners, film grain. No shadows, gradients or glass. |
| Motion | Lenis smooth scrolling (desktop, fine pointers, `lerp 0.085`), route scan transition, instrument cursor that locks onto targets, scroll-linked sections on the landing page, celebration overlays |

Lenis is disabled on touch devices, under reduced motion, or when you turn it off. The custom cursor is desktop-only and can be turned off. All motion respects `prefers-reduced-motion` and an in-app override.

### Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Motion | `motion`, Lenis |
| State | Zustand, persisted to IndexedDB (`idb-keyval`) |
| Validation | Zod schema on load, import and cloud pull |
| Cloud | Supabase Auth and PostgreSQL with RLS, using pull-merge-push sync |
| Maths | KaTeX |

- Engine logic is pure functions in `src/lib/engine`, unit-tested.
- Content lives in typed TypeScript modules in `src/content`.
- **Prisma is not used.** The only server-side data is two Supabase tables and a view, accessed from the browser under Row Level Security. Prisma would need a privileged server connection and add a second data path without adding safety. If you later add server-side relational features, introducing Prisma against the same database is straightforward.
- **Cache Components is disabled.** All learner state lives in the client, and that mode rejects time-based client logic during prerender.

---

## Content provenance and honesty

- **Official facts** stated in the app are only those published on inaio.in (retrieved 2 Nov 2026): Stage 1 on 13 Dec 2026, 10:00 to 12:00, in person, no AI assistants. The question count and marking scheme are unpublished, and the app says so.
- **Every practice question is original supplementary material** (`provenance.origin = "original-supplementary"`). None is presented as a past INAIO question.
- **The authentic INAIO 2026 Stage 1 paper** is public but states no reuse licence. It is therefore **linked, not reproduced**, with a form to log your score after attempting it on paper.
- **The mock structure** (standalone problems plus case-study sets) is modelled on that paper's sections. Point values are practice weights, clearly labelled.
- **Correctness**: unit tests independently recompute the answers of the arithmetic-heavy questions (Bayes, metrics, entropy, series, regression, PageRank, program traces) and validate every record's structure.

## Known limitations

- The question bank (about 190 items) gives every station at least 5 questions. That is solid for practice, but a long prep season would benefit from more items per station, especially at summit difficulty.
- Supabase sync, the leaderboard and the SQL migration were written against the Supabase APIs but **not exercised against a live project** in development; no database was available. Guest mode is fully tested.
- The live AI companion path needs an API key and was not exercised. The offline fallback is tested end-to-end.
- The companion rate limit (20 requests per minute per address) is in-memory per server instance. For heavy traffic, use a shared store.
- Deleting the auth account itself, as opposed to its data, must be done by the operator in Supabase.
