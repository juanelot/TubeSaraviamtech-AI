# Feature Specification: Generador de Guiones con IA

**Feature Branch**: `003-script-generator`

**Created**: 2026-05-29

**Status**: Draft

**Input**: User description: "Generador de guiones con IA para videos de YouTube: el usuario pega una URL de video de YouTube o escribe un tema, y el sistema genera un guión completo listo para grabar, con gancho, desarrollo y call to action."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generar Guión desde Tema (Priority: P1)

Un creador de contenido escribe un tema o idea (ej: "Cómo crecer en YouTube en 2025") y el sistema genera un guión completo estructurado en secciones: gancho inicial, desarrollo por bloques y llamada a la acción final, listo para leer frente a cámara.

**Why this priority**: Es el flujo más universal — cualquier creador puede usarlo sin necesitar un video de referencia. Entrega valor inmediato: elimina la página en blanco y reduce horas de escritura a segundos.

**Independent Test**: Puede probarse completamente escribiendo cualquier tema en el campo de texto, haciendo clic en "Generar" y verificando que se produce un guión con gancho, al menos 3 bloques de desarrollo y un CTA.

**Acceptance Scenarios**:

1. **Given** el usuario escribe un tema y selecciona duración objetivo (corto/medio/largo), **When** hace clic en "Generar guión", **Then** el sistema muestra un guión estructurado con: gancho (primeros 15 segundos), desarrollo dividido en bloques numerados, y CTA final.
2. **Given** el usuario dejó el campo de tema vacío, **When** intenta generar, **Then** el sistema muestra un mensaje de error indicando que el tema es obligatorio.
3. **Given** el guión fue generado exitosamente, **When** el usuario hace clic en "Copiar", **Then** el guión completo se copia al portapapeles en texto plano formateado.

---

### User Story 2 - Generar Guión desde URL de Video (Priority: P2)

Un creador pega la URL de un video de YouTube existente (propio o de la competencia) y el sistema analiza su título, descripción y transcripción (si disponible) para generar un guión inspirado o remixado sobre el mismo tema, adaptado a su propio estilo.

**Why this priority**: Permite el "remix viral" — una de las estrategias más efectivas en YouTube. Añade diferenciación clave frente a generadores genéricos.

**Independent Test**: Puede probarse pegando la URL de cualquier video público de YouTube y verificando que el guión generado refleja el tema del video original con una estructura nueva.

**Acceptance Scenarios**:

1. **Given** el usuario pega una URL de video de YouTube válida, **When** hace clic en "Generar desde video", **Then** el sistema extrae el tema del video y genera un guión adaptado sobre ese tema.
2. **Given** el usuario pega una URL inválida o de un video privado/eliminado, **When** intenta generar, **Then** el sistema muestra un error amigable sin generar guión.
3. **Given** el guión fue generado desde URL, **When** el usuario lo visualiza, **Then** se muestra la referencia al video original (título y miniatura) junto al guión.

---

### User Story 3 - Historial de Guiones (Priority: P3)

El usuario puede acceder a todos los guiones generados anteriormente, visualizarlos, copiarlos o eliminarlos desde un panel de historial.

**Why this priority**: Permite reutilizar trabajo previo. Los guiones son activos valiosos que el usuario no debería perder al navegar fuera de la página.

**Independent Test**: Puede probarse generando al menos un guión y verificando que aparece en el historial con título, fecha y opción de ver/copiar/eliminar.

**Acceptance Scenarios**:

1. **Given** el usuario ha generado al menos un guión, **When** navega al historial, **Then** ve una lista con título del tema, fecha de creación y vista previa del primer párrafo.
2. **Given** el usuario hace clic en un guión del historial, **When** lo abre, **Then** ve el guión completo con opciones de copiar y eliminar.
3. **Given** el usuario hace clic en "Eliminar" en un guión, **When** confirma la acción, **Then** el guión desaparece del historial de forma permanente.

---

### Edge Cases

