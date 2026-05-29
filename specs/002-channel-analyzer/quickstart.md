# Quickstart: Analizador de Canales YouTube

**Date**: 2026-05-27
**Branch**: `002-channel-analyzer`

## Integration Scenarios

### Scenario 1: Análisis básico (Happy Path)

1. Usuario autenticado navega a `/dashboard/analyzer`
2. Ve el formulario de análisis con campo de URL
3. Pega: `https://www.youtube.com/@MrBeast`
4. Hace clic en "Analizar Canal"
5. Ve indicador de progreso: "Obteniendo datos del canal... → Analizando patrones... → Generando insights..."
6. Tras ~10-20 segundos, ve el dashboard completo:
   - Header: Foto + Nombre canal + Handle + Subscribers + Total videos
   - 4 cards métricas: Views promedio, Mejor video, Engagement rate, Duración promedio
   - Sección "Insights IA": 7 bullets con observación + recomendación
   - Gráficos: Distribución por día, Top 10 videos tabla

### Scenario 2: URL de video (detección automática)

1. Usuario pega: `https://www.youtube.com/watch?v=FXWdCdBGzD8`
2. Sistema detecta que es URL de video
3. Muestra alerta: "Parece que pegaste un video. ¿Quieres analizar el canal de este creador?"
4. Usuario confirma
5. Sistema resuelve el channelId del video y procede con el análisis normal

### Scenario 3: Límite FREE alcanzado

1. Usuario FREE ha hecho 3 análisis hoy
2. Intenta analizar un 4° canal
3. Ve banner: "Has usado tus 3 análisis gratuitos de hoy. Tu límite se resetea a medianoche UTC."
4. Ve CTA: "Actualizar a PRO — Análisis ilimitados"
5. El botón "Analizar Canal" está deshabilitado con contador de análisis restantes

### Scenario 4: Canal privado / no encontrado

1. Usuario pega URL de canal privado o eliminado
2. Tras validación, ve error: "No pudimos acceder a este canal. Puede ser privado o haber sido eliminado."
3. El formulario queda listo para intentar con otra URL

### Scenario 5: Historial de análisis

1. Usuario navega a `/dashboard/analyzer/history`
2. Ve lista de análisis previos con: thumbnail canal, nombre, fecha, subscribers
3. Hace clic en un análisis → ve el dashboard completo del análisis guardado

## Environment Setup

Para que el módulo funcione, asegúrate de tener en `.env.local`:

```bash
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
OPENAI_API_KEY=your_openai_api_key
```

La `YOUTUBE_API_KEY` se obtiene en [Google Cloud Console](https://console.cloud.google.com/) habilitando la YouTube Data API v3.

## Testing Channels

Canales recomendados para pruebas de desarrollo:

| Canal | URL | Tipo |
|---|---|---|
| Canal pequeño (<10k subs) | `https://youtube.com/@juanelot` o similar | Menos datos |
| Canal mediano | Cualquier canal de 50k-500k subs | Datos representativos |
| Canal viral | `https://youtube.com/@elrubius` o similar | Datos ricos para insights |

## New Prisma Migration

Después de agregar el modelo `ChannelAnalysis` al schema:

```bash
cd tubesaraviamtech-ai
npx prisma migrate dev --name add-channel-analysis
```
