# Tasks: Generador de Guiones con IA

**Input**: Design documents from `specs/003-script-generator/`

**Prerequisites**: plan.md âœ… | spec.md âœ… | research.md âœ… | data-model.md âœ… | contracts/api.md âœ…

**Tests**: No test tasks â€” not requested in the feature specification.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies and create the feature module skeleton.

- [X] T001 Install react-markdown with `pnpm add react-markdown` (run inside `tubesaraviamtech-ai/`)
- [X] T002 Add `Script` model to `tubesaraviamtech-ai/prisma/schema.prisma` (see data-model.md for exact schema)
- [X] T003 Run `pnpm prisma migrate dev --name add_scripts_table` inside `tubesaraviamtech-ai/`
- [X] T004 Run `pnpm prisma generate` inside `tubesaraviamtech-ai/`
- [X] T005 [P] Create feature module directory `tubesaraviamtech-ai/src/features/scripts/` with `index.ts` exporting public API
- [X] T006 [P] Create TypeScript types in `tubesaraviamtech-ai/src/features/scripts/types/index.ts` (`ScriptDuration`, `GeneratedScript`, `GenerateScriptState`)

**Checkpoint**: Migration applied, types defined, feature module skeleton ready.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core AI service + streaming API route that ALL user stories depend on.

**âš ï¸ CRITICAL**: No user story UI work can begin until this phase is complete.

- [X] T007 Create prompt template in `tubesaraviamtech-ai/src/lib/prompts/script-generator.ts` â€” exports `buildScriptPrompt(topic, duration, videoContext?)` that returns the system + user messages with word-count targets (SHORT=150, MEDIUM=700, LONG=1400) and markdown section structure
- [X] T008 Implement `tubesaraviamtech-ai/src/services/ai/scriptGenerator.ts` â€” exports `generateScript(topic, duration, videoContext?)` that calls OpenAI `gpt-4o-mini` with `stream: true` and returns the async iterable stream
- [X] T009 Implement `tubesaraviamtech-ai/src/app/api/scripts/generate/route.ts` â€” `POST` handler that: validates body with Zod (`{topic, duration, sourceUrl?}`), calls `generateScript`, streams chunks as SSE `data: {"type":"chunk","text":"..."}` events, saves completed script to DB via Prisma, emits final `data: {"type":"done","scriptId":"...","wordCount":N}` event

**Checkpoint**: `POST /api/scripts/generate` returns a working SSE stream. Can be tested with curl or Postman.

---

## Phase 3: User Story 1 â€” Generar GuiÃ³n desde Tema (Priority: P1) ðŸŽ¯ MVP

**Goal**: User writes a topic, picks duration, clicks "Generar", sees the script stream in real-time, and can copy it.

**Independent Test**: Navigate to `/dashboard/scripts`, type any topic, click "Generar guiÃ³n", verify streaming output with hook + development blocks + CTA appears. Click "Copiar" and verify clipboard content.

### Implementation

- [X] T010 [US1] Implement `tubesaraviamtech-ai/src/features/scripts/components/ScriptGeneratorForm.tsx` â€” controlled form with: text input for topic (min 3, max 200 chars), radio/select for duration (SHORT/MEDIUM/LONG, default MEDIUM), submit button "Generar guiÃ³n", inline validation error for empty topic
- [X] T011 [US1] Implement `tubesaraviamtech-ai/src/features/scripts/components/ScriptOutput.tsx` â€” receives `streamingText: string` and `status: GenerateScriptState["status"]`, renders markdown via `react-markdown`, shows loading skeleton while `status === "streaming"`, shows "Copiar" button (clipboard API) when `status === "success"`
- [X] T012 [US1] Create `/dashboard/scripts` page at `tubesaraviamtech-ai/src/app/(protected)/dashboard/scripts/page.tsx` â€” client component that: holds `GenerateScriptState`, calls `POST /api/scripts/generate` via `fetch` + reads SSE stream with `ReadableStream` / `TextDecoder`, accumulates chunks into `streamingText`, renders `<ScriptGeneratorForm>` + `<ScriptOutput>`
- [X] T013 [US1] Add "Generador de Guiones" link to the dashboard sidebar/nav in `tubesaraviamtech-ai/src/app/(protected)/dashboard/` layout or nav component (find the existing nav and add the entry pointing to `/dashboard/scripts`)

