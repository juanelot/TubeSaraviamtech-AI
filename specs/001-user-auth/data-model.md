# Data Model: Authentication Module

**Branch**: `001-user-auth` | **Date**: 2026-05-27

## Prisma Schema

```prisma
// prisma/schema.prisma

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  password      String?   // null for OAuth-only accounts
  image         String?   // avatar URL (Cloudflare R2)
  plan          Plan      @default(FREE)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Auth.js relations
  accounts      Account[]
  sessions      Session[]

  // App relations
  passwordResetTokens PasswordResetToken[]
  activityLogs        ActivityLog[]
  channelAnalyses     ChannelAnalysis[]
  scripts             Script[]
  viralRemixes        ViralRemix[]
  subscription        Subscription?

  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

model PasswordResetToken {
  id        String    @id @default(cuid())
  token     String    @unique
  userId    String
  expiresAt DateTime
  usedAt    DateTime?
  createdAt DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("password_reset_tokens")
}

model ActivityLog {
  id          String       @id @default(cuid())
  userId      String
  actionType  ActionType
  referenceId String?      // ID of the related resource
  createdAt   DateTime     @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("activity_logs")
}

enum Plan {
  FREE
  PRO
  ENTERPRISE
}

enum ActionType {
  CHANNEL_ANALYSIS
  SCRIPT_GENERATED
  VIRAL_REMIX
}
```

## Entity Summary

| Entity | Purpose | Key Constraints |
|---|---|---|
| User | Registered account | email unique; password null for OAuth users |
| Account | OAuth provider link | provider+providerAccountId unique pair |
| Session | Auth.js JWT session (DB strategy optional) | sessionToken unique |
| VerificationToken | Email verification | identifier+token unique |
| PasswordResetToken | Single-use reset link | token unique; usedAt null = unused; expiresAt = now+1h |
| ActivityLog | User action history | append-only; no updates |

## Validation Rules

| Field | Rule | Source |
|---|---|---|
| email | Valid email format, unique | FR-002, FR-003 |
| password | Min 8 characters | FR-002 |
| PasswordResetToken.expiresAt | now() + 1 hour on creation | FR-010 |
| PasswordResetToken.usedAt | Set on first use; reject if not null | FR-010 |
| User.plan | Default FREE on registration | FR-015 |

## State Transitions

### PasswordResetToken
```
created (usedAt=null, expiresAt=future)
  → used: usedAt set, token invalid
  → expired: expiresAt < now(), token invalid
```

### User.plan
```
FREE (default at registration)
  → PRO (via billing module — out of scope)
  → ENTERPRISE (via billing module — out of scope)
```
