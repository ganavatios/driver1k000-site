# Estructura del Proyecto

```
driver1k000-site/
├── pages/
│   ├── index.jsx            # Redirección raíz → /en/
│   ├── es/index.jsx         # Página en español
│   ├── en/index.jsx         # Página en inglés
│   ├── _app.jsx             # Wrapper Next.js (estilos globales)
│   └── api/challenge-complete.js  # Envía el correo de reto superado (SMTP)
├── components/
│   ├── TrackCoverage.jsx    # Página principal: porcentaje, km, subida de GPX y restablecer
│   ├── ChallengeModal.jsx   # Cuadro de email al superar el 98%
│   └── TrackMap.jsx         # Mapa Leaflet con el track rojo/verde (carga dinámica, sin SSR)
├── lib/
│   ├── gpx.js               # Parseo de ficheros GPX
│   └── coverage.js          # Cálculo de puntos cubiertos (±0.12º)
├── lang/
│   ├── track-es.json        # Traducciones español
│   └── track-en.json        # Traducciones inglés
├── scripts/
│   └── build-track.mjs      # Genera public/track.json desde el GPX
├── sources/                 # GPX e imágenes originales (no se sirven)
├── public/                  # Assets estáticos (logo, favicon, track.json, manifest)
├── docs/                    # Documentación
├── next.config.js           # Config Next.js + inyección de versión/fecha
├── tailwind.config.js       # Config Tailwind CSS (paleta brand.yellow/amber/ink/text/mist/snow/footer, igual que driver1k000.es)
├── postcss.config.js        # Config PostCSS
├── vercel.json              # Redirección de / a /en/
└── package.json             # Versión, dependencias, scripts
```

## Rutas

| URL | Archivo | Descripción |
|-----|---------|-------------|
| `/` | `vercel.json` | Redirección a `/en/` |
| `/es/` | `pages/es/index.jsx` | Cobertura de la ruta en español |
| `/en/` | `pages/en/index.jsx` | Cobertura de la ruta en inglés |

## Sistema i18n

Cada página carga sus traducciones desde `lang/track-{locale}.json` en tiempo de build para los metadatos, y `TrackCoverage.jsx` recibe el locale como prop y selecciona el objeto de traducciones correspondiente. No hay carga dinámica de JSON en el cliente.

## Estado

No hay backend ni base de datos. `public/track.json` contiene los puntos de la ruta; los puntos cubiertos se calculan en el navegador y se guardan en `localStorage`.
