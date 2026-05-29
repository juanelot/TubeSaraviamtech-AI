# Research: Analizador de Canales YouTube

**Date**: 2026-05-27
**Branch**: `002-channel-analyzer`

## Decision 1: YouTube Data API v3 — Estrategia de fetching

**Decision**: Usar YouTube Data API v3 con server-side fetching en Next.js Server Actions. La API key se almacena solo en el servidor.

**Rationale**: La YouTube Data API v3 es la única API oficial de Google para obtener datos de canales, videos y estadísticas. El fetching server-side protege la API key y evita el consumo de quota desde el cliente.

**Quota strategy**: La API de YouTube tiene un límite de 10,000 unidades/día en el tier gratuito. Los endpoints relevantes consumen:
- `channels.list` (snippet + statistics): 1 unidad
- `playlistItems.list` (para obtener video IDs del canal): 1 unidad × N páginas
- `videos.list` (snippet + statistics + contentDetails para top videos): 1 unidad por llamada de hasta 50 videos

**Optimization**: Cachear respuestas en Redis con TTL de 6 horas por channel_id para minimizar quota. Si el canal fue analizado en las últimas 6 horas, servir desde cache.

**Alternatives considered**:
- Scraping HTML: Descartado — viola ToS de YouTube y frágil.
- yt-dlp / innertube: Descartado — no-oficial, riesgo legal.
- RapidAPI YouTube wrappers: Descartado — costo adicional y dependencia de terceros innecesaria.

---

## Decision 2: Generación de Insights IA

**Decision**: Usar OpenAI GPT-4o-mini para generación de insights (balance costo/calidad). El prompt vive en `src/lib/prompts/channel-analyzer.ts`. Streaming habilitado para respuesta progresiva.

**Rationale**: GPT-4o-mini tiene suficiente capacidad de razonamiento para análisis de patrones de contenido y es ~10x más barato que GPT-4o. La generación de insights es análisis de texto estructurado, no requiere el modelo más potente.

**Prompt structure**: El prompt recibe JSON con los top 10 videos (título, views, likes, duración, fecha), métricas calculadas, y pide al modelo devolver exactamente 7 insights en formato JSON estructurado con `{ observation, recommendation, confidence }`.

**Alternatives considered**:
- Claude API: Disponible en el stack pero reservar para análisis más profundos (Viral Remix).
- Gemini API: Disponible pero la integración de OpenAI ya existe en el proyecto.
- GPT-4o: Más preciso pero 10x más caro — no justificado para análisis de canal.

---

## Decision 3: Caching con Redis (Upstash)

**Decision**: Redis via Upstash REST API (ya configurado en `.env.local`). TTL de 6 horas para análisis de canal. Key format: `channel:analysis:{channelId}:{userId}`.

**Rationale**: El mismo canal puede ser analizado por múltiples usuarios. Cachear los datos raw de YouTube (antes de generar insights) reduce quota consumption y latencia. Los insights de IA se regeneran por usuario (son personalizados con el contexto del canal).

**Cache layers**:
1. YouTube API raw data: TTL 6h, key `yt:channel:{channelId}`
2. Análisis completo (datos + insights): No se cachea en Redis — se persiste en DB por usuario.

---

## Decision 4: Rate Limiting por Plan

**Decision**: Usar el sistema de rate limiting existente en `src/features/auth/lib/rate-limit.ts` (Upstash Redis). Crear un nuevo limiter para `channel-analysis` con ventana de 24 horas.

**Implementation**: El conteo de análisis diarios se hace vía Redis con sliding window. Key: `ratelimit:channel-analysis:{userId}`. FREE: 3/day, PRO: sin límite.

**Rationale**: Reutilizar la infraestructura de rate limiting ya existente evita duplicar lógica y mantiene consistencia con el módulo de auth.

---

## Decision 5: Persistencia y Modelo de Datos

**Decision**: Agregar modelo `ChannelAnalysis` al schema de Prisma existente. Los `topVideos` se almacenan como JSON en el campo `reportData` (no tabla separada) para simplicidad.

**Rationale**: Los top videos son datos de solo lectura ligados a un análisis específico. No necesitan ser consultados independientemente. Almacenarlos como JSON en `reportData` simplifica el schema y las queries.

**Schema additions**:
```prisma
model ChannelAnalysis {
  id            String   @id @default(cuid())
  userId        String
  channelUrl    String
  channelId     String   // YouTube channel ID
  channelName   String
  channelImage  String?
  subscriberCount Int
  totalVideos   Int
  reportData    String   // JSON: top videos, metrics, engagement
  aiInsights    String   // JSON: array of insight objects
  createdAt     DateTime @default(now())
  user          User     @relation(...)
}
```

---

## Decision 6: Parsing de URLs de Canales

**Decision**: Implementar un parser de URLs que soporte los 4 formatos de URL de YouTube: `/channel/ID`, `/@handle`, `/c/nombre`, `/user/nombre`. Usar la API de `channels.list` con el parámetro apropiado para resolver todos a un `channelId` canónico.

**Resolution strategy**:
- `/channel/UCxxxxxx` → usar `id` param directamente
- `/@handle` → usar `forHandle` param (API v3)
- `/c/nombre` o `/user/nombre` → usar `forUsername` param

**Edge case**: Si el usuario pega una URL de video (`/watch?v=xxx`), extraer el `channelId` del video usando `videos.list?part=snippet`.
