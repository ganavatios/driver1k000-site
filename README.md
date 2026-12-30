# Driver1k000 — Cobertura de la ruta

Web que muestra sobre un mapa la ruta de 1.000 km de Driver1k000 y el porcentaje recorrido. Al subir ficheros GPX, los puntos de la ruta cercanos a esos tracks pasan de rojo (sin cubrir) a verde (cubiertos).

**Producción:** [driver1k000-site.vercel.app](https://driver1k000-site.vercel.app)

## Qué hace

- Mapa interactivo (Leaflet) con el track en rojo (sin cubrir) y verde (cubierto)
- Porcentaje de cobertura y su equivalente en kilómetros (100 % = 1.000 km)
- Subida de uno o varios ficheros `.gpx` (±0.12º de latitud y longitud) y botón para restablecer todos los puntos
- El progreso se guarda en el navegador (`localStorage`), sin base de datos
- Bilingüe ES/EN: la raíz abre en inglés (`/en/`) y hay versión en castellano en `/es/`

## Stack

- [Next.js 14](https://nextjs.org/) (Pages Router) + React 18 + Tailwind CSS
- [Leaflet](https://leafletjs.com/) — mapa interactivo
- Vercel — deploy

## Inicio rápido

```bash
npm install
npm run dev       # → http://localhost:3000
```

El deploy a producción es automático: cada push a `main` redespliega en Vercel.

## Documentación

- [Desarrollo local](docs/DEVELOPMENT.md) — requisitos, comandos y flujo de trabajo
- [Estructura del proyecto](docs/STRUCTURE.md) — carpetas, componentes y sistema i18n
- [Despliegue](docs/DEPLOYMENT.md) — Vercel, DNS y configuración
