# API Contracts: Authentication Module

**Branch**: `001-user-auth` | **Date**: 2026-05-27

All endpoints are Next.js Server Actions or API Routes under `/api/auth/`.
Auth.js handles `/api/auth/[...nextauth]` routes automatically.

---

## Server Actions (src/features/auth/actions/)

### `registerUser(formData)`
```typescript
// Input (Zod-validated)
{
  name: string;       // min 1 char
  email: string;      // valid email format
  password: string;   // min 8 chars
}

// Success response
{
  success: true;
  redirectTo: "/dashboard";
}

// Error responses
{ success: false; error: "EMAIL_EXISTS" }
{ success: false; error: "VALIDATION_ERROR"; fields: Record<string, string> }
{ success: false; error: "RATE_LIMITED"; retryAfter: number }
```

### `loginWithCredentials(formData)`
```typescript
// Input (Zod-validated)
{
  email: string;
  password: string;
}

// Success
{ success: true; redirectTo: "/dashboard" }

// Error — always generic (FR-013 anti-enumeration)
{ success: false; error: "INVALID_CREDENTIALS" }
{ success: false; error: "RATE_LIMITED"; retryAfter: number }
```

### `requestPasswordReset(formData)`
```typescript
// Input
{ email: string }

// Always returns success to prevent enumeration (FR-013)
{ success: true; message: "If this email exists, a reset link has been sent." }
{ success: false; error: "RATE_LIMITED"; retryAfter: number }
```

### `resetPassword(formData)`
```typescript
// Input
{
  token: string;      // from URL param
  password: string;   // min 8 chars
}

// Success
{ success: true; redirectTo: "/login" }

// Errors
{ success: false; error: "TOKEN_INVALID" }
{ success: false; error: "TOKEN_EXPIRED" }
{ success: false; error: "TOKEN_USED" }
{ success: false; error: "VALIDATION_ERROR" }
```

### `updateProfile(formData)`
```typescript
// Input (requires authenticated session)
{
  name?: string;
  avatarFile?: File;   // JPEG/PNG/WebP, max 2MB
}

// Success
{ success: true; user: { name: string; image: string } }

// Errors
{ success: false; error: "UNAUTHENTICATED" }
{ success: false; error: "FILE_TOO_LARGE" }
{ success: false; error: "FILE_TYPE_INVALID" }
```

---

## Protected Route Contract

Defined in `src/middleware.ts`:

```typescript
// Routes requiring authentication
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/analyzer",
  "/scripts",
  "/remix",
  "/profile",
  "/api/analyze-channel",
  "/api/generate-script",
  "/api/viral-remix",
];

// Behavior
// - Unauthenticated → redirect to /login?callbackUrl=<original>
// - Authenticated → pass through
```

---

## Auth.js Managed Routes (automatic)

| Route | Purpose |
|---|---|
| `GET /api/auth/signin` | Sign-in page redirect |
| `POST /api/auth/signin/credentials` | Credentials login |
| `GET /api/auth/signin/google` | Google OAuth initiation |
| `GET /api/auth/callback/google` | Google OAuth callback |
| `POST /api/auth/signout` | Logout + session destruction |
| `GET /api/auth/session` | Current session (client-side) |

---

## Email Templates (via Resend + React Email)

### Password Reset Email
```
Subject: Reset your TubeSaraviamtech AI password
Body: Link to /reset-password?token=<token>
Link expiry: 1 hour (stated in email)
```
