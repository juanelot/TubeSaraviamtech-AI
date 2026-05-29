<!--
SYNC IMPACT REPORT
==================
Version change: [TEMPLATE] → 1.0.0
Modified principles: N/A (initial ratification)
Added sections:
  - I. Spec-Driven Development
  - II. Package Management (pnpm-only)
  - III. AI-First Architecture
  - IV. Security & Data Integrity
  - V. Performance & Scalability
  - VI. Simplicity & Modularity
  - Tech Stack & Constraints
  - Development Workflow
  - Governance
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no changes needed (generic enough)
  - .specify/templates/spec-template.md ✅ no changes needed (generic enough)
  - .specify/templates/tasks-template.md ✅ no changes needed (generic enough)
Deferred items:
  - TODO(RATIFICATION_DATE): Set to today 2026-05-27 (first ratification)
-->

# TubeSaraviamtech AI Constitution

## Core Principles

### I. Spec-Driven Development

All features MUST begin with a written specification before any code is written.
The order is non-negotiable: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks`
→ `/speckit-implement`. Skipping or reordering these steps is not permitted.

Every feature MUST map to a user story with measurable acceptance criteria.
Vague requirements MUST be clarified via `/speckit-clarify` before planning begins.

### II. Package Management — pnpm Only (NON-NEGOTIABLE)

The project MUST use `pnpm` exclusively for all package management operations.
`npm` and `yarn` are strictly forbidden in any script, CI step, or developer instruction.

- Create project: `pnpm create next-app tubesaraviamtech-ai`
- Install deps: `pnpm add <package>`
- Dev server: `pnpm dev`
- Production build: `pnpm build`

Rationale: pnpm provides superior security, disk efficiency, and deterministic installs
critical for a SaaS product with multiple AI API dependencies.

### III. AI-First Architecture

Every user-facing feature MUST leverage at least one AI model (OpenAI, Gemini, or Claude).
AI calls MUST be abstracted behind a service layer (`src/services/ai/`) so the underlying
model can be swapped without changing feature code.

Prompts are first-class artifacts: each prompt MUST live in `src/lib/prompts/` as a
named, versioned constant — no inline prompt strings in route handlers or components.

Streaming responses MUST be used for all AI-generated content to ensure perceived
performance targets are met.

### IV. Security & Data Integrity

All API routes MUST be protected by authentication middleware — unauthenticated requests
MUST return 401 before any business logic executes.

All external inputs (API bodies, query params) MUST be validated with Zod schemas before
processing. Raw unvalidated data MUST never reach the database or AI services.

Rate limiting MUST be enforced per user and per plan tier:
- Free: 3 channel analyses/day, 2 scripts/day
- Pro: unlimited
- Enterprise: unlimited + API access

JWT tokens MUST be short-lived. Sensitive credentials (API keys, DB URIs) MUST be
stored in environment variables only — never committed to the repository.

### V. Performance & Scalability

Lighthouse score MUST remain above 90 on all pages.
Server-Side Rendering (SSR) MUST be used for pages requiring SEO (landing, blog).
Client-side data fetching MUST use TanStack Query with appropriate cache TTLs.
Redis MUST be used for caching YouTube API responses to minimize quota consumption.

Lazy loading MUST be applied to all heavy components (charts, AI result panels).
AI streaming responses MUST begin rendering within 500ms of request initiation.

### VI. Simplicity & Modularity

Features MUST be organized as self-contained modules under `src/features/<module>/`.
Each module owns its components, hooks, actions, and types — cross-module imports
are permitted only through explicitly exported public APIs.

Code duplication across three or more locations MUST be extracted into `src/utils/`
or `src/lib/`. Abstractions MUST NOT be introduced speculatively — only when the
third real use case exists.

No external library may be added without justifying why the existing stack cannot
solve the problem. The goal is minimal, purposeful dependencies.

## Tech Stack & Constraints

### Official Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui + Framer Motion |
| State | Zustand (global) + TanStack Query (server state) |
| Backend | Next.js Server Actions + API Routes |
| ORM | Prisma |
| Database (prod) | PostgreSQL |
| Database (dev) | SQLite |
| Cache | Redis (ioredis) |
| Auth | Auth.js + JWT + OAuth Google |
| AI | OpenAI API + Gemini API + Claude API |
| Automation | n8n (webhooks + cron jobs) |
| Deploy | Vercel (frontend) + VPS Docker (backend) + Cloudflare (CDN) |
| Containers | Docker |
| Package manager | **pnpm** (see Principle II) |

### Design System

- Color scheme: `#0F172A` (bg), `#7C3AED` (primary), `#22C55E` (success), `#F59E0B` (warning)
- Visual style: Modern SaaS, minimalist, premium, dark mode, light glassmorphism
- UI inspiration: Notion, Linear, Perplexity

