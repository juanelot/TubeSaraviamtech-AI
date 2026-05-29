# Feature Specification: Authentication Module

**Feature Branch**: `001-user-auth`

**Created**: 2026-05-27

**Status**: Draft

**Input**: User description: "Módulo de autenticación completo para TubeSaraviamtech AI — registro, login, logout, OAuth Google, recuperación de contraseña, gestión de perfil e historial de usuario."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — New User Registration (Priority: P1)

A new visitor arrives at TubeSaraviamtech AI and creates an account using their email and
password. After registering, they are automatically logged in and redirected to the dashboard.

**Why this priority**: Registration is the entry point to all platform value. Without it,
no other feature is accessible.

**Independent Test**: Can be fully tested by visiting the registration page, submitting
valid credentials, and verifying the user lands on the dashboard with a persistent session.

**Acceptance Scenarios**:

1. **Given** a visitor on the registration page, **When** they submit a valid email and
   password (min 8 chars), **Then** an account is created and they are redirected to the
   dashboard with an active session.
2. **Given** a visitor submitting registration, **When** the email already exists, **Then**
   a clear error message is shown and no duplicate account is created.
3. **Given** a visitor submitting registration, **When** the password is too short or the
   email is malformed, **Then** inline validation errors appear before form submission.

---

### User Story 2 — Email/Password Login & Logout (Priority: P2)

A registered user logs in with their email and password, accesses the platform, and can
securely log out when done.

**Why this priority**: Core session management — required for all authenticated flows.

**Independent Test**: Can be fully tested by logging in with valid credentials, verifying
dashboard access, then logging out and confirming the session is destroyed.

**Acceptance Scenarios**:

1. **Given** a registered user on the login page, **When** they submit correct credentials,
   **Then** they are redirected to the dashboard with a valid session.
2. **Given** a registered user on the login page, **When** they submit wrong credentials,
   **Then** a generic "Invalid email or password" error is shown (no account enumeration).
3. **Given** a logged-in user, **When** they click Logout, **Then** their session is
   destroyed and they are redirected to the login page.
4. **Given** an unauthenticated visitor accessing a protected route, **When** the page
   loads, **Then** they are redirected to the login page.

---

### User Story 3 — OAuth Google Login (Priority: P3)

A user can register or log in using their Google account with one click, without creating
a separate password.

**Why this priority**: Reduces friction for new users and is a strong conversion driver
for a SaaS product in the creator/marketer niche.

**Independent Test**: Can be fully tested by clicking "Continue with Google," completing
the Google OAuth flow, and verifying the user lands on the dashboard with an active session.

**Acceptance Scenarios**:

1. **Given** a new visitor clicking "Continue with Google," **When** they complete the
   Google authorization, **Then** an account is created and they are logged in.
2. **Given** an existing user whose email matches a Google account, **When** they use
   Google OAuth, **Then** they are logged into their existing account (accounts merged).
3. **Given** a user who denies Google authorization, **When** they are returned to the app,
   **Then** they see a clear message and remain on the login page.

---

### User Story 4 — Password Recovery (Priority: P4)

A registered user who has forgotten their password can request a reset link via email and
set a new password.

**Why this priority**: Essential for user retention; prevents account lockout from becoming
a churn event.

**Independent Test**: Can be fully tested by requesting a reset link, clicking the link in
the email, and setting a new password that works on the next login.

**Acceptance Scenarios**:

1. **Given** a user on the forgot-password page, **When** they submit a registered email,
   **Then** a reset link is sent and a success message is shown (even if email not found,
   to prevent enumeration).
2. **Given** a user clicking a valid reset link, **When** they submit a new password,
   **Then** the password is updated and they are redirected to login.
3. **Given** a user clicking an expired or already-used reset link, **When** the page
   loads, **Then** they see a clear error and are prompted to request a new link.

---

### User Story 5 — Profile Management (Priority: P5)

A logged-in user can view and update their profile information (name, avatar) and see
their activity history on the platform.

**Why this priority**: Supports user retention and personalization; not blocking for MVP
core value delivery.

