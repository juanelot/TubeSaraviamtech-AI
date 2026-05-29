# Feature Specification: Analizador de Canales YouTube

**Feature Branch**: `002-channel-analyzer`

**Created**: 2026-05-27

**Status**: Draft

**Input**: User description: "Módulo Analizador de Canales YouTube"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Análisis Básico de Canal (Priority: P1)

Un creador de contenido pega la URL de un canal de YouTube rival y obtiene un reporte completo con métricas del canal y datos de sus top videos. Este es el núcleo del producto: la capacidad de obtener datos reales y accionables sobre cualquier canal.

**Why this priority**: Es el flujo principal del módulo. Sin esto, no hay producto. Entrega valor inmediato al usuario al revelar datos que antes requería horas de investigación manual.

**Independent Test**: Puede probarse completamente pegando una URL de canal válida y verificando que se genera un reporte con nombre, subscribers, total de videos y top 10 videos por views.

**Acceptance Scenarios**:

1. **Given** un usuario autenticado con análisis disponibles en su plan, **When** pega una URL de canal de YouTube válida y hace clic en "Analizar", **Then** el sistema muestra un reporte con: nombre del canal, conteo de subscribers, total de videos publicados, y top 10 videos ordenados por views.
2. **Given** un usuario FREE con los 3 análisis diarios ya consumidos, **When** intenta analizar un canal, **Then** el sistema muestra un mensaje claro indicando que alcanzó el límite diario y ofrece actualizar al plan PRO.
3. **Given** un usuario que pega una URL inválida o de un canal inexistente, **When** hace clic en "Analizar", **Then** el sistema muestra un mensaje de error amigable sin realizar el análisis.

---

### User Story 2 - Dashboard Visual con Métricas Avanzadas (Priority: P2)

El usuario ve un dashboard interactivo con visualizaciones de las métricas del canal: views promedio, engagement rate, frecuencia de publicación, duración promedio de videos y tendencias de crecimiento.

**Why this priority**: Convierte datos crudos en inteligencia visual accionable. Sin visualizaciones, los datos son difíciles de interpretar y el valor percibido del producto disminuye considerablemente.

**Independent Test**: Puede probarse cargando un análisis guardado y verificando que se renderizan todas las cards de métricas y los gráficos de tendencias.

**Acceptance Scenarios**:

1. **Given** un análisis completado, **When** el usuario ve el dashboard, **Then** se muestran las 4 cards principales (views promedio, mejor video, engagement rate, duración promedio) con valores numéricos.
2. **Given** un análisis completado, **When** el usuario explora los gráficos, **Then** puede ver el crecimiento de views, distribución de publicaciones por día de la semana, timeline de engagement, y lista de videos virales.
3. **Given** un usuario que accede a un análisis previo desde su historial, **When** abre el reporte, **Then** ve el dashboard completo con los mismos datos del análisis original.

---

### User Story 3 - Insights IA y Patrones Virales (Priority: P3)

La IA analiza los datos del canal y genera insights textuales accionables sobre qué hace que ese canal funcione: patrones en títulos, horarios de publicación, duración de videos, hooks utilizados, keywords dominantes y nichos.

**Why this priority**: Diferenciador clave frente a herramientas genéricas de análisis. Los insights transforman datos en estrategia accionable, justificando el precio del plan PRO.

**Independent Test**: Puede probarse verificando que tras completar un análisis, la sección de insights muestra al menos 5 recomendaciones generadas por IA con texto específico al canal analizado.

**Acceptance Scenarios**:

1. **Given** un análisis completado, **When** el usuario accede a la sección de insights, **Then** ve al menos 5 insights generados por IA específicos al canal (ej. "Los títulos con números generan más CTR en este canal").
2. **Given** insights generados, **When** el usuario los lee, **Then** cada insight incluye una observación específica y una recomendación accionable para su propio canal.
3. **Given** dos canales diferentes analizados, **When** el usuario compara sus insights, **Then** los insights son distintos y específicos a cada canal (no genéricos).

---

### User Story 4 - Historial de Análisis (Priority: P4)

El usuario puede acceder a todos sus análisis previos desde un historial paginado, sin necesidad de repetir el análisis del mismo canal.

**Why this priority**: Ahorra créditos de análisis y permite al usuario comparar evolución del canal a lo largo del tiempo.

**Independent Test**: Puede probarse creando 2+ análisis y verificando que ambos aparecen en el historial con fecha, nombre del canal y enlace al reporte.

**Acceptance Scenarios**:

1. **Given** un usuario con análisis previos, **When** accede a la sección de historial, **Then** ve una lista de análisis ordenada por fecha descendente con: nombre del canal, thumbnail, fecha de análisis y botón para ver el reporte.
2. **Given** un usuario FREE, **When** accede al historial, **Then** ve solo sus análisis recientes (límite razonable), con opción de actualizar al plan PRO para historial completo.

---

### Edge Cases