### Database Schema (canonical)

Tables: `users`, `channel_analysis`, `scripts`, `viral_remix`, `subscriptions`

### Project Structure

```
src/
├── app/          # Next.js App Router pages & layouts
├── actions/      # Server Actions
├── api/          # API route handlers
├── components/   # Shared UI components
├── features/     # Feature modules (auth, analyzer, scripts, remix)
├── hooks/        # Custom React hooks
├── lib/          # Utilities, prompts, config
├── prisma/       # Schema & migrations
├── services/     # External service clients (AI, YouTube, Redis)
├── store/        # Zustand stores
├── styles/       # Global styles
├── types/        # Shared TypeScript types
└── utils/        # Pure utility functions
```

## Development Workflow

### Feature Lifecycle

1. Run `/speckit-specify` — write the feature spec with user stories
2. Run `/speckit-clarify` (optional) — resolve ambiguities before planning
3. Run `/speckit-plan` — choose architecture and tech approach
4. Run `/speckit-analyze` (optional) — verify cross-artifact consistency
5. Run `/speckit-tasks` — generate ordered task list
6. Run `/speckit-implement` — execute all tasks

### Branching & Commits

Feature branches MUST follow the naming convention: `###-feature-name` (e.g., `001-auth-module`).
Every Spec Kit command completion SHOULD be followed by a git commit via `/speckit-git-commit`.
Commits MUST reference the task ID (e.g., `feat(auth): implement OAuth Google [T005]`).

### Plan Tiers & Enforcement

| Feature | Free | Pro | Enterprise |
|---|---|---|---|
| Channel analyses/day | 3 | Unlimited | Unlimited |
| Scripts/day | 2 | Unlimited | Unlimited |
| Export (PDF/MD) | No | Yes | Yes |
| Viral Remix | Limited | Unlimited | Unlimited |
| API Access | No | No | Yes |
| Multi-user / Teams | No | No | Yes |
| White label | No | No | Yes |

Plan limits MUST be enforced server-side (middleware + rate limiter) — never client-side only.

### Quality Gates

Before any feature is marked complete:
- [ ] All Zod validation in place for API inputs
- [ ] Authentication middleware applied to protected routes
- [ ] Rate limiting enforced for the relevant plan tier
- [ ] TanStack Query cache configured for data-fetching hooks
- [ ] Lighthouse score verified > 90
- [ ] No inline prompt strings — all prompts in `src/lib/prompts/`
- [ ] pnpm used exclusively (no package-lock.json or yarn.lock present)

## Governance

This constitution supersedes all other development practices and preferences.
Any deviation requires a documented amendment following the procedure below.

**Amendment Procedure**:
1. Propose the change with rationale in writing.
2. Identify which tasks/features are affected.
3. Update this file with version bump per semantic versioning:
   - MAJOR: principle removal or backward-incompatible redefinition
   - MINOR: new principle or material expansion of guidance
   - PATCH: clarifications, wording, non-semantic refinements
4. Update `LAST_AMENDED_DATE`.
5. Propagate changes to affected templates.
6. Commit with message: `docs: amend constitution to vX.Y.Z (<summary>)`

All pull requests MUST verify compliance with all six Core Principles before merge.
Complexity violations (e.g., adding a 4th AI provider) MUST be justified in `plan.md`
under the Complexity Tracking table.

**Version**: 1.0.0 | **Ratified**: 2026-05-27 | **Last Amended**: 2026-05-27
