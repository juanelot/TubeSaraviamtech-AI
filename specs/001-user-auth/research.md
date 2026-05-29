# Research: Authentication Module

**Branch**: `001-user-auth` | **Date**: 2026-05-27

## Decisions

### Auth Library
- **Decision**: Auth.js v5 (formerly NextAuth.js) with Next.js App Router
- **Rationale**: Official stack per constitution; native App Router support; built-in JWT + OAuth Google adapter; session management handled automatically
- **Alternatives considered**: Lucia Auth (less ecosystem), Clerk (paid SaaS, external dependency), custom JWT (reinventing the wheel)

### Session Strategy
- **Decision**: JWT sessions stored in httpOnly cookies (Auth.js default)
- **Rationale**: Stateless; no Redis dependency for session storage; compatible with Vercel edge runtime
- **Alternatives considered**: Database sessions (requires Session table queries on every request — avoided for performance)

### Password Hashing
- **Decision**: bcrypt via `bcryptjs` (Auth.js handles this internally with Credentials provider)
- **Rationale**: Industry standard; Auth.js Credentials provider integrates natively
- **Alternatives considered**: Argon2 (better theoretically but adds native binary dependency — problematic on Vercel)

### Email Provider
- **Decision**: Resend (assumption from spec)
- **Rationale**: Modern API, generous free tier, first-class Next.js/React Email integration
- **Alternatives considered**: SendGrid (heavier SDK), Postmark (pricier)

### Avatar Storage
- **Decision**: Cloudflare R2 via S3-compatible API
- **Rationale**: Spec assumption; no egress fees; S3-compatible SDK works without lock-in
- **Alternatives considered**: Vercel Blob (less control), Supabase Storage (extra dependency)

### Password Reset Token
- **Decision**: Stored in database (Prisma `PasswordResetToken` model), single-use, 1-hour TTL
- **Rationale**: FR-010 requires invalidation after use or 1 hour; stateless JWT tokens cannot be revoked
- **Alternatives considered**: Signed JWT reset tokens (cannot be invalidated after use)

### Rate Limiting
- **Decision**: Upstash Redis rate limiter via `@upstash/ratelimit`
- **Rationale**: Constitution requires rate limiting; Upstash is serverless-compatible (Vercel); no self-hosted Redis needed for auth endpoints
- **Alternatives considered**: In-memory rate limiting (doesn't work across serverless instances)

### Protected Routes
- **Decision**: Next.js middleware (`src/middleware.ts`) with Auth.js `auth()` helper
- **Rationale**: Intercepts requests before page render; FR-006 requires redirect for unauthenticated users
- **Alternatives considered**: Per-page `getServerSideProps` guards (verbose, error-prone)

### Activity Log
- **Decision**: Server Action writes to `ActivityLog` table on key events (analysis created, script generated)
- **Rationale**: FR-012 requires chronological history; lightweight append-only write pattern
- **Alternatives considered**: Event bus / queue (overkill for MVP)