**Checkpoint**: Full US1 flow works end-to-end. Topic â†’ Generate â†’ Stream â†’ Copy.

---

## Phase 4: User Story 2 â€” Generar GuiÃ³n desde URL de Video (Priority: P2)

**Goal**: User pastes a YouTube URL; system resolves video title/thumb and generates a script about that topic.

**Independent Test**: Paste a valid YouTube URL in `/dashboard/scripts`, verify title + thumbnail appear as confirmation, click "Generar", verify generated script references the video topic. Test invalid URL and verify error message.

### Implementation

- [X] T014 [US2] Implement `tubesaraviamtech-ai/src/features/scripts/actions/resolveVideoUrl.ts` â€” Server Action that: validates URL is `youtube.com` or `youtu.be`, calls YouTube Data API v3 `videos.list` to get snippet (title, description, tags), returns `{topic, videoTitle, videoThumb}` or `null` on error
- [X] T015 [US2] Update `ScriptGeneratorForm` in `tubesaraviamtech-ai/src/features/scripts/components/ScriptGeneratorForm.tsx` â€” add optional URL input field; on blur/paste call `resolveVideoUrl()` Server Action, show thumbnail + title preview if resolved, auto-populate topic field with video title (editable), show error if URL is invalid
- [X] T016 [US2] Update `/dashboard/scripts` page at `tubesaraviamtech-ai/src/app/(protected)/dashboard/scripts/page.tsx` â€” pass `sourceUrl`, `sourceVideoTitle`, `sourceVideoThumb` in the `POST /api/scripts/generate` body when a URL was resolved; these values are saved to DB by the existing route handler (T009 already handles them)

**Checkpoint**: Full US2 flow: paste URL â†’ see video preview â†’ generate â†’ script reflects video topic.

---

## Phase 5: User Story 3 â€” Historial de Guiones (Priority: P3)

**Goal**: User sees a paginated list of previously generated scripts, can open them, copy, or delete.

**Independent Test**: Generate 2+ scripts, navigate to history section, verify both appear with topic + date. Click one to open full view. Click Delete and verify it's removed.

### Implementation

- [X] T017 [US3] Implement `tubesaraviamtech-ai/src/app/api/scripts/history/route.ts` â€” `GET` handler that reads `limit` + `offset` query params (default limit=20, offset=0), queries `scripts` table ordered by `createdAt DESC`, returns `{scripts: [...], total: N}` (omit `content` field for list view)
- [X] T018 [US3] Implement `tubesaraviamtech-ai/src/app/api/scripts/[id]/route.ts` â€” `GET` handler returns full `Script` record by id (404 if not found); `DELETE` handler deletes record (404 if not found, returns `{success: true}`)
- [X] T019 [US3] Implement `tubesaraviamtech-ai/src/features/scripts/actions/deleteScript.ts` â€” Server Action wrapping the `DELETE /api/scripts/[id]` call (or direct Prisma delete), used by history components
- [X] T020 [US3] Implement `tubesaraviamtech-ai/src/features/scripts/hooks/useScriptHistory.ts` â€” TanStack Query hook that fetches `GET /api/scripts/history?limit=20&offset=N`, supports pagination via `offset`, exposes `scripts`, `total`, `fetchNextPage`, `isLoading`
- [X] T021 [US3] [P] Implement `tubesaraviamtech-ai/src/features/scripts/components/ScriptCard.tsx` â€” displays topic, duration badge, wordCount, createdAt (formatted), optional video thumbnail; "Ver" button navigates to `/dashboard/scripts/[id]`; "Eliminar" button calls `deleteScript` action with confirmation
- [X] T022 [US3] Implement `tubesaraviamtech-ai/src/features/scripts/components/ScriptHistoryList.tsx` â€” uses `useScriptHistory` hook, renders list of `<ScriptCard>`, "Cargar mÃ¡s" button, empty state when no scripts
- [X] T023 [US3] Add `<ScriptHistoryList>` to `/dashboard/scripts` page in `tubesaraviamtech-ai/src/app/(protected)/dashboard/scripts/page.tsx` â€” render below `<ScriptOutput>`, title "Guiones anteriores"
- [X] T024 [US3] Create saved script detail page at `tubesaraviamtech-ai/src/app/(protected)/dashboard/scripts/[id]/page.tsx` â€” fetches `GET /api/scripts/[id]`, renders full script with `react-markdown`, shows source video thumbnail if present, "Copiar" button, "Eliminar" button with redirect to `/dashboard/scripts`

