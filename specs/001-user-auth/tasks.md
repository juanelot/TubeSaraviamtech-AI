# Tasks: Authentication Module

**Input**: Design documents from `specs/001-user-auth/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/auth-api.md, quickstart.md

**Tests**: No test tasks generated (not requested in spec). Acceptance is via manual testing per spec.md acceptance scenarios.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story label (US1â€“US5 per spec.md)
- All paths are relative to project root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Next.js project and shared configuration before any feature work begins.

- [X] T001 Bootstrap Next.js App Router project with TypeScript using `pnpm create next-app tubesaraviamtech-ai --typescript --tailwind --app --src-dir --import-alias "@/*"`
- [X] T002 Install all auth module dependencies per quickstart.md: `pnpm add next-auth@beta @auth/prisma-adapter prisma @prisma/client zod bcryptjs resend react-email @react-email/components @upstash/ratelimit @upstash/redis @aws-sdk/client-s3 @aws-sdk/s3-request-presigner`
- [X] T003 Install dev dependencies: `pnpm add -D @types/bcryptjs`
- [X] T004 [P] Create `.env.local` with all required environment variable keys from quickstart.md (values as placeholders)
- [X] T005 [P] Create feature module directory structure: `src/features/auth/actions/`, `src/features/auth/components/`, `src/features/auth/hooks/`, `src/features/auth/lib/`, `src/features/auth/types/`
- [X] T006 [P] Create app route group directories: `src/app/(auth)/login/`, `src/app/(auth)/register/`, `src/app/(auth)/forgot-password/`, `src/app/(auth)/reset-password/`, `src/app/(protected)/dashboard/`, `src/app/(protected)/profile/`
- [X] T007 [P] Create `emails/` directory at project root for React Email templates
- [X] T008 [P] Configure `tsconfig.json` path aliases to ensure `@/*` resolves to `src/*`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema, Auth.js core config, and middleware â€” MUST be complete before any user story.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T009 Write Prisma schema in `prisma/schema.prisma` with all entities from data-model.md: User, Account, Session, VerificationToken, PasswordResetToken, ActivityLog, and enums Plan + ActionType
- [X] T010 Configure Prisma datasource for SQLite dev in `prisma/schema.prisma` (`provider = "sqlite"`, `url = env("DATABASE_URL")`)
- [X] T011 Run `pnpm prisma migrate dev --name init` to create the initial migration and generate Prisma client
- [X] T012 Create Auth.js configuration in `src/features/auth/lib/auth.config.ts` with Credentials provider and Google provider (no callbacks yet â€” just provider stubs)
- [X] T013 Create `src/auth.ts` as the Auth.js entry point that exports `auth`, `signIn`, `signOut`, and `handlers`
- [X] T014 Create Next.js API route handler in `src/app/api/auth/[...nextauth]/route.ts` that re-exports `handlers` from `src/auth.ts`
- [X] T015 Create `src/middleware.ts` with Auth.js middleware that protects all routes under `/dashboard`, `/analyzer`, `/scripts`, `/remix`, `/profile`, and `/api/analyze-channel`, `/api/generate-script`, `/api/viral-remix` â€” redirecting unauthenticated requests to `/login`
- [X] T016 Create rate limiter helpers in `src/features/auth/lib/rate-limit.ts` using `@upstash/ratelimit` (sliding window: 5 requests/60s for auth endpoints)
- [X] T017 Create password helpers in `src/features/auth/lib/password.ts` with `hashPassword(plain)` and `verifyPassword(plain, hash)` using bcryptjs
- [X] T018 Create token helpers in `src/features/auth/lib/tokens.ts` with `generateResetToken()` (crypto.randomUUID), `createPasswordResetToken(userId)`, and `validateResetToken(token)`
- [X] T019 Create shared TypeScript types in `src/features/auth/types/index.ts`: `AuthUser`, `SessionUser`, `ActionResult<T>`
- [X] T020 Create `src/features/auth/index.ts` as the public API barrel export for the auth module

**Checkpoint**: Foundation ready â€” database schema migrated, Auth.js configured, middleware active, helpers available. User story implementation can now begin.

---

## Phase 3: User Story 1 â€” New User Registration (Priority: P1) MVP

**Goal**: A visitor can create an account with email and password and land on the dashboard with an active session.

**Independent Test**: Navigate to `/register`, submit valid name/email/password â†’ verify redirect to `/dashboard` with session active. Submit duplicate email â†’ verify error message. Submit short password â†’ verify inline validation.

### Implementation

- [X] T021 [US1] Create Zod validation schema for registration in `src/features/auth/lib/auth.config.ts` (or separate `src/features/auth/lib/schemas.ts`): `RegisterSchema` with name (min 1), email (valid), password (min 8)
- [X] T022 [US1] Implement `registerUser` Server Action in `src/features/auth/actions/register.ts`: validate input with RegisterSchema, check duplicate email via Prisma, hash password, create User record with plan=FREE, auto sign-in via Auth.js, return redirect or error
- [X] T023 [US1] Apply rate limiting in `registerUser` action using helpers from `src/features/auth/lib/rate-limit.ts`
- [X] T024 [US1] Create `RegisterForm` component in `src/features/auth/components/RegisterForm.tsx` with controlled inputs for name, email, password; inline validation errors; loading state; calls `registerUser` action
- [X] T025 [US1] Create registration page in `src/app/(auth)/register/page.tsx` that renders `RegisterForm` with page metadata
- [X] T026 [US1] Create minimal `src/app/(protected)/dashboard/page.tsx` placeholder (heading + "Welcome" message) so redirect target exists

**Checkpoint**: User Story 1 complete. Registration, duplicate email error, and validation errors all testable independently.

---

## Phase 4: User Story 2 â€” Email/Password Login & Logout (Priority: P2)

**Goal**: A registered user can log in with email/password, access the dashboard, and log out with session destroyed.

**Independent Test**: Log in with valid credentials â†’ dashboard accessible. Log in with wrong password â†’ generic error shown (not which field failed). Click Logout â†’ redirected to `/login`, `/dashboard` now redirects back to login.

### Implementation

- [X] T027 [US2] Implement Auth.js Credentials provider `authorize` callback in `src/features/auth/lib/auth.config.ts`: find user by email, verify password with `verifyPassword()`, return user object or null (generic error â€” no enumeration per FR-013)
- [X] T028 [US2] Implement `loginWithCredentials` Server Action in `src/features/auth/actions/login.ts`: validate input with LoginSchema (email + password), apply rate limiting, call Auth.js `signIn("credentials", ...)`, handle errors uniformly as "INVALID_CREDENTIALS"
- [X] T029 [US2] Create `LoginForm` component in `src/features/auth/components/LoginForm.tsx` with email/password inputs, generic error display ("Invalid email or password"), loading state, link to `/register` and `/forgot-password`
- [X] T030 [US2] Create login page in `src/app/(auth)/login/page.tsx` that renders `LoginForm`
- [X] T031 [US2] Add logout button/action using Auth.js `signOut()` â€” implement as a Server Action call in a shared `LogoutButton` component in `src/features/auth/components/LogoutButton.tsx`
- [X] T032 [US2] Verify middleware in `src/middleware.ts` correctly redirects unauthenticated requests to `/login?callbackUrl=<original>` (no new code needed if T015 is complete â€” just validate behavior)

**Checkpoint**: User Story 2 complete. Login, logout, and protected route redirect all testable independently.

---

## Phase 5: User Story 3 â€” Google OAuth Login (Priority: P3)

**Goal**: A user can register or log in via Google with one click, existing accounts are merged by email.

**Independent Test**: Click "Continue with Google" â†’ complete Google authorization â†’ land on dashboard. Use Google email matching an existing email/password account â†’ logged into existing account (no duplicate user created). Deny Google authorization â†’ remain on login page with error message.

### Implementation

- [X] T033 [US3] Configure Google OAuth provider in `src/features/auth/lib/auth.config.ts` with `clientId: process.env.AUTH_GOOGLE_ID` and `clientSecret: process.env.AUTH_GOOGLE_SECRET`
- [X] T034 [US3] Implement account merge logic in Auth.js `signIn` callback in `src/features/auth/lib/auth.config.ts`: if OAuth email matches existing User, link the new Account to that User (do not create a duplicate User)
- [X] T035 [US3] Ensure new OAuth users get `plan: "FREE"` set in `jwt` or `session` callback, and User record is created via `@auth/prisma-adapter` correctly
- [X] T036 [US3] Add "Continue with Google" button to `LoginForm` and `RegisterForm` components â€” button calls `signIn("google")` client-side
- [X] T037 [US3] Handle OAuth denial/error: add error query param handling in `src/app/(auth)/login/page.tsx` â€” show "Google sign-in was cancelled" message when `?error=OAuthSignin` or `?error=Callback` present

**Checkpoint**: User Story 3 complete. Google login, account merge, and denial handling all testable independently.

---

## Phase 6: User Story 4 â€” Password Recovery (Priority: P4)

**Goal**: A user who forgot their password can request a reset link by email and set a new password.

**Independent Test**: Submit registered email on forgot-password page â†’ success message shown (same message for unknown emails). Click reset link in email â†’ enter new password â†’ redirected to login â†’ new password works. Click expired/used link â†’ error shown with prompt to request new link.

### Implementation

- [X] T038 [US4] Create React Email template in `emails/PasswordResetEmail.tsx` with reset link, 1-hour expiry notice, and plain-text fallback
- [X] T039 [US4] Implement `requestPasswordReset` Server Action in `src/features/auth/actions/reset-password.ts`: apply rate limiting (1 request/60s per identifier), find user by email silently, generate token via `createPasswordResetToken()`, send email via Resend, always return success (FR-013 anti-enumeration)
- [X] T040 [US4] Implement `resetPassword` Server Action in `src/features/auth/actions/reset-password.ts`: validate token via `validateResetToken()` (check exists, not used, not expired), hash new password, update User.password, mark token as used via `usedAt = now()`
- [X] T041 [US4] Create `ForgotPasswordForm` component in `src/features/auth/components/ForgotPasswordForm.tsx` with email input and always-success message display
- [X] T042 [US4] Create forgot-password page in `src/app/(auth)/forgot-password/page.tsx`
- [X] T043 [US4] Create `ResetPasswordForm` component in `src/features/auth/components/ResetPasswordForm.tsx` reading `token` from URL search params, with password input, error states for TOKEN_INVALID/TOKEN_EXPIRED/TOKEN_USED
- [X] T044 [US4] Create reset-password page in `src/app/(auth)/reset-password/page.tsx` that reads `?token=` param and passes to `ResetPasswordForm`

**Checkpoint**: User Story 4 complete. Reset request, email delivery, new password set, and error states all testable independently.

---

## Phase 7: User Story 5 â€” Profile Management (Priority: P5)

**Goal**: A logged-in user can update their display name and avatar, and view their activity history.

**Independent Test**: Navigate to `/profile` â†’ update name â†’ save â†’ changes persist after page refresh. Upload avatar image â†’ image shown in UI. View activity history â†’ chronological list of past analyses/scripts.

### Implementation

- [X] T045 [US5] Create `useSession` hook in `src/features/auth/hooks/useSession.ts` as thin wrapper over Auth.js `useSession` with typed `SessionUser` return
- [X] T046 [US5] Implement avatar upload helper in `src/features/auth/lib/avatar.ts`: validate file type (JPEG/PNG/WebP) and size (max 2MB), upload to Cloudflare R2 via S3 client, return public URL
- [X] T047 [US5] Implement `updateProfile` Server Action in `src/features/auth/actions/profile.ts`: require authenticated session (return UNAUTHENTICATED if missing), validate name, handle avatar file upload via `avatar.ts`, update User record in Prisma, return updated user
- [X] T048 [US5] Create `ProfileForm` component in `src/features/auth/components/ProfileForm.tsx` with name input, avatar upload with preview, activity history list (fetched via TanStack Query), and save button
- [X] T049 [US5] Create profile page in `src/app/(protected)/profile/page.tsx` that renders `ProfileForm` â€” protected by middleware (no extra auth check needed)
- [X] T050 [US5] Implement `ActivityLog` write helper in `src/features/auth/lib/activity.ts`: `logActivity(userId, actionType, referenceId?)` â€” append-only Prisma create, used by other modules when they generate analyses/scripts

**Checkpoint**: User Story 5 complete. Profile update, avatar upload, and activity history all testable independently.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Rate limiting validation, security hardening, and UI consistency across all auth flows.

- [X] T051 [P] Verify all auth Server Actions return identical generic error messages for email/password login and password reset (FR-013 anti-enumeration audit across T027, T028, T039)
- [X] T052 [P] Add `src/app/(auth)/layout.tsx` with shared auth page layout (centered card, TubeSaraviamtech AI branding, dark background per design system)
- [X] T053 [P] Add session expiry handling: configure Auth.js `session.maxAge` and add client-side redirect to `/login?expired=1` when session expires mid-use; show "Your session has expired" message on login page
- [X] T054 [P] Verify `pnpm prisma studio` shows correct schema â€” no orphaned fields, all relations intact
- [X] T055 Perform end-to-end walkthrough of all 5 user story acceptance scenarios from spec.md and confirm each passes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies â€” start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion â€” BLOCKS all user stories
- **US1 Registration (Phase 3)**: Depends on Phase 2
- **US2 Login/Logout (Phase 4)**: Depends on Phase 2 (and builds on US1 User entity)
- **US3 Google OAuth (Phase 5)**: Depends on Phase 2 + US2 login flow in place
- **US4 Password Recovery (Phase 6)**: Depends on Phase 2 (independent of US2/US3)
- **US5 Profile (Phase 7)**: Depends on Phase 2 + US1 (needs User entity and session)
- **Polish (Phase 8)**: Depends on all user story phases

### User Story Dependencies

- **US1 (P1)**: Independent after Foundation
- **US2 (P2)**: Independent after Foundation (uses same User entity as US1)
- **US3 (P3)**: Depends on US2 login flow being in place (extends LoginForm)
- **US4 (P4)**: Independent after Foundation
- **US5 (P5)**: Depends on US1 (User entity) and session being functional

### Within Each User Story

- Schema/types before actions
- Actions before components
- Components before pages
- Rate limiting added within each action (not as a separate step)

### Parallel Opportunities

- T004, T005, T006, T007, T008 â€” all Phase 1 setup tasks (parallel)
- T009â€“T020 â€” foundational tasks can be partially parallelized (schema first, then helpers)
- T051, T052, T053, T054 â€” all polish tasks (parallel)
- US4 (Password Recovery) can be worked in parallel with US3 (Google OAuth) after Foundation

---

## Parallel Example: Foundational Phase

```
Parallel group A (after T011 â€” migration done):
  T012: auth.config.ts (Credentials + Google provider stubs)
  T016: rate-limit.ts
  T017: password.ts
  T018: tokens.ts
  T019: types/index.ts

Sequential after T012:
  T013: src/auth.ts
  T014: api/auth/[...nextauth]/route.ts
  T015: middleware.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Registration)
4. **STOP and VALIDATE**: Visit `/register`, create account, verify dashboard redirect
5. Demo-ready: basic email registration working

### Incremental Delivery

1. Setup + Foundational â†’ base ready
2. + US1 Registration â†’ users can sign up
3. + US2 Login/Logout â†’ users can return
4. + US3 Google OAuth â†’ frictionless onboarding
5. + US4 Password Recovery â†’ no user lockout
6. + US5 Profile â†’ personalization
7. + Polish â†’ production-hardened

---

## Notes

- [P] = different files, no blocking dependencies between those tasks
- [USn] label maps task to user story for traceability
- No test tasks generated â€” acceptance via manual spec scenario walkthrough
- Commit after each phase checkpoint
- Never use npm or yarn â€” pnpm only (Constitution Principle II)
- All inputs validated with Zod before reaching Prisma or Auth.js (Constitution Principle IV)

