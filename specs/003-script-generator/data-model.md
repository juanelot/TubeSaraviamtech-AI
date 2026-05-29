# Data Model: Generador de Guiones con IA

## Entities

### Script

Representa un guión generado por IA.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `String` (cuid) | Identificador único |
| `topic` | `String` | Tema o título del guión (fuente: texto libre o extraído de URL) |
| `sourceUrl` | `String?` | URL del video de YouTube usado como referencia (opcional) |
| `sourceVideoTitle` | `String?` | Título del video de referencia (si sourceUrl presente) |
| `sourceVideoThumb` | `String?` | Thumbnail del video de referencia |
| `duration` | `String` | Duración objetivo: `SHORT` \| `MEDIUM` \| `LONG` |
| `content` | `String` | Texto completo del guión en markdown |
| `wordCount` | `Int` | Conteo de palabras del guión generado |
| `createdAt` | `DateTime` | Fecha de creación |

**Prisma model:**
```prisma
model Script {
  id                String   @id @default(cuid())
  topic             String
  sourceUrl         String?
  sourceVideoTitle  String?
  sourceVideoThumb  String?
  duration          String   @default("MEDIUM") // SHORT | MEDIUM | LONG
  content           String
  wordCount         Int      @default(0)
  createdAt         DateTime @default(now())

  @@index([createdAt])
  @@map("scripts")
}
```

## Relationships

- `Script` no tiene relación con `User` (proyecto open source sin autenticación).
- `Script` es independiente de `ChannelAnalysis`.

## State Transitions

```
[formulario] → [generando] → [completo] → [guardado en DB]
                           ↘ [error] → [reintento]
```

## Validation Rules

- `topic`: requerido, mínimo 3 caracteres, máximo 200 caracteres
- `sourceUrl`: opcional; si se provee, debe ser URL válida de `youtube.com` o `youtu.be`
- `duration`: enum `SHORT | MEDIUM | LONG`, default `MEDIUM`
- `content`: generado por IA, no validado por el usuario

## TypeScript Types

```typescript
export type ScriptDuration = "SHORT" | "MEDIUM" | "LONG";

export interface GeneratedScript {
  id: string;
  topic: string;
  sourceUrl?: string | null;
  sourceVideoTitle?: string | null;
  sourceVideoThumb?: string | null;
  duration: ScriptDuration;
  content: string;
  wordCount: number;
  createdAt: string; // ISO string
}

export interface GenerateScriptState {
  status: "idle" | "loading" | "streaming" | "success" | "error";
  data?: GeneratedScript;
  error?: string;
}
```
