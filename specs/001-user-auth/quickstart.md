# Quickstart: Authentication Module

**Branch**: `001-user-auth` | **Date**: 2026-05-27

## Dependencies to Install

```bash
pnpm add next-auth@beta @auth/prisma-adapter
pnpm add prisma @prisma/client
pnpm add zod
pnpm add bcryptjs
pnpm add @types/bcryptjs -D
pnpm add resend react-email @react-email/components
pnpm add @upstash/ratelimit @upstash/redis
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

## Environment Variables Required

```env
# Auth.js
AUTH_SECRET=<generate with: openssl rand -base64 32>
AUTH_URL=http://localhost:3000

# Google OAuth
AUTH_GOOGLE_ID=<from Google Cloud Console>
AUTH_GOOGLE_SECRET=<from Google Cloud Console>

# Database
DATABASE_URL="file:./dev.db"  # SQLite for dev
# DATABASE_URL="postgresql://..."  # PostgreSQL for prod

# Email (Resend)
RESEND_API_KEY=<from resend.com>
RESEND_FROM_EMAIL=noreply@tubesaraviamtech.ai

# Rate Limiting (Upstash)
UPSTASH_REDIS_REST_URL=<from upstash.com>
UPSTASH_REDIS_REST_TOKEN=<from upstash.com>

# Avatar Storage (Cloudflare R2)
R2_ACCOUNT_ID=<from Cloudflare dashboard>
R2_ACCESS_KEY_ID=<R2 API token>
R2_SECRET_ACCESS_KEY=<R2 API token>
R2_BUCKET_NAME=tubesaraviamtech-avatars
R2_PUBLIC_URL=https://avatars.tubesaraviamtech.ai
```

## Feature Module Structure

```
src/features/auth/
├── actions/
│   ├── register.ts          # registerUser server action
│   ├── login.ts             # loginWithCredentials server action
│   ├── reset-password.ts    # requestPasswordReset + resetPassword
│   └── profile.ts           # updateProfile server action
├── components/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── ForgotPasswordForm.tsx
│   ├── ResetPasswordForm.tsx
│   └── ProfileForm.tsx
├── hooks/
│   └── useSession.ts        # thin wrapper over Auth.js useSession
├── lib/
│   ├── auth.config.ts       # Auth.js configuration
│   ├── password.ts          # bcrypt helpers
│   ├── tokens.ts            # reset token generation/validation
│   └── rate-limit.ts        # Upstash rate limiter helpers
└── types/
    └── index.ts             # AuthUser, SessionUser types

src/app/(auth)/
├── login/page.tsx
├── register/page.tsx
├── forgot-password/page.tsx
└── reset-password/page.tsx

src/app/(protected)/
├── dashboard/page.tsx       # requires auth (middleware)
└── profile/page.tsx

src/middleware.ts            # Auth.js middleware for protected routes

src/lib/prompts/             # (no prompts for auth — pure data module)

prisma/
├── schema.prisma            # User, Account, Session, PasswordResetToken, ActivityLog
└── migrations/

emails/
├── PasswordResetEmail.tsx   # React Email template
```

## Implementation Order

1. Prisma schema + `pnpm prisma migrate dev`
2. Auth.js config (`auth.config.ts` + `src/auth.ts`)
3. Middleware (`src/middleware.ts`)
4. Register action + RegisterForm
5. Login action + LoginForm
6. Google OAuth (provider config + account merge logic)
7. Password reset (token generation + Resend email + reset form)
8. Profile update (name + avatar upload to R2)
9. Activity log (append on key actions)
10. Rate limiting on all auth endpoints