**Independent Test**: Can be fully tested by navigating to the profile page, updating
name/avatar, saving, and confirming the changes persist across sessions.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the profile page, **When** they update their name or
   upload a new avatar, **Then** changes are saved and reflected immediately across the UI.
2. **Given** a logged-in user on the profile page, **When** they view their activity
   history, **Then** they see a chronological list of analyses and scripts they have
   generated.

---

### Edge Cases

- What happens when a user registers with an email that belongs to an existing OAuth account?
  → Email is linked to existing account; user is prompted to log in with their original method.
- What happens if Google OAuth service is temporarily unavailable?
  → A fallback error message is shown; email/password login remains fully functional.
- What happens if the password reset email is not received?
  → User can re-request after a 60-second cooldown. Rate limiting prevents abuse.
- What happens when a session token expires mid-session?
  → The user is silently redirected to login with a "Your session has expired" message.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow new users to register with a valid email and password.
- **FR-002**: The system MUST validate email format and enforce a minimum password length of 8 characters on registration.
- **FR-003**: The system MUST prevent duplicate account creation for the same email address.
- **FR-004**: The system MUST allow registered users to log in with email and password.
- **FR-005**: The system MUST destroy the user session completely on logout.
- **FR-006**: The system MUST redirect unauthenticated users to the login page when they access protected routes.
- **FR-007**: The system MUST support Google OAuth 2.0 as a login and registration method.
- **FR-008**: The system MUST merge accounts when a Google OAuth email matches an existing email/password account.
- **FR-009**: The system MUST allow users to request a password reset link via email.
- **FR-010**: The system MUST invalidate password reset links after use or after 1 hour.
- **FR-011**: The system MUST allow logged-in users to update their display name and avatar.
- **FR-012**: The system MUST display the user's activity history (analyses, scripts) on their profile page.
- **FR-013**: The system MUST NOT reveal whether an email is registered when handling login errors or password reset requests (no account enumeration).
- **FR-014**: The system MUST enforce rate limiting on login, registration, and password reset endpoints.
- **FR-015**: The system MUST assign every new user a default plan tier of "free" at registration.

### Key Entities

- **User**: Represents a registered account. Key attributes: id, name, email, hashed password,
  plan (free/pro/enterprise), avatar URL, OAuth provider info, created_at, updated_at.
- **Session**: Represents an active authenticated session. Key attributes: token, user_id,
  expires_at.
- **PasswordResetToken**: Represents a single-use reset link. Key attributes: token, user_id,
  expires_at, used_at.
- **ActivityLog**: Represents a user action entry. Key attributes: id, user_id, action_type
  (analysis/script/remix), reference_id, created_at.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user MUST be able to complete registration and reach the dashboard in
  under 60 seconds from a cold start.
- **SC-002**: A returning user MUST be able to log in (email or Google) and reach the
  dashboard in under 30 seconds.
- **SC-003**: Google OAuth login MUST complete the full flow (redirect → authorize → return)
  in under 10 seconds under normal network conditions.
- **SC-004**: A password reset email MUST be delivered within 2 minutes of the request.
- **SC-005**: 100% of protected routes MUST reject unauthenticated requests — zero
  unauthorized data access is acceptable.
- **SC-006**: The authentication flow MUST achieve a task completion rate of 95% or above
  for new users on first attempt (measured by completed registrations / initiated registrations).
- **SC-007**: Account enumeration attacks MUST be prevented — login and reset error messages
  MUST be identical regardless of whether the email exists.

## Assumptions

- Users have a stable internet connection during the OAuth flow.
- Email delivery is handled by a transactional email provider (e.g., Resend or SendGrid);
  specific provider selection is a technical decision for the plan phase.
- Avatar uploads are limited to common image formats (JPEG, PNG, WebP) with a max size of
  2 MB; images are not stored locally but via an object storage service.
- The "free" plan is the default at registration; plan upgrades are handled by a separate
  billing/subscription module (out of scope for this spec).
- Social login is limited to Google in Phase 1; additional providers (GitHub, Twitter) are
  out of scope.
- Multi-factor authentication (MFA) is out of scope for this spec.
- User data deletion ("right to be forgotten") flows are out of scope for this spec but
  must be considered in data model design.
