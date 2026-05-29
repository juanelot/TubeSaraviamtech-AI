import type { ScriptDuration } from "@/features/scripts/types";

const WORD_TARGETS: Record<ScriptDuration, number> = {
  SHORT: 180,
  MEDIUM: 850,
  LONG: 1800,
  EXTRA_LONG: 3500,
  MARATHON_5H: 6500,
  MARATHON_10H: 9000,
};

const DURATION_LABELS: Record<ScriptDuration, string> = {
  SHORT: "1 minuto (~180 palabras)",
  MEDIUM: "5 minutos (~850 palabras)",
  LONG: "10 minutos (~1800 palabras)",
  EXTRA_LONG: "30 minutos (~3500 palabras)",
  MARATHON_5H: "5 horas — estructura de producción completa",
  MARATHON_10H: "10 horas — estructura de producción extendida",
};

export interface VideoContext {
  videoTitle: string;
  videoDescription?: string;
  videoTags?: string[];
}

function buildStandardPrompt(
  topic: string,
  duration: ScriptDuration,
  wordTarget: number,
  durationLabel: string,
  videoContext?: VideoContext
): { system: string; user: string } {
  const contextSection = videoContext
    ? `\n\nReferencia de video:\n- Título: ${videoContext.videoTitle}${videoContext.videoDescription ? `\n- Descripción: ${videoContext.videoDescription.slice(0, 600)}` : ""}${videoContext.videoTags?.length ? `\n- Tags: ${videoContext.videoTags.slice(0, 10).join(", ")}` : ""}`
    : "";

  const blockCount =
    duration === "SHORT" ? 2 :
    duration === "MEDIUM" ? 4 :
    duration === "LONG" ? 6 :
    10;

  const system = `Eres un guionista profesional de YouTube con más de 10 años de experiencia trabajando con canales de más de 1 millón de suscriptores. Dominas la psicología del espectador, las técnicas de retención y el arte de la narración en video. Escribes guiones listos para leer frente a cámara: con ritmo, pausas naturales, ejemplos concretos y transiciones fluidas. Cada línea tiene un propósito.`;

  const user = `Escribe un guión profesional de YouTube sobre: "${topic}"${contextSection}

FORMATO DE ENTREGA: ${durationLabel}
PALABRAS OBJETIVO: ${wordTarget} palabras (respeta este límite — ni muy corto ni muy largo)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ESTRUCTURA OBLIGATORIA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## 🎣 GANCHO (primeros 15–30 segundos)
Captura la atención de inmediato. Usa UNA de estas técnicas:
- Pregunta que genera tensión inmediata ("¿Sabías que el 90% de los creadores comete este error?")
- Dato contraintuitivo o sorprendente
- Historia corta que abre un loop sin cerrar
- Promesa de transformación concreta

NO empieces con "Hola, bienvenidos a mi canal." Entra directo al contenido.

## 🔑 PROMESA DEL VIDEO (10–15 segundos)
Dile al espectador exactamente qué va a aprender/lograr al terminar de ver el video. Sé específico.

## 📖 DESARROLLO
Divide el contenido en ${blockCount} bloques. Para cada uno:

### Bloque N: [Título concreto y atractivo]
[Contenido del bloque]
> 💬 *[Nota de dirección: tono, pausa, énfasis, mirar a cámara, etc.]*

Reglas por bloque:
- Abre con una micro-promesa o pregunta retórica
- Incluye al menos un ejemplo concreto, caso real o analogía visual
- Cierra con una transición que lleve al siguiente bloque ("Pero eso no es todo...")
- Varía el ritmo: alterna explicación rápida con momentos de pausa reflexiva

## 🔄 RETENCIÓN (a mitad del video)
Un momento para reconectar al espectador. Puede ser:
- Recordatorio de lo que viene ("En unos minutos te voy a mostrar...")
- Pregunta al chat / comentarios
- Mini-recapitulación de los puntos clave hasta ahora

## 🎯 CIERRE + CALL TO ACTION
- Resume los 3 puntos más importantes (bullet points verbales)
- CTA específico: qué quieres que hagan ahora mismo y por qué
- Teaser del próximo video si aplica

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ESTILO Y CALIDAD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Tono: cercano, directo, como hablarle a un amigo inteligente
- Usa "tú" o "vos" consistentemente (elige uno)
- Frases cortas. Máximo 2 líneas por párrafo cuando sea posible.
- Añade indicadores de ritmo cuando ayuden: [PAUSA], [énfasis], [baja la voz]
- Evita palabras de relleno: "básicamente", "de alguna manera", "tipo"
- Primera persona del narrador en todo momento`;

  return { system, user };
}

