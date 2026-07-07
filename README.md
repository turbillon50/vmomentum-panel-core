# vmomentum-panel-core

Panel Maestro V·Momentum — módulo de administración universal extraído de Ssante (T13–T18).

## Qué es

Admin panel reutilizable para apps del stack V·Momentum (Next.js 15 + Neon + Clerk + Vercel).
Se transplanta completo a cualquier app nueva avanzada como primera tanda del Protocolo Estandarte.

## Stack requerido

- Next.js 15 App Router
- Clerk v6 (@clerk/nextjs)
- Neon Postgres (@neondatabase/serverless)
- Framer Motion (animaciones opcionales)

## Módulos incluidos

| Módulo | Descripción |
|--------|-------------|
| kit.tsx | Componentes base (Card, SectionTitle, Input, Select, Chip, Empty...) |
| Analytics | Métricas y KPIs del negocio |
| Boveda | Gestión de secretos y API keys |
| Contenido | Noticias, biblioteca, quick_links |
| Push | Notificaciones push VAPID segmentadas |
| Datos | Estado de la DB y tablas |
| Deploys | Historial de deployments Vercel |
| Integraciones | APIs externas conectadas |
| Comando | Consola de comandos directos |
| Equipo | Gestión de staff y permisos |
| AuditLog | Bitácora de cambios |

## Tokens CSS

Importar `tokens.css` como primer import en el layout global.
Paleta oscura (void=#03020a, bg=#0a0814) y clara (bg=#f8f5ef, surface=#fff).

## Transplante a app nueva

```bash
# 1. Copiar carpetas
cp -r vmomentum-panel-core/app/admin/ <nueva-app>/app/admin/
cp -r vmomentum-panel-core/components/ <nueva-app>/components/
cp vmomentum-panel-core/tokens.css <nueva-app>/

# 2. Ajustar imports de DB/auth al DSN del proyecto nuevo
# 3. Registrar la ruta /admin en el middleware de Clerk como protegida
# 4. npm run build && git push
```

## Fuente original

Ssante (ssante.life) — tandas T13–T18.  
Protocolo Estandarte V1.2 — Brain id 4814.

## Mantenedor

Luis de la Torre · V·Momentum · luisdelator@vmomentums.info