- ¿Qué ocurre si el canal de YouTube tiene menos de 10 videos? → Mostrar los videos disponibles sin error.
- ¿Qué ocurre si el canal es privado o fue eliminado? → Mostrar error amigable "Canal no disponible o privado".
- ¿Qué ocurre si el servicio externo de datos de YouTube está caído? → Mostrar error con opción de reintentar, sin consumir crédito de análisis.
- ¿Qué ocurre si el canal tiene 0 subscribers o está recién creado? → Mostrar datos disponibles con nota sobre historial limitado.
- ¿Qué ocurre si el usuario pega una URL de un video en lugar de un canal? → Detectar y ofrecer extraer el canal del video automáticamente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE aceptar URLs de canales de YouTube en los formatos: `youtube.com/channel/ID`, `youtube.com/@handle`, `youtube.com/c/nombre`, y `youtube.com/user/nombre`.
- **FR-002**: El sistema DEBE obtener y mostrar: nombre del canal, foto de perfil, conteo de subscribers, total de videos publicados, fecha de creación del canal.
- **FR-003**: El sistema DEBE obtener y mostrar el top 10 de videos ordenados por views, incluyendo: título, thumbnail, views, likes, comentarios, duración y fecha de publicación.
- **FR-004**: El sistema DEBE calcular y mostrar: views promedio por video, engagement rate promedio (likes+comentarios/views), frecuencia de publicación (videos por semana/mes), duración promedio de videos.
- **FR-005**: El sistema DEBE generar un gráfico de distribución de publicaciones por día de la semana para los últimos 50 videos.
- **FR-006**: El sistema DEBE generar al menos 5 insights de IA específicos al canal analizado, basados en patrones detectados en títulos, duración, engagement y frecuencia.
- **FR-007**: El sistema DEBE guardar cada análisis completado en el historial del usuario con fecha y datos del canal.
- **FR-008**: El sistema DEBE limitar a los usuarios FREE a 3 análisis por día (resets a medianoche UTC) e informar cuántos análisis les quedan.
- **FR-009**: Los usuarios PRO DEBEN tener análisis ilimitados sin restricción diaria.
- **FR-010**: El sistema DEBE mostrar el progreso del análisis en tiempo real (barra de progreso o indicador de estado) dado que el proceso puede tomar varios segundos.
- **FR-011**: El sistema DEBE permitir al usuario ver análisis previos desde un historial accesible desde el dashboard.
- **FR-012**: El sistema DEBE detectar cuando una URL corresponde a un video en lugar de un canal y ofrecer analizar el canal del creador de ese video.

### Key Entities

- **ChannelAnalysis**: Representa un análisis completo de un canal. Atributos: ID, user_id, channel_url, channel_name, channel_id (YouTube), subscriber_count, total_videos, report_data (JSON con todos los datos), ai_insights (JSON con insights generados), created_at.
- **TopVideo**: Representa uno de los top videos de un análisis. Atributos: título, thumbnail_url, view_count, like_count, comment_count, duration_seconds, published_at, video_id.
- **ChannelMetrics**: Métricas calculadas del canal. Atributos: average_views, average_engagement_rate, publish_frequency_per_week, average_duration_seconds, best_publish_day, viral_threshold (views mínimas para considerarse viral en ese canal).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El análisis completo de un canal (incluyendo insights de IA) se completa en menos de 30 segundos para el 90% de los análisis.
- **SC-002**: El usuario puede ver resultados útiles del análisis sin necesidad de leer documentación o recibir instrucciones.
- **SC-003**: Los insights de IA son específicos al canal analizado: 0% de los insights son frases genéricas no relacionadas a los datos del canal.
- **SC-004**: El sistema maneja correctamente al menos el 95% de las URLs de canales de YouTube válidos sin errores.
- **SC-005**: Los usuarios FREE que alcanzan su límite diario entienden claramente qué ocurrió y cómo continuar (tasa de comprensión del mensaje de límite ≥ 90%).
- **SC-006**: El historial de análisis carga en menos de 2 segundos para usuarios con hasta 100 análisis guardados.

## Assumptions

- Los usuarios están autenticados para acceder al módulo de análisis (requiere el módulo de autenticación completado).
- Se dispone de acceso a la YouTube Data API v3 con una clave de API configurada en el entorno de producción.
- La generación de insights de IA utiliza el servicio de IA ya configurado en el proyecto (OpenAI API).
- El límite FREE de 3 análisis diarios se cuenta por usuario autenticado, no por dispositivo o IP.
- Los análisis se almacenan indefinidamente para usuarios PRO y con un límite razonable (últimos 30) para usuarios FREE.
- La exportación de reportes (PDF/Markdown) está fuera del alcance de este módulo (pertenece al módulo de exportación PRO).
- El análisis de canales de YouTube de otros países/idiomas está dentro del alcance — los insights de IA se generan en español independientemente del idioma del canal analizado.
- No se implementa comparación entre múltiples canales en este módulo (funcionalidad futura).
