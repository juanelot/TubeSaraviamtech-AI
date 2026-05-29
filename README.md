# TubeSaraviamtech AI

Plataforma open source para creadores de contenido en YouTube. Analiza canales, genera guiones profesionales con IA y optimiza tu estrategia de contenido — todo desde una sola herramienta.

## Características

### 🔍 Analizador de Canales YouTube
- Pega la URL de cualquier canal o video de YouTube
- Obtiene métricas completas: suscriptores, views promedio, engagement rate, frecuencia de publicación
- Top 10 videos por vistas con thumbnails, duración y estadísticas
- Gráfico de distribución de publicaciones por día de la semana
- **7 insights generados con IA** específicos para ese canal: patrones virales, recomendaciones de contenido, análisis de títulos
- Historial de análisis guardado para consultar reportes anteriores

### ✍️ Generador de Guiones con IA
- Genera guiones profesionales listos para grabar frente a cámara
- **6 formatos de duración:**
  - Corto (~1 min / 180 palabras)
  - Medio (~5 min / 850 palabras)
  - Largo (~10 min / 1800 palabras)
  - Extra largo (~30 min / 3500 palabras)
  - Maratón 5h — estructura maestra de producción completa
  - Épico 10h — biblia de producción extendida con 20 módulos
- Pega una URL de YouTube para basar el guión en un video existente
- Estructura profesional: Gancho → Promesa → Desarrollo → Retención → CTA
- Notas de dirección por bloque, indicadores de ritmo y transiciones
- Historial de guiones con vista completa y función de copiar

## Stack Tecnológico

- **Framework**: Next.js 16 (App Router) + TypeScript 5
- **Base de datos**: SQLite via Prisma ORM (libsql adapter)
- **IA**: OpenAI GPT-4o-mini con streaming SSE
- **APIs externas**: YouTube Data API v3
- **Caché**: Upstash Redis (TTL 6h para datos de YouTube)
- **Autenticación**: Auth.js v5 con Google OAuth
- **UI**: Tailwind CSS, glassmorphism design system
- **Gestión de estado**: TanStack Query v5
- **Package manager**: pnpm

## Instalación

### Prerrequisitos

- Node.js 18+
- pnpm
- Cuenta de Google Cloud (para YouTube Data API v3 y OAuth)
- Cuenta de OpenAI
- Cuenta de Upstash Redis (plan gratuito disponible)

### 1. Clonar el repositorio

```bash
git clone https://github.com/juanelot/TubeSaraviamtech-AI.git
cd TubeSaraviamtech-AI/tubesaraviamtech-ai
```

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y completa tus credenciales:

```bash
cp .env.example .env.local
```

Variables requeridas en `.env.local`:

```env
# Base de datos (SQLite local)
DATABASE_URL="file:../dev.db"

# Auth.js
AUTH_SECRET="genera-un-string-aleatorio-de-32-chars"
AUTH_GOOGLE_ID="tu-google-oauth-client-id"
AUTH_GOOGLE_SECRET="tu-google-oauth-client-secret"

# OpenAI
OPENAI_API_KEY="sk-..."

# YouTube Data API v3
YOUTUBE_API_KEY="AIza..."

# Upstash Redis
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."
```

### 4. Inicializar la base de datos

```bash
pnpm prisma migrate dev
pnpm prisma generate
```

### 5. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Obtener las API Keys

### YouTube Data API v3
1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un proyecto nuevo o selecciona uno existente
3. Habilita **YouTube Data API v3**
4. Ve a Credenciales → Crear credencial → Clave de API
5. Copia la clave en `YOUTUBE_API_KEY`

### Google OAuth (para autenticación)
1. En Google Cloud Console → Credenciales → Crear credencial → ID de cliente OAuth 2.0
2. Tipo de aplicación: Aplicación web
3. URIs de redireccionamiento autorizados: `http://localhost:3000/api/auth/callback/google`
4. Copia el Client ID y Client Secret

### OpenAI
1. Ve a [platform.openai.com](https://platform.openai.com/)
2. API Keys → Create new secret key
3. Copia la clave en `OPENAI_API_KEY`

### Upstash Redis
1. Ve a [upstash.com](https://upstash.com/) y crea una cuenta gratuita
2. Crea una base de datos Redis
3. Copia el REST URL y REST Token

## Estructura del Proyecto

```
tubesaraviamtech-ai/
├── prisma/
│   └── schema.prisma          # Modelos: User, Script, ChannelAnalysis
├── src/
│   ├── app/
│   │   ├── (protected)/
│   │   │   └── dashboard/
│   │   │       ├── analyzer/  # Páginas del analizador
│   │   │       └── scripts/   # Páginas del generador
│   │   └── api/
│   │       ├── analyzer/      # API routes del analizador
│   │       └── scripts/       # API routes del generador
│   ├── features/
│   │   ├── analyzer/          # Módulo analizador (types, actions, hooks, components)
│   │   └── scripts/           # Módulo generador (types, actions, hooks, components)
│   ├── lib/
│   │   └── prompts/           # Prompts de IA para cada feature
│   └── services/
│       ├── ai/                # Clientes OpenAI
│       └── youtube/           # Cliente y servicios YouTube API
└── specs/                     # Documentos de especificación por feature
```

## Comandos útiles

```bash
# Desarrollo
pnpm dev                        # Servidor de desarrollo en :3000
pnpm build                      # Build de producción
pnpm tsc --noEmit               # Verificar TypeScript sin compilar

# Base de datos
pnpm prisma studio              # GUI para explorar la DB
pnpm prisma migrate dev         # Aplicar migraciones pendientes
pnpm prisma generate            # Regenerar cliente Prisma

# Calidad
pnpm lint                       # ESLint
```

## Contribuir

Este proyecto es open source. Las contribuciones son bienvenidas.

1. Fork el repositorio
2. Crea una rama: `git checkout -b feature/mi-feature`
3. Commit tus cambios: `git commit -m 'feat: agregar mi feature'`
4. Push: `git push origin feature/mi-feature`
5. Abre un Pull Request

## Licencia

MIT — úsalo, modifícalo y distribúyelo libremente.
