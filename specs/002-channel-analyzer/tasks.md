# Tasks: Analizador de Canales YouTube

**Input**: Design documents from `specs/002-channel-analyzer/`

**Branch**: `002-channel-analyzer` | **Date**: 2026-05-27

**Prerequisites**: plan.md âœ… | spec.md âœ… | research.md âœ… | data-model.md âœ… | contracts/ âœ… | quickstart.md âœ…

**Tests**: Not requested â€” no test tasks included.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Paths are relative to `tubesaraviamtech-ai/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies, configure env, and prepare project for the new module.

- [X] T001 Install `googleapis` package via `pnpm add googleapis` in `tubesaraviamtech-ai/`
- [X] T002 [P] Install `recharts` via `pnpm add recharts` in `tubesaraviamtech-ai/`
- [X] T003 Add `YOUTUBE_API_KEY` to `.env.local` and to env validation schema in `tubesaraviamtech-ai/src/lib/env.ts` (or equivalent env config file)
- [X] T004 Create feature module directory structure: `src/features/analyzer/types/`, `src/features/analyzer/actions/`, `src/features/analyzer/hooks/`, `src/features/analyzer/components/`
- [X] T005 [P] Create services directory structure: `src/services/youtube/` and `src/services/ai/` (if not already present)

**Checkpoint**: Dependencies installed, env configured, directory structure ready.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.

**âš ï¸ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 Add `ChannelAnalysis` model to `prisma/schema.prisma` (full model from data-model.md including indexes and relation to User)
- [X] T007 Add `channelAnalyses ChannelAnalysis[]` relation to `User` model in `prisma/schema.prisma`
- [X] T008 Run Prisma migration: `npx prisma migrate dev --name add-channel-analysis` from `tubesaraviamtech-ai/`
- [X] T009 Create TypeScript types in `src/features/analyzer/types/index.ts` â€” export `ChannelReport`, `TopVideo`, `AIInsight`, `AnalyzeState`, `ChannelAnalysisResult` interfaces from data-model.md
- [X] T010 Create YouTube API client in `src/services/youtube/client.ts` â€” initialize `googleapis` YouTube v3 client with `YOUTUBE_API_KEY` (server-side only)
- [X] T011 Create YouTube API response types in `src/services/youtube/types.ts` â€” TypeScript interfaces matching YouTube Data API v3 response shapes for channel and video data
- [X] T012 Create AI prompt constant in `src/lib/prompts/channel-analyzer.ts` â€” `CHANNEL_ANALYSIS_PROMPT` that takes `ChannelReport` JSON and requests 7 insights in `AIInsight[]` format
- [X] T013 Create module public API in `src/features/analyzer/index.ts` â€” re-export types, actions, hooks, and components

**Checkpoint**: DB schema migrated, types defined, YouTube client ready, AI prompt written. User stories can now begin.

---

## Phase 3: User Story 1 â€” AnÃ¡lisis BÃ¡sico de Canal (Priority: P1) ðŸŽ¯ MVP

**Goal**: User pastes a YouTube channel URL and receives a complete report with channel name, subscribers, total videos, and top 10 videos by views.

**Independent Test**: Paste `https://youtube.com/@elrubius` â†’ verify report renders with channel name, subscriber count, total videos, and 10 video rows with title + views.

### Implementation for User Story 1

