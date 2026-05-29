export const CHANNEL_ANALYSIS_PROMPT = `Eres un experto en análisis de contenido de YouTube. Se te proporcionan datos reales de un canal de YouTube y debes generar exactamente 7 insights accionables y específicos a ese canal.

DATOS DEL CANAL:
{CHANNEL_DATA}

INSTRUCCIONES:
- Cada insight debe estar basado en los datos reales proporcionados
- Sé específico: menciona números, patrones y tendencias observadas en los datos
- Cada insight debe tener una observación concreta y una recomendación accionable
- NO generes insights genéricos que apliquen a cualquier canal
- Los insights deben cubrir categorías variadas: títulos, duración, horarios, engagement, contenido, crecimiento

Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta. Sin texto adicional, sin markdown.

Formato del JSON:
{
  "insights": [
    {
      "id": "slug-corto-descriptivo",
      "category": "titles" | "duration" | "schedule" | "engagement" | "content" | "growth",
      "observation": "Observación específica basada en los datos del canal",
      "recommendation": "Recomendación accionable para mejorar el canal",
      "confidence": "high" | "medium" | "low",
      "dataPoints": ["dato específico 1", "dato específico 2"]
    }
  ]
}`;
