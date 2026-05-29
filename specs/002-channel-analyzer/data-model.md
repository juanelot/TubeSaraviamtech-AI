# Data Model: Analizador de Canales YouTube

**Date**: 2026-05-27
**Branch**: `002-channel-analyzer`

## Entities

### ChannelAnalysis

Represents a completed channel analysis for a user.

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | String | PK, cuid() | Unique identifier |
| userId | String | FK → User.id, CASCADE | Owner of this analysis |
| channelUrl | String | required | Original URL entered by user |
| channelId | String | required | YouTube canonical channel ID (UCxxxxxxx) |
| channelName | String | required | Channel display name |
| channelImage | String? | optional | Channel profile picture URL |
| channelHandle | String? | optional | @handle if available |
| subscriberCount | Int | required, ≥ 0 | Subscriber count at time of analysis |
| totalVideos | Int | required, ≥ 0 | Total public videos at time of analysis |
| viewCount | Int | required, ≥ 0 | Total channel views at time of analysis |
| reportData | String | required, JSON | Serialized ChannelReport object (see below) |
| aiInsights | String | required, JSON | Serialized array of AIInsight objects (see below) |
| createdAt | DateTime | auto | Analysis timestamp |

**Indexes**: `userId` (for history queries), `channelId + userId` (for duplicate detection)

**Relationships**: Many-to-one with User (a user can have many analyses)

---

### ChannelReport (JSON schema stored in `reportData`)

```typescript
interface ChannelReport {
  metrics: {
    averageViews: number;
    averageEngagementRate: number;       // (likes + comments) / views
    publishFrequencyPerWeek: number;
    averageDurationSeconds: number;
    bestPublishDay: string;              // "Monday" | "Tuesday" | ...
    viralThreshold: number;             // views count that marks a video as "viral" for this channel
  };
  topVideos: TopVideo[];                 // up to 10 videos, sorted by views desc
  publishDayDistribution: {             // count of videos published per weekday (last 50 videos)
    [day: string]: number;             // e.g. { "Monday": 8, "Tuesday": 3, ... }
  };
  dominantKeywords: string[];           // extracted from titles/descriptions
  dominantNiches: string[];             // inferred categories
  averageTitleLength: number;
  titlesWithNumbers: number;            // count of top 10 titles containing numbers
  titlesWithQuestions: number;          // count of top 10 titles containing "?"
}

interface TopVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  durationSeconds: number;
  publishedAt: string;                  // ISO 8601
  engagementRate: number;
}
```

---

### AIInsight (JSON schema stored in `aiInsights`)

```typescript
interface AIInsight {
  id: string;                           // slug, e.g. "title-numbers-ctr"
  category: "titles" | "duration" | "schedule" | "engagement" | "content" | "growth";
  observation: string;                  // e.g. "El 70% de los top videos tienen números en el título"
  recommendation: string;              // e.g. "Incluye números específicos en tus títulos para mejorar el CTR"
  confidence: "high" | "medium" | "low";
  dataPoints: string[];                // evidence backing this insight
}
```

---

## Prisma Schema Changes

Add to `tubesaraviamtech-ai/prisma/schema.prisma`:

```prisma
model ChannelAnalysis {
  id              String   @id @default(cuid())
  userId          String
  channelUrl      String
  channelId       String
  channelName     String
  channelImage    String?
  channelHandle   String?
  subscriberCount Int
  totalVideos     Int
  viewCount       Int      @default(0)
  reportData      String   // JSON: ChannelReport
  aiInsights      String   // JSON: AIInsight[]
  createdAt       DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([channelId, userId])
  @@map("channel_analyses")
}
```

Add relation to User model:
```prisma
channelAnalyses ChannelAnalysis[]
```

---

## State Transitions

```
URL Input
    ↓
[VALIDATING] — URL parsing & format check
    ↓
[FETCHING] — YouTube API calls (channel + videos)
    ↓
[ANALYZING] — AI insights generation (streaming)
    ↓
[SAVING] — Persist to DB
    ↓
[COMPLETE] — Show dashboard
    ↓
[ERROR] — On any failure (with specific error type)
```

Error types: `INVALID_URL`, `CHANNEL_NOT_FOUND`, `PRIVATE_CHANNEL`, `API_QUOTA_EXCEEDED`, `RATE_LIMITED`, `AI_ERROR`, `SAVE_ERROR`
