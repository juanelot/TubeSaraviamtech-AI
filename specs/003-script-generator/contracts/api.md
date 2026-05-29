# API Contracts: Generador de Guiones

## POST /api/scripts/generate (streaming)

Genera un guión con IA y hace streaming de la respuesta. Persiste el guión completo al finalizar.

### Request

```http
POST /api/scripts/generate
Content-Type: application/json
```

```json
{
  "topic": "Cómo crecer en YouTube en 2025",
  "duration": "MEDIUM",
  "sourceUrl": "https://www.youtube.com/watch?v=abc123"  // opcional
}
```

### Validation (Zod)

```typescript
z.object({
  topic: z.string().min(3).max(200),
  duration: z.enum(["SHORT", "MEDIUM", "LONG"]).default("MEDIUM"),
  sourceUrl: z.string().url().optional().nullable(),
})
```

### Response (streaming)

`Content-Type: text/event-stream`

El servidor emite eventos SSE:

```
data: {"type":"chunk","text":"## 🎣 GANCHO\n"}
data: {"type":"chunk","text":"¿Sabías que el 90% de..."}
...
data: {"type":"done","scriptId":"clx123...","wordCount":712}
```

### Error Response

```json
{ "error": "El tema es obligatorio." }          // 400
{ "error": "URL de YouTube inválida." }          // 400
{ "error": "Error al generar el guión." }        // 500
```

---

## GET /api/scripts/history

Retorna el historial de guiones generados, ordenado por fecha descendente.

### Request

```http
GET /api/scripts/history?limit=20&offset=0
```

### Response

```json
{
  "scripts": [
    {
      "id": "clx123...",
      "topic": "Cómo crecer en YouTube en 2025",
      "duration": "MEDIUM",
      "wordCount": 712,
      "sourceVideoTitle": "YouTube Growth Secrets 2025",
      "sourceVideoThumb": "https://img.youtube.com/vi/abc123/mqdefault.jpg",
      "createdAt": "2026-05-29T14:00:00.000Z"
    }
  ],
  "total": 42
}
```

---

## GET /api/scripts/[id]

Retorna un guión completo por ID.

### Response

```json
{
  "id": "clx123...",
  "topic": "Cómo crecer en YouTube en 2025",
  "sourceUrl": "https://www.youtube.com/watch?v=abc123",
  "sourceVideoTitle": "YouTube Growth Secrets 2025",
  "sourceVideoThumb": "https://img.youtube.com/vi/abc123/mqdefault.jpg",
  "duration": "MEDIUM",
  "content": "## 🎣 GANCHO\n...",
  "wordCount": 712,
  "createdAt": "2026-05-29T14:00:00.000Z"
}
```

### Error

```json
{ "error": "Guión no encontrado." }   // 404
```

---

## DELETE /api/scripts/[id]

Elimina un guión por ID.

### Response

```json
{ "success": true }   // 200
{ "error": "Guión no encontrado." }   // 404
```

---

## Server Action: resolveVideoUrl

Extrae título, thumbnail y tema desde una URL de YouTube antes de generar el guión.

```typescript
// src/features/scripts/actions/resolveVideoUrl.ts
async function resolveVideoUrl(url: string): Promise<{
  topic: string;
  videoTitle: string;
  videoThumb: string;
} | null>
```
