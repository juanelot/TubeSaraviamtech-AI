# Quickstart: Generador de Guiones

## Flujo 1: Generar guión desde tema

1. Navegar a `/dashboard/scripts`
2. Escribir el tema en el campo de texto (ej: "Cómo crecer en YouTube en 2025")
3. Seleccionar duración: Corto / Medio / Largo
4. Hacer clic en "Generar guión"
5. El guión aparece en streaming (sección por sección)
6. Hacer clic en "Copiar" para copiar al portapapeles

## Flujo 2: Generar guión desde URL de video

1. Navegar a `/dashboard/scripts`
2. Pegar una URL de YouTube en el campo de URL
3. El sistema extrae automáticamente el tema del video (título)
4. Seleccionar duración y hacer clic en "Generar"
5. El guión aparece en streaming con referencia al video original

## Flujo 3: Ver historial

1. Navegar a `/dashboard/scripts` → sección "Historial"
2. Ver lista de guiones anteriores con tema y fecha
3. Clic en un guión → vista completa con opción copiar/eliminar

## Variables de entorno requeridas

```env
OPENAI_API_KEY=sk-...         # Ya existente
YOUTUBE_API_KEY=AIza...        # Ya existente
DATABASE_URL=file:./dev.db     # Ya existente
```

No se requieren variables adicionales para esta feature.

## Migración de base de datos

```bash
cd tubesaraviamtech-ai
pnpm prisma migrate dev --name add_scripts_table
pnpm prisma generate
```
