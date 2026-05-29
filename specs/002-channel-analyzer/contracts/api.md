# API Contracts: Analizador de Canales YouTube

**Date**: 2026-05-27
**Branch**: `002-channel-analyzer`

## POST /api/analyzer/channel

Inicia el análisis de un canal de YouTube. Requiere sesión autenticada.

### Request

```typescript
// Body (validated with Zod)
{
  url: string; // YouTube channel URL (any supported format)
}
```

### Response — Success (200)

```typescript
{
  success: true;
  data: {
    id: string;               // ChannelAnalysis.id
    channelName: string;
    channelImage: string | null;
    channelHandle: string | null;
    subscriberCount: number;
    totalVideos: number;
    viewCount: number;
    reportData: ChannelReport;
    aiInsights: AIInsight[];
    createdAt: string;        // ISO 8601
  }
}
```

### Response — Rate Limited (429)

```typescript
{
  success: false;
  error: "RATE_LIMITED";
  message: string;            // Human-readable message in Spanish
  limit: number;              // 3 for FREE
  remaining: number;          // 0
  resetAt: string;            // ISO 8601 — when the limit resets (midnight UTC)
}
```

### Response — Validation Error (400)

```typescript
{
  success: false;
  error: "INVALID_URL";
  message: string;
}
```

### Response — Channel Not Found (404)

```typescript
{
  success: false;
  error: "CHANNEL_NOT_FOUND" | "PRIVATE_CHANNEL";
  message: string;
}
```

### Response — Server Error (500)

```typescript
{
  success: false;
  error: "API_QUOTA_EXCEEDED" | "AI_ERROR" | "INTERNAL_ERROR";
  message: string;
}
```

---

## GET /api/analyzer/channel/history

Obtiene el historial de análisis del usuario autenticado.

### Request

Query params:
```
page?: number (default: 1)
limit?: number (default: 10, max: 50)
```

### Response — Success (200)

```typescript
{
  success: true;
  data: {
    analyses: Array<{
      id: string;
      channelName: string;
      channelImage: string | null;
      channelHandle: string | null;
      subscriberCount: number;
      totalVideos: number;
      createdAt: string;
    }>;
    total: number;
    page: number;
    totalPages: number;
  }
}
```

---

## GET /api/analyzer/channel/[id]

Obtiene un análisis completo por su ID. Solo accesible por el dueño.

### Response — Success (200)

Same shape as POST response `data` object.

### Response — Not Found / Forbidden (404)

```typescript
{
  success: false;
  error: "NOT_FOUND";
  message: string;
}
```

---

## GET /api/analyzer/channel/quota

Obtiene el estado de cuota del usuario para análisis de canales.

### Response — Success (200)

```typescript
{
  success: true;
  data: {
    plan: "FREE" | "PRO" | "ENTERPRISE";
    limit: number | null;        // null = unlimited
    used: number;
    remaining: number | null;   // null = unlimited
    resetAt: string | null;     // ISO 8601, null = unlimited
  }
}
```

---

## Server Action: analyzeChannel

Alternativa a la API route — Server Action para uso desde componentes React.

```typescript
// src/features/analyzer/actions/analyzeChannel.ts
async function analyzeChannel(
  prevState: AnalyzeState,
  formData: FormData
): Promise<AnalyzeState>

type AnalyzeState = {
  status: "idle" | "loading" | "success" | "error" | "rate_limited";
  data?: ChannelAnalysisResult;
  error?: string;
  rateLimitInfo?: { remaining: number; resetAt: string };
}
```