- [X] T014 [US1] Implement URL parser in `src/services/youtube/channelService.ts` â€” `parseYouTubeUrl(url: string)` returns `{ type: 'channel'|'video'|'invalid', id: string }` supporting `/channel/ID`, `/@handle`, `/c/name`, `/user/name`, `/watch?v=ID` formats
- [X] T015 [US1] Implement `resolveChannelId()` in `src/services/youtube/channelService.ts` â€” resolves all URL types to a canonical YouTube channel ID using `channels.list` with `id`, `forHandle`, or `forUsername` params; for video URLs uses `videos.list?part=snippet` to extract channelId
- [X] T016 [US1] Implement `fetchChannelData()` in `src/services/youtube/channelService.ts` â€” calls `channels.list?part=snippet,statistics` to get channel name, image, handle, subscriberCount, totalVideos, viewCount
- [X] T017 [US1] Implement `fetchTopVideos()` in `src/services/youtube/channelService.ts` â€” gets channel's upload playlist ID, calls `playlistItems.list` to get video IDs (up to 50), then `videos.list?part=snippet,statistics,contentDetails` to get full video data; returns sorted by viewCount desc
- [X] T018 [US1] Implement Redis cache wrapper in `src/services/youtube/channelService.ts` â€” check/set `yt:channel:{channelId}` key with 6h TTL before calling YouTube API; use existing Upstash Redis client
- [X] T019 [US1] Implement `calculateMetrics()` in `src/services/youtube/channelService.ts` â€” derives `ChannelReport.metrics`: averageViews, averageEngagementRate, publishFrequencyPerWeek, averageDurationSeconds, bestPublishDay, viralThreshold, publishDayDistribution, dominantKeywords, averageTitleLength, titlesWithNumbers, titlesWithQuestions
- [X] T020 [US1] Implement rate limiter check in `src/features/analyzer/actions/analyzeChannel.ts` â€” reuse `src/features/auth/lib/rate-limit.ts` infrastructure with key `ratelimit:channel-analysis:{userId}`, FREE: 3/day sliding window
- [X] T021 [US1] Implement `analyzeChannel` Server Action in `src/features/analyzer/actions/analyzeChannel.ts` â€” orchestrates: auth check â†’ rate limit check â†’ URL parse/resolve â†’ fetch channel data (with cache) â†’ calculate metrics â†’ save to DB â†’ return `AnalyzeState`; does NOT call AI yet (AI added in US3)
- [X] T022 [US1] Implement `useAnalyzeChannel` hook in `src/features/analyzer/hooks/useAnalyzeChannel.ts` â€” wraps `analyzeChannel` Server Action with `useActionState`, exposes `{ state, formAction, isPending }`
- [X] T023 [US1] Create `AnalyzerForm` component in `src/features/analyzer/components/AnalyzerForm.tsx` â€” URL input field + "Analizar Canal" submit button + progress states (idle â†’ fetching â†’ analyzing â†’ done/error); shows video URL detection alert when applicable; shows rate limit banner when `state.status === 'rate_limited'`
- [X] T024 [US1] Create analyzer page in `src/app/(protected)/dashboard/analyzer/page.tsx` â€” Server Component that renders `AnalyzerForm` + conditionally renders `AnalysisDashboard` when `state.status === 'success'`
- [X] T025 [US1] Update dashboard main page to add "Analizador de Canales" navigation link pointing to `/dashboard/analyzer` (find existing dashboard navigation file)

**Checkpoint**: User can paste a URL and get a channel report with name, subscribers, and top videos. Rate limiting enforced. Progress shown. MVP deliverable.

---

## Phase 4: User Story 2 â€” Dashboard Visual con MÃ©tricas Avanzadas (Priority: P2)

**Goal**: Analysis results display as a rich visual dashboard with metric cards, top videos table, and publish day distribution chart.

**Independent Test**: Load an existing `ChannelAnalysis` record from DB and verify all 4 metric cards render with numeric values, `TopVideosTable` shows 10 rows with thumbnails, and `PublishDayChart` renders a bar chart.

### Implementation for User Story 2

- [X] T026 [US2] Create `ChannelHeader` component in `src/features/analyzer/components/ChannelHeader.tsx` â€” shows channel avatar, name, @handle, subscribers (formatted), total videos; glassmorphism card style
- [X] T027 [P] [US2] Create `MetricsCards` component in `src/features/analyzer/components/MetricsCards.tsx` â€” 4 glassmorphism cards: "Views Promedio", "Mejor Video" (title + views), "Engagement Rate" (%), "DuraciÃ³n Promedio" (formatted mm:ss); reads from `ChannelReport.metrics`
- [X] T028 [P] [US2] Create `TopVideosTable` component in `src/features/analyzer/components/TopVideosTable.tsx` â€” table of top 10 videos with columns: thumbnail (img), title (truncated), views (formatted), likes, engagement rate, duration; links video title to YouTube
- [X] T029 [US2] Create `PublishDayChart` component in `src/features/analyzer/components/PublishDayChart.tsx` â€” recharts `BarChart` showing `publishDayDistribution` (Monâ€“Sun video count); glassmorphism container; responsive width
- [X] T030 [US2] Create `AnalysisDashboard` component in `src/features/analyzer/components/AnalysisDashboard.tsx` â€” compositor that assembles `ChannelHeader` + `MetricsCards` + `TopVideosTable` + `PublishDayChart` + placeholder for `InsightsList`; receives `ChannelAnalysisResult` as prop
- [X] T031 [US2] Create analysis detail page in `src/app/(protected)/dashboard/analyzer/[id]/page.tsx` â€” Server Component that fetches `ChannelAnalysis` by ID from DB (verifies ownership via session userId), deserializes `reportData` and `aiInsights` JSON, renders `AnalysisDashboard`

