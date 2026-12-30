# Desarrollo Local

## Requisitos

- Node.js 18 o superior
- npm

## Arrancar

```bash
npm install
npm run dev
```

La app estará en `http://localhost:3000`, que redirige a `/en/`. La versión en castellano está en `/es/`.

## Cobertura de la ruta

Las páginas `/es/` y `/en/` muestran el track de `sources/mapstogpx20261229_200230.gpx` sobre el mapa (rojo = sin cubrir, verde = cubierto) con el porcentaje de cobertura. Al subir uno o varios `.gpx`, cada punto del track pasa a cubierto si existe un punto subido a ±0.12º de latitud y longitud (`lib/coverage.js`).

El track base está en `public/track.json` (generado desde el GPX con `npm run build-track [archivo.gpx]`). No hay base de datos ni estado en el servidor: los puntos cubiertos se calculan en el navegador y se guardan en su `localStorage` (clave `track-covered-v1`), así que cada navegador tiene su propio progreso. Para reiniciarlo hay que borrar los datos del sitio.

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo con hot reload |
| `npm run build` | Build de producción |
| `npm start` | Arrancar build de producción en local |
| `npm run build-track` | Regenerar `public/track.json` desde el GPX |

## Traducciones

Los textos de la interfaz están en `lang/track-es.json` y `lang/track-en.json`. Cada clave aparece en ambos archivos. Para añadir o modificar un texto, editar los dos archivos en paralelo.

## Añadir un idioma nuevo

1. Crear `lang/track-fr.json` copiando `lang/track-en.json` y traduciendo todos los valores (mantener las claves exactas)
2. Crear `pages/fr/index.jsx` copiando `pages/en/index.jsx` y cambiando el import de traducciones y el `lang` a `fr`
3. Registrar el idioma en `components/TrackCoverage.jsx` (selección de traducciones y selector de idioma de la cabecera)

## Versión

La versión se gestiona únicamente en `package.json`. No hay `version.json` ni script automático — se bumpa a mano antes de hacer commit. `next.config.js` la inyecta junto con la fecha de build como `NEXT_PUBLIC_VERSION` y `NEXT_PUBLIC_BUILD_DATE`.
