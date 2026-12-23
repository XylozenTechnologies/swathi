# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Clerk (via `@clerk/react` — use `useUser()` hook, never `UserButton`)
- **Frontend**: React + Vite, TanStack Query, Wouter, Framer Motion, Tailwind CSS + shadcn/ui

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

- **wellness-dashboard** — React+Vite frontend at `/`
- **api-server** — Express backend at `/api`

## Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Clerk-linked user profiles |
| `checkins` | Daily wellness check-ins (sleep, stress, water, gut/skin/habit/fitness scores) |
| `wellness_scores` | Computed daily wellness scores (0–100) |
| `recommendations` | AI-generated wellness recommendations |
| `food_logs` | Food/meal tracking with nutrition data |
| `symptom_logs` | Daily symptom tracking (acne, bloating, fatigue, mood, stress, digestion, brain fog, cravings) |
| `correlations` | AI-computed Pearson correlation insights between habits and symptoms |
| `weekly_reports` | AI-generated weekly health reports with score timelines and insights |
| `sleep_logs` | Sleep tracking (bedtime, wake, duration, quality, deep/REM/awakenings, sleep score) |
| `habit_logs` | Habit tracking (hydration, workout, meditation, steps, food discipline, sleep consistency) with streak engine |
| `habit_achievements` | Earned achievement badges from habit milestones and streaks |
| `ai_insights` | AI-generated weekly health insight cards with confidence scores |
| `wellness_predictions` | AI predictive risk scores (6 types), forecast timelines with CI bands, key contributing factors, 24h TTL |
| `coach_messages` | AI Wellness Coach chat history per user |
| `coach_goals` | AI-generated wellness goals from coaching sessions |
| `subscription_plans` | Subscription tier definitions (Free/Premium/Pro/Business) |
| `user_subscriptions` | User → plan mapping with Stripe billing state |
| `business_clients` | Client roster per business user (name, email, phone, type, status, bio, goals, tags) |
| `appointment_notes` | Per-client session notes (title, content, date, follow-up, type, pinned) |
| `tenants` | White-label business accounts (slug, name, customDomain, ownerUserId) |
| `tenant_branding` | Per-tenant branding: logo, colors, dashboard name, font, CSS |
| `tenant_members` | Tenant ↔ User membership with role (admin/member) |

## Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page (unauthenticated) |
| `/dashboard` | Dashboard | Main overview with scores, streaks, quick-trackers, latest report card |
| `/checkin` | Check-in | Daily wellness check-in form |
| `/sleep` | Sleep | Sleep analytics: score gauge, duration/quality trends, debt, consistency, correlation |
| `/habits` | Habits | Habit Intelligence: streak engine, weekly consistency ring, 12-week calendar, achievement badges |
| `/food` | Food Log | Meal tracking with 55+ food database |
| `/symptoms` | Symptoms | Daily symptom tracker with sliders and history charts |
| `/correlations` | Correlations | AI correlation engine — habit↔symptom pattern analysis |
| `/timeline` | Timeline | Chronological health event feed with filter tabs |
| `/reports` | Reports | Weekly AI health reports with radar/area/bar charts + PDF export |
| `/analytics` | Analytics | Score history charts and trends |
| `/recommendations` | Recommendations | AI-generated action items |
| `/predictions` | Predictions | AI predictive risk forecasting engine (6 prediction types, forecast graphs, risk alerts) |
| `/coach` | AI Coach | GPT-4.1 wellness coach chat with goals panel |
| `/pricing` | Pricing | Subscription plans and billing |
| `/business` | Business Dashboard | Client management, notes, analytics for gyms/coaches/clinics/spas |
| `/admin` | Admin Panel | White-label business admin panel (branding, team, domain) |
| `/settings` | Settings | User profile settings |

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/healthz` | Health check |
| GET/PUT | `/api/users/me` | User profile |
| GET/POST | `/api/checkins` | Daily check-ins |
| GET | `/api/scores/latest` | Latest wellness scores |
| GET | `/api/scores/history` | Score history |
| GET | `/api/dashboard/summary` | Dashboard summary |
| GET | `/api/dashboard/score-history` | 14-day score trajectory |
| GET/POST | `/api/recommendations` | Recommendations |
| GET/POST/DELETE | `/api/food-logs` | Food log CRUD |
| GET | `/api/food-logs/search` | Food database search |
| GET/POST/PUT | `/api/symptoms` | Symptom log CRUD |
| GET | `/api/symptoms/today` | Today's symptom log |
| GET | `/api/correlations` | List computed correlations |
| POST | `/api/correlations/compute` | Trigger AI correlation engine |
| GET | `/api/correlations/patterns` | Health pattern summaries by category |
| GET | `/api/timeline` | Paginated timeline events |
| GET/POST | `/api/reports` | Weekly AI reports list / generate |
| GET | `/api/reports/latest` | Latest weekly report |
| GET | `/api/reports/:id` | Single weekly report |
| GET | `/api/sleep-logs` | List sleep logs |
| POST | `/api/sleep-logs` | Create sleep log |
| PUT | `/api/sleep-logs/:id` | Update sleep log |
| DELETE | `/api/sleep-logs/:id` | Delete sleep log |
| GET | `/api/sleep-logs/analytics` | Sleep analytics (trends, score, debt, patterns, correlation) |
| GET | `/api/habit-logs/today` | Today's habit logs |
| GET | `/api/habit-logs` | List habit logs with filters |
| POST | `/api/habit-logs` | Upsert habit log (auto-deduplicates by date+type) |
| DELETE | `/api/habit-logs/:id` | Delete habit log |
| GET | `/api/habit-logs/analytics` | Streaks, weekly consistency, 12-week calendar |
| GET | `/api/habit-logs/achievements` | List earned achievement badges |
| GET | `/api/predictions` | List current wellness predictions (cached 5 min) |
| POST | `/api/predictions/compute` | Compute fresh predictions from 30-day biometric data |

## White-Label Multi-Tenant System

**Architecture:** Each tenant is a business account. Users can belong to one tenant. Branding applies globally via CSS variables injected by `TenantProvider`.

**Key files:**
- `lib/db/src/schema/tenants.ts` — DB schema for tenants, branding, members
- `artifacts/api-server/src/routes/tenants.ts` — CRUD API for tenants
- `artifacts/wellness-dashboard/src/context/tenant.tsx` — `TenantProvider` + `useTenant()` hook
- `artifacts/wellness-dashboard/src/pages/admin.tsx` — Business admin panel UI

**CSS variables set by branding:** `--brand-primary`, `--brand-secondary`, `--brand-accent`, `--brand-bg`, `--brand-text`, `--brand-font`, `--brand-radius`

**Tenant API routes:**
- `GET /api/business/clients` — List all clients (supports status/businessType/search filters)
- `POST /api/business/clients` — Create a client
- `GET /api/business/clients/:id` — Get client detail + all notes
- `PUT /api/business/clients/:id` — Update client
- `DELETE /api/business/clients/:id` — Delete client
- `GET /api/business/clients/:id/notes` — List appointment notes
- `POST /api/business/clients/:id/notes` — Create note
- `PUT /api/business/clients/:id/notes/:noteId` — Update note
- `DELETE /api/business/clients/:id/notes/:noteId` — Delete note
- `GET /api/business/analytics` — Analytics: totals, type breakdown, retention, recent clients
- `GET /api/tenants/my` — Get current user's tenant + branding + role
- `POST /api/tenants` — Create new business account
- `PUT /api/tenants/:id` — Update tenant name/domain
- `GET/PUT /api/tenants/:id/branding` — Branding settings
- `GET/POST /api/tenants/:id/members` — Member list + invite by email
- `DELETE /api/tenants/:id/members/:memberId` — Remove member

## AI Correlation Engine

Located at `artifacts/api-server/src/lib/correlationEngine.ts`.

**Algorithm:** Pearson correlation coefficient (r) computed for all factor × outcome pairs.

**Factors (X):** sleepHours, waterIntake, stressLevel, sugarIntake, dairyIntake, glutenIntake, processedScore, calorieIntake

**Outcomes (Y):** acneSeverity, bloating, fatigue, mood, digestionQuality, brainFog, cravings, stress

**Confidence:** low (n<10), medium (10–19), high (n≥20)

**Alert threshold:** |r| ≥ 0.45 and confidence ≠ low

## Performance & Security

- `artifacts/api-server/src/lib/cache.ts` — LRU in-process cache with `CK.*` key helpers (tenant, dashboard, scores, etc.)
- `artifacts/api-server/src/middlewares/rateLimit.ts` — 300/min general, 30/min AI, 20/min auth limits
- `app.set("trust proxy", 1)` set in app.ts — X-Forwarded-For trusted from Replit proxy
- helmet + compression applied globally; raw body for Stripe webhooks only

## Important Notes

- Scores are 0–100 scale; symptom sliders are 0–10
- Do NOT use `UserButton` from Clerk — use `useUser()` hook only
- All mutations use `{ data: Body }` wrapper pattern (generated by Orval)
- Delete/update mutations use `{ id: number, data?: Body }` pattern
- `useGetTodaySymptomLog` returns `{}` on 404 — cast to `SymptomLog | undefined`
- Light mode CSS in `index.css` as `html.light {}`; ThemeProvider applies class to `<html>`
- `TenantProvider` wraps inside `SubscriptionProvider` in App.tsx — both inside `ThemeProvider`
- `Logo` component in layout.tsx reads from `useTenant()` — shows custom logo/name when branding is set
- `useListTenantMembers(id)` takes id as first positional arg, not object
- `useGetMyTenant()` returns 404 for users with no tenant — TenantProvider handles this gracefully

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
