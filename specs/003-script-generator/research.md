# Research: Generador de Guiones con IA

## Decision 1: Fuente de datos para "Generar desde URL de video"

**Decision**: Usar YouTube Data API v3 (`videos.list`) para obtener título, descripción y tags del video. No se implementa transcripción real (speech-to-text) en el MVP.

**Rationale**: La transcripción requeriría un servicio externo (AssemblyAI, Deepgram) con costo y latencia adicional. El título + descripción + tags del video son suficientes para que GPT-4o-mini genere un guión temáticamente relevante. La transcripción puede añadirse en v2.

**Alternatives considered**:
- YouTube Transcript API (scraping no oficial) — frágil, puede fallar, viola ToS
- AssemblyAI / Deepgram — costo adicional, latencia extra, complejidad innecesaria para MVP

---

## Decision 2: Estrategia de streaming del guión

**Decision**: Usar Next.js Server Action con `ReadableStream` (streaming de texto via `useFormState` + Server-Sent Events pattern). El mismo patrón ya usado en `generateChannelInsights` pero con streaming habilitado (`stream: true` en OpenAI SDK).

**Rationale**: El proyecto ya tiene la infraestructura de Server Actions. Para streaming desde Server Actions en Next.js App Router se usa `createStreamableValue` de `ai` SDK (Vercel AI SDK) o directamente `ReadableStream`. Dado que el proyecto ya usa OpenAI directamente (sin Vercel AI SDK), se implementará con streaming nativo de OpenAI + `TransformStream` en una API Route dedicada.

**Alternatives considered**:
- Vercel AI SDK (`useCompletion`) — añade una dependencia nueva; válido pero innecesario dado que el stack OpenAI directo ya funciona
- WebSockets — excesivo para este caso de uso unidireccional
- Polling — peor UX, no streaming real

---

## Decision 3: Persistencia de guiones (sin autenticación)

**Decision**: Modelo `Script` en Prisma sin `userId` obligatorio (igual que `ChannelAnalysis` post-migración). Todos los guiones se guardan en DB. Sin sesión de usuario, los guiones son accesibles por ID.

**Rationale**: El proyecto eliminó la autenticación para ser open source. Consistencia con el módulo de análisis de canales.

**Alternatives considered**:
- localStorage — no persistente entre dispositivos, difícil de compartir
- sessionStorage — se pierde al cerrar pestaña

---

## Decision 4: Estructura del guión generado

**Decision**: El guión se genera como texto markdown estructurado con secciones claramente delimitadas:
```
## 🎣 GANCHO (0-15 segundos)
[texto del gancho]

## 📖 DESARROLLO
### Bloque 1: [título]
[contenido]
### Bloque 2: [título]
[contenido]
...

## 🎯 CALL TO ACTION
[texto del CTA]
```

Se almacena como texto completo en DB (campo `content: String`). No se almacena como JSON estructurado para simplificar la implementación y el rendering (usar `react-markdown`).

**Alternatives considered**:
- JSON estructurado con secciones — más flexible pero complica el streaming y el renderizado
- HTML directo — difícil de copiar como texto plano

---

## Decision 5: URL del flujo (página del generador)

**Decision**: `/dashboard/scripts` como página principal, consistente con el patrón `/dashboard/analyzer`.

**Rationale**: Mantiene consistencia con la estructura del proyecto. El dashboard ya tiene links a futuras features.

---

## Decision 6: Duración del guión

**Decision**: Tres opciones de duración que se traducen en conteo de palabras aproximado para el prompt:
- Corto (~1 min) → ~150 palabras
- Medio (~5 min) → ~700 palabras  
- Largo (~10 min) → ~1,400 palabras

**Rationale**: Los creadores de YouTube piensan en términos de duración de video, no en palabras. La conversión a palabras se hace en el prompt internamente.