**Checkpoint**: Full visual dashboard renders from DB data. All metric cards, table, and chart visible. Detail page accessible by ID.

---

## Phase 5: User Story 3 â€” Insights IA y Patrones Virales (Priority: P3)

**Goal**: After channel data is fetched, GPT-4o-mini generates 7 channel-specific insights with observations and recommendations.

**Independent Test**: Run analysis on `https://youtube.com/@elrubius` â†’ verify insights section shows â‰¥5 items, each with non-empty `observation` and `recommendation` text specific to that channel.

### Implementation for User Story 3

- [X] T032 [US3] Implement `generateChannelInsights()` in `src/services/ai/channelInsights.ts` â€” calls OpenAI `gpt-4o-mini` with `CHANNEL_ANALYSIS_PROMPT` + serialized `ChannelReport` JSON; parses response as `AIInsight[]`; includes error handling for JSON parse failures
- [X] T033 [US3] Update `analyzeChannel` Server Action in `src/features/analyzer/actions/analyzeChannel.ts` â€” add `generateChannelInsights()` call after metrics calculation, before DB save; persist `aiInsights` JSON to `channel_analyses.aiInsights` field
- [X] T034 [US3] Create `InsightsList` component in `src/features/analyzer/components/InsightsList.tsx` â€” renders `AIInsight[]` as a list of cards; each card shows: category badge, observation text, recommendation text (distinct styling), confidence indicator; glassmorphism style
- [X] T035 [US3] Update `AnalysisDashboard` component in `src/features/analyzer/components/AnalysisDashboard.tsx` â€” wire `InsightsList` into the dashboard layout (replace placeholder), passing `aiInsights` prop
- [X] T036 [US3] Update progress states in `AnalyzerForm` â€” add "Generando insights de IA..." state between fetching and done to reflect the new AI step

**Checkpoint**: Analysis now generates 7 AI insights. Dashboard shows InsightsList section. Progress indicator updated.

---

## Phase 6: User Story 4 â€” Historial de AnÃ¡lisis (Priority: P4)

**Goal**: Users can browse their past analyses from a paginated history list and navigate to any saved report.

**Independent Test**: Create 2 analyses â†’ navigate to `/dashboard/analyzer` â†’ verify both appear in the history list with channel name, date, and working "Ver" link.

### Implementation for User Story 4

- [X] T037 [US4] Implement `useAnalysisHistory` hook in `src/features/analyzer/hooks/useAnalysisHistory.ts` â€” TanStack Query hook calling `GET /api/analyzer/channel/history`; supports `page` param; returns `{ analyses, total, page, totalPages, isLoading, error }`
- [X] T038 [US4] Create `GET /api/analyzer/channel/history` route in `src/app/api/analyzer/channel/history/route.ts` â€” auth required; queries `channel_analyses` by `userId` ordered by `createdAt` desc; supports `page` + `limit` query params; returns paginated list (id, channelName, channelImage, channelHandle, subscriberCount, totalVideos, createdAt)
- [X] T039 [US4] Create `GET /api/analyzer/channel/[id]` route in `src/app/api/analyzer/channel/[id]/route.ts` â€” auth required; fetches single analysis by ID; verifies `userId` matches session; returns full analysis data or 404
- [X] T040 [US4] Create `AnalysisHistoryList` component in `src/features/analyzer/components/AnalysisHistoryList.tsx` â€” renders list of past analyses from `useAnalysisHistory`; each item shows: channel thumbnail, channel name, @handle, subscriber count, analysis date, "Ver reporte" button linking to `/dashboard/analyzer/[id]`; shows pagination controls; shows empty state when no history
- [X] T041 [US4] Update analyzer page `src/app/(protected)/dashboard/analyzer/page.tsx` â€” add `AnalysisHistoryList` below the form (visible when no active analysis or after analysis completes)

