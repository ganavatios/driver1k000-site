# Despliegue

## Flujo normal

```
git push origin main  →  Vercel detecta el push  →  Build y deploy automático (~30s)
```

No hay pasos manuales. El deploy de producción es siempre desde la rama `main`.

## Configuración de Vercel

- **Framework Preset:** Next.js
- **Node.js:** 24.x

## URL

La página está alojada en `https://driver1k000-site.vercel.app` (dominio por defecto de Vercel); no hay DNS ni dominio propio que configurar. Si en el futuro se añade un dominio propio, se configura en Vercel → Settings → Domains y hay que actualizar las URLs canónicas de `pages/es/index.jsx` y `pages/en/index.jsx`.

La raíz (`/`) redirige a `/en/` mediante `vercel.json`.

## Variables de entorno

No hay variables de entorno públicas. La versión y fecha de build se inyectan automáticamente desde `next.config.js` como `NEXT_PUBLIC_VERSION` y `NEXT_PUBLIC_BUILD_DATE`.

Para el aviso de reto superado (`pages/api/challenge-complete.js`, se activa al superar el 98%) hay que definir en Vercel estas variables de servidor:

| Variable | Descripción |
|----------|-------------|
| `SMTP_HOST` | Servidor SMTP |
| `SMTP_PORT` | Puerto (por defecto `465`, TLS implícito) |
| `SMTP_USER` / `SMTP_PASS` | Credenciales SMTP |
| `MAIL_FROM` | Remitente (opcional, por defecto `SMTP_USER`) |
| `MAIL_TO` | Destinatario (opcional, por defecto `info@driver1k000.es`) |

## Rollback

Desde el dashboard de Vercel → Deployments → seleccionar un deploy anterior → Promote to Production.