- ¿Qué pasa si el tema tiene menos de 3 palabras? → Se genera igualmente pero el guión puede ser genérico.
- ¿Qué pasa si el video de YouTube no tiene transcripción disponible? → Se usa solo título y descripción del video como contexto.
- ¿Qué pasa si la generación de IA falla o tarda más de 30 segundos? → Se muestra mensaje de error con opción de reintentar.
- ¿Qué pasa si el usuario intenta generar múltiples guiones en paralelo? → Se permite una sola generación activa a la vez por sesión.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE permitir al usuario ingresar un tema de texto libre para generar un guión.
- **FR-002**: El sistema DEBE permitir al usuario ingresar una URL de video de YouTube como fuente para el guión.
- **FR-003**: El sistema DEBE generar guiones estructurados con tres secciones obligatorias: gancho inicial (hook), desarrollo por bloques y llamada a la acción (CTA).
- **FR-004**: El usuario DEBE poder seleccionar la duración objetivo del video: Corto (~1 min), Medio (~5 min), Largo (~10 min).
- **FR-005**: El sistema DEBE mostrar el guión generado en tiempo real mediante streaming, comenzando a mostrar texto antes de que esté completo.
- **FR-006**: El usuario DEBE poder copiar el guión completo al portapapeles con un solo clic.
- **FR-007**: El sistema DEBE persistir todos los guiones generados vinculados a la sesión del usuario (sin autenticación requerida: se almacenan localmente o por sesión).
- **FR-008**: El usuario DEBE poder visualizar el historial de guiones generados.
- **FR-009**: El usuario DEBE poder eliminar guiones individuales del historial.
- **FR-010**: El sistema DEBE validar que la URL ingresada corresponde a un video de YouTube antes de procesar.
- **FR-011**: El sistema DEBE mostrar un indicador de progreso durante la generación.
- **FR-012**: El usuario DEBE poder regenerar un guión sobre el mismo tema con variaciones sin necesidad de volver a escribir el tema.

### Key Entities

- **Script (Guión)**: Representa un guión generado. Atributos: id, tema fuente, URL de referencia (opcional), duración objetivo, contenido estructurado (hook + bloques + CTA), fecha de creación.
- **ScriptSection (Sección)**: Cada bloque del guión (hook, bloque de desarrollo 1-N, CTA). Atributos: tipo, orden, título, contenido de texto.
- **ScriptSource (Fuente)**: Origen del guión — texto libre o URL de video. Si es URL: título del video y thumbnail de referencia.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El usuario puede obtener un guión completo en menos de 20 segundos desde hacer clic en "Generar" hasta ver el primer bloque de contenido.
- **SC-002**: El guión generado cubre las 3 secciones obligatorias (gancho, desarrollo, CTA) en el 100% de las generaciones exitosas.
- **SC-003**: El usuario puede copiar el guión al portapapeles en menos de 2 clics.
- **SC-004**: El historial muestra todos los guiones generados en la sesión sin pérdida de datos al navegar entre páginas.
- **SC-005**: Los guiones generados desde URL de video reflejan el tema del video fuente en el 90% de los casos.
- **SC-006**: La tasa de error en generación (fallos de IA o validación) es menor al 5% para entradas válidas.

## Assumptions

- El proyecto ya no requiere autenticación (open source): los guiones se almacenan en la base de datos sin asociarse a un usuario específico, igual que los análisis de canales.
- El modelo de IA a usar es GPT-4o-mini para mantener costos bajos, igual que en el módulo de análisis de canales.
- La transcripción de videos de YouTube se obtiene a través de la descripción y metadatos del video vía YouTube Data API v3 (ya disponible en el proyecto), no requiere servicio de transcripción adicional para el MVP.
- El diseño visual sigue el sistema glassmorphism existente en el proyecto (fondo oscuro #0F172A, acentos violeta/índigo).
- No hay límite de generaciones en el MVP open source (equivalente al estado actual del analizador de canales).
- El streaming de texto se implementa igual que en el módulo de insights del canal (Server-Sent Events o ReadableStream desde Server Action).