**Checkpoint**: Full US3 flow: history list visible, click card to open full script, delete removes it.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Error states, loading feedback, export to `features/scripts/index.ts`, and quickstart validation.

- [X] T025 [P] Update `tubesaraviamtech-ai/src/features/scripts/index.ts` â€” export all public components (`ScriptGeneratorForm`, `ScriptOutput`, `ScriptHistoryList`, `ScriptCard`), hooks (`useScriptHistory`), actions (`resolveVideoUrl`, `deleteScript`), and types
- [X] T026 Add error boundary / fallback UI to the generate page `tubesaraviamtech-ai/src/app/(protected)/dashboard/scripts/page.tsx` â€” show retry button when `status === "error"` with the error message from the SSE `{"type":"error"}` event
- [X] T027 Verify the three quickstart flows from `specs/003-script-generator/quickstart.md` work end-to-end (manual check): Flujo 1 (tema libre), Flujo 2 (URL de video), Flujo 3 (historial)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies â€” start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion (types must exist for T008/T009)
- **US1 (Phase 3)**: Depends on Phase 2 â€” needs the streaming API route
- **US2 (Phase 4)**: Depends on Phase 3 â€” extends the form built in US1
- **US3 (Phase 5)**: Depends on Phase 2 â€” needs the DB (scripts table) to exist; can start in parallel with US1 after Phase 2
- **Polish (Phase 6)**: Depends on all US phases

### Within Each Phase

- T001â€“T004 (migration) must run sequentially
- T005 and T006 can run in parallel (different files)
- T007 before T008 (service uses prompt builder)
- T008 before T009 (route uses service)
- T010 and T011 can run in parallel (different components)
- T012 depends on T010 and T011

### Parallel Opportunities

```bash
# Phase 1 â€” after T004:
T005 (feature index)  |  T006 (types)

# Phase 3 â€” implementation:
T010 (ScriptGeneratorForm)  |  T011 (ScriptOutput)
# then T012 (page, depends on both)

# Phase 5 â€” after T020:
T021 (ScriptCard)  |  T022 (ScriptHistoryList â€” uses hook from T020)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete **Phase 1**: Setup (T001â€“T006)
2. Complete **Phase 2**: Foundational â€” streaming API route (T007â€“T009)
3. Complete **Phase 3**: US1 â€” form + output + page (T010â€“T013)
4. **STOP and VALIDATE**: Test end-to-end topic â†’ stream â†’ copy
5. Ship MVP if ready

### Incremental Delivery

1. Phase 1 + 2 â†’ API works, testable via curl
2. + Phase 3 â†’ US1 live (generate from topic)
3. + Phase 4 â†’ US2 live (generate from YouTube URL)
4. + Phase 5 â†’ US3 live (history, open, delete)
5. + Phase 6 â†’ polish and cleanup

---

## Notes

- `[P]` tasks modify different files â€” safe to parallelise
- `[USN]` label maps each task to its user story for traceability
- Prisma migration (T003) must succeed before any DB-touching code is written
- The streaming SSE pattern: client uses `fetch` + `response.body` + `TextDecoder` to read the `data: {...}` lines incrementally
- No auth checks needed anywhere â€” project is open source (see research.md Decision 3)
- react-markdown renders the `content` field directly; no post-processing required