function buildMarathonPrompt(
  topic: string,
  duration: "MARATHON_5H" | "MARATHON_10H",
  videoContext?: VideoContext
): { system: string; user: string } {
  const contextSection = videoContext
    ? `\n\nReferencia de video:\n- Título: ${videoContext.videoTitle}${videoContext.videoDescription ? `\n- Descripción: ${videoContext.videoDescription.slice(0, 600)}` : ""}${videoContext.videoTags?.length ? `\n- Tags: ${videoContext.videoTags.slice(0, 10).join(", ")}` : ""}`
    : "";

  const isEpic = duration === "MARATHON_10H";
  const moduleCount = isEpic ? 20 : 10;
  const totalHours = isEpic ? "10 horas" : "5 horas";
  const minPerModule = isEpic ? "30 minutos" : "30 minutos";

  const system = `Eres un productor ejecutivo y guionista jefe con experiencia en la creación de cursos, documentales y contenido de larga duración para YouTube. Has trabajado en más de 50 producciones de más de 1 hora de duración. Tu especialidad es diseñar estructuras narrativas que mantengan la atención durante horas, con arcos dramáticos claros, progresión pedagógica y puntos de retención estratégicos.`;

  const user = `Crea la ESTRUCTURA MAESTRA DE PRODUCCIÓN completa para un video/curso de YouTube de ${totalHours} sobre: "${topic}"${contextSection}

Este documento es la "biblia de producción" — el mapa completo que guiará toda la grabación.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ESTRUCTURA MAESTRA DE PRODUCCIÓN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## 🎬 CONCEPTO Y VISIÓN DEL PROYECTO
- **Premisa central**: [1-2 oraciones que capturan la esencia del video]
- **Promesa al espectador**: [Qué transformación/aprendizaje vivirá al terminar]
- **Tono y estilo**: [Cómo se debe grabar y presentar]
- **Audiencia objetivo**: [Quién es el espectador ideal, qué sabe, qué quiere]

## 🎣 INTRO MAESTRA (guión completo, ~3–5 minutos)
Escribe el guión verbatim de la introducción completa:
- Gancho de apertura poderoso (primeros 30 segundos)
- Presentación del creador y credibilidad
- Promesa completa del video/curso
- Roadmap visual de lo que se verá
- Razón para quedarse hasta el final

## 📋 ÍNDICE DE MÓDULOS
Lista todos los ${moduleCount} módulos con:
| # | Módulo | Duración | Objetivo de aprendizaje |
|---|--------|----------|------------------------|
[completa la tabla]

## 📚 DESARROLLO POR MÓDULO
Para cada uno de los ${moduleCount} módulos (~${minPerModule} c/u):

### MÓDULO N: [Título]
**Duración estimada**: XX minutos
**Objetivo**: [Qué aprende o logra el espectador en este módulo]
**Gancho de apertura**: [Cómo empieza este módulo para reconectar al espectador]

**Contenido clave** (puntos que SE DEBEN cubrir):
1. [Punto con ejemplo/demostración concreta]
2. [Punto con ejemplo/demostración concreta]
3. [Punto con ejercicio o aplicación práctica si aplica]

**Ejercicio/Momento de acción** (si aplica):
[Qué hace el espectador en este punto]

**Transición al siguiente módulo**:
[Frase de cierre + gancho que lleva al módulo siguiente]

---

## 🔄 PUNTOS DE RETENCIÓN ESTRATÉGICOS
Lista los momentos clave donde hay que reconectar al espectador (cada 20–30 min):
- **Minuto XX**: [Técnica de retención + texto sugerido]
[repite para cada punto]

## 🎯 CIERRE MAESTRO (guión completo, ~3–5 minutos)
Escribe el guión verbatim del cierre:
- Recapitulación de los aprendizajes más importantes
- Momento de celebración/reconocimiento al espectador
- Llamada a la acción principal
- Teaser de contenido relacionado o próximo video
- Despedida memorable

## 📝 NOTAS DE PRODUCCIÓN
- **Recursos visuales recomendados**: [B-roll, gráficos, demos, etc.]
- **Momentos para cortes/edición**: [Dónde insertar B-roll o gráficos]
- **Capítulos de YouTube sugeridos**: Lista con timestamps aproximados
- **Thumbnail concept**: [Descripción de la imagen ideal para el thumbnail]
- **Título y descripción SEO**: [Título + primeras 3 líneas de descripción optimizadas]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMPORTANTE: Sé exhaustivo y específico. Cada módulo debe tener suficiente detalle para grabarlo sin preparación adicional. El objetivo es que cualquier persona pueda tomar esta estructura y grabar el video completo.`;

  return { system, user };
}

export function buildScriptPrompt(
  topic: string,
  duration: ScriptDuration,
  videoContext?: VideoContext
): { system: string; user: string } {
  if (duration === "MARATHON_5H" || duration === "MARATHON_10H") {
    return buildMarathonPrompt(topic, duration, videoContext);
  }

  return buildStandardPrompt(
    topic,
    duration,
    WORD_TARGETS[duration],
    DURATION_LABELS[duration],
    videoContext
  );
}