**Checkpoint**: History list visible on analyzer page. Users can browse and re-open past analyses.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Error handling, edge cases, UX polish, and quota endpoint.

- [X] T042 [P] Create `GET /api/analyzer/channel/quota` route in `src/app/api/analyzer/channel/quota/route.ts` â€” returns user's current plan, limit, used count, remaining, resetAt; used by `AnalyzerForm` to show remaining analyses counter
- [X] T043 [P] Add video URL detection UX to `AnalyzerForm` in `src/features/analyzer/components/AnalyzerForm.tsx` â€” on URL input blur/change, if URL matches `/watch?v=` pattern, show inline alert: "Parece que pegaste un video. Â¿Quieres analizar el canal de este creador?" with confirm button
- [X] T044 Handle edge case: channel with < 10 videos in `src/services/youtube/channelService.ts` â€” ensure `fetchTopVideos` returns available videos without error when count < 10
- [X] T045 Handle edge case: channel with 0 subscribers in `src/features/analyzer/components/ChannelHeader.tsx` â€” show "Sin datos de subscribers" gracefully
- [X] T046 [P] Add loading skeleton states to `AnalysisDashboard` in `src/features/analyzer/components/AnalysisDashboard.tsx` â€” skeleton placeholders for each section while data loads
- [X] T047 Verify existing dashboard navigation shows "Analizador de Canales" link (from T025) and test full navigation flow end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies â€” start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 â€” BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 completion
- **Phase 4 (US2)**: Depends on Phase 2; can run after Phase 3 (US2 builds visual layer on top of US1's data)
- **Phase 5 (US3)**: Depends on Phase 3 (US1 analysis flow must exist to add AI step)
- **Phase 6 (US4)**: Depends on Phase 2; can run in parallel with Phase 3
- **Phase 7 (Polish)**: Depends on all prior phases complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 â€” no story dependencies
- **US2 (P2)**: Can start after Phase 2 â€” depends on US1 data structures (types) but not US1 completion
- **US3 (P3)**: Depends on US1 completion â€” adds to the analysis action
- **US4 (P4)**: Can start after Phase 2 â€” independent of US1/US2/US3

### Within Each User Story

- Services before actions
- Actions before hooks
- Hooks before components
- Components before pages

### Parallel Opportunities

- T001 and T002 (install deps) â€” parallel
- T004 and T005 (create dirs) â€” parallel
- T006â€“T013 (foundational) â€” T006+T007 together, then T008, then T009â€“T013 in parallel
- T027 and T028 (MetricsCards + TopVideosTable) â€” parallel
- T042 and T043 (quota route + video URL UX) â€” parallel

---

## Parallel Example: Phase 2 (Foundational)

```bash
# Step 1: Schema changes (sequential - same file)
T006: Add ChannelAnalysis model to prisma/schema.prisma
T007: Add relation to User model in prisma/schema.prisma
T008: Run prisma migrate dev

# Step 2: Type definitions and service setup (all parallel - different files)
T009: src/features/analyzer/types/index.ts
T010: src/services/youtube/client.ts
T011: src/services/youtube/types.ts
T012: src/lib/prompts/channel-analyzer.ts
T013: src/features/analyzer/index.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL â€” blocks all stories)
3. Complete Phase 3: User Story 1 (T014â€“T025)
4. **STOP and VALIDATE**: Paste a YouTube URL and verify full report renders
5. Demo: User can analyze a channel and see name, subscribers, top 10 videos

### Incremental Delivery

1. Setup + Foundational â†’ Foundation ready
2. US1 â†’ Basic analysis works (MVP!)
3. US2 â†’ Visual dashboard with charts
4. US3 â†’ AI insights appear in dashboard
5. US4 â†’ History list accessible
6. Polish â†’ Edge cases and UX refinements

---

## Notes

- [P] tasks = different files, no dependencies â€” safe to implement in parallel
- [Story] label maps task to specific user story for traceability
- YouTube API key must be in `.env.local` before T010 can be tested
- Prisma migration (T008) requires `DATABASE_URL` configured â€” should already be set
- `analyzeChannel` Server Action (T021) intentionally omits AI until T033 adds it â€” US1 validates the data flow first
- All `pnpm add` installs must run inside `tubesaraviamtech-ai/` directory
- Redis cache (T018) reuses existing Upstash client â€” no new config needed if already set in `.env.local`
