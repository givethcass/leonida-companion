# Leonida Companion

**Concepto no oficial / Unofficial concept.** Proyecto de portafolio que imagina la app companion "oficial" de GTA 6. No está afiliado a Rockstar Games ni a Take-Two Interactive, ni cuenta con su aprobación. No usa logos, fuentes, capturas ni arte del juego: el arte y las marcas son propios. El contenido del juego (capítulos, misiones, personajes, coleccionables, trofeos, guías) es el real; el avance del jugador y la capa de comunidad son ilustrativos.

*Portfolio project imagining an "official" companion app for GTA 6. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. It uses no logos, fonts, screenshots or art from the game; art and brands are its own. Game content (chapters, missions, characters, collectibles, trophies, guides) follows the released game; the player's progress and the community layer are illustrative.*

## Qué es / What it is

GTA 6 salió el 19 nov 2026 solo con modo historia, así que la app gira en torno al mundo abierto: mapa de Leonida, progreso de Jason y Lucia, garaje, propiedades, noticias y comunidad. Online aparece como "próximamente" y se activa con el reloj de demo.

| Pestaña | Contenido |
| --- | --- |
| Inicio | Misión actual, Jason y Lucia, trofeos, qué falta por región, noticias y guías de inicio |
| Noticias | Lanzamiento y ventas (récord de noviembre en EE. UU.), parches hasta 1.003.001, The Game Awards, trofeos de la historia, guías, retos y concurso de la comunidad, avance de Online (hipotético) |
| Mapa | El mapa del juego (reconstrucción de gtadb.org) con sus 5,712 ubicaciones reales de gta6map.io en 111 categorías, para marcar lo encontrado; 6 regiones con sus condados |
| Mi historia | 5 capítulos y 91 misiones con escudo anti-spoilers, Jason vs Lucia, secundarias, 100%, 55 trofeos, garaje y propiedades |
| Comunidad | Centrada en el modo foto: foto de la semana, concurso semanal, feed ligado al mapa y visor; Online "próximamente", Cara a cara, creadores y patrocinio |

En la app instalable hay además un recorrido inicial (`/bienvenida`) y "Tus puntos" (`/puntos`) para marcar lo encontrado por categoría.

Plan completo: [docs/plan.md](docs/plan.md). Demo web: https://claude.ai/artifact/AxLJJNjsfE7Fk2BA7p9pYT

Caso de estudio (ES/EN): [site/index.html](site/index.html), publicado en https://claude.ai/artifact/VVM8R3F2gNgqSBXJV8NfS7

## Estructura

```
apps/mobile             App Expo (iOS, Android y web): Inicio, Noticias, Mapa, Historia, Comunidad
apps/web                Sitio de escritorio (React, Tailwind y three.js) con el mismo backend simulado
scripts/demo            Selector Móvil/Tablet/Web que junta las dos apps en una sola demo
site                    Caso de estudio en español (index.html) e inglés (en/), con sus capturas en img/
contract/openapi.yaml   Contrato del backend simulado (v0.8.0)
packages/api            Backend simulado que corre dentro de la app
packages/i18n           Español como fuente, catálogo en inglés
packages/tokens         Tokens de diseño, dirección A "Atardecer en Leonida"
packages/seed           Contenido real del juego y datos de demo deterministas (jugador Neon_Gator, o uno nuevo con generate({ profile }))
design/canvas           Lienzo de pantallas clave
tools/map               Arma el mapa: mosaicos y regiones de gtadb.org, ubicaciones de gta6map.io
docs/adr                Decisiones de arquitectura y diseño
```

## Comandos

```bash
npm install
npm run seed    # escribe packages/seed/out/seed.json
npm run check       # tokens AA, contrato, seed, API e inglés
npm run web         # la app en el navegador
npm run export:web  # build web portable en apps/mobile/dist-portable
npm run build:web   # sitio de escritorio en apps/web/dist
npm run demo        # las dos apps detrás del selector de dispositivos, en dist-demo
npm run app         # la app instalable para el teléfono (arranca vacía), en apps/mobile/dist-app
```

La app instalable está en https://givethcass.github.io/leonida-companion/app/ (rama `gh-pages`, ADR 0012). A diferencia de la demo, llega vacía: al abrirla por primera vez un recorrido pide idioma, perfil, hasta dónde vas en la historia (sin spoilers) y los lugares del mapa que ya encontraste. Todo se puede saltar, y los lugares se marcan después desde "Tus puntos" (ADR 0014).

Los mosaicos del mapa no están en git: `cd tools/map && npm install && npm run fetch && npm run build` los genera en `apps/mobile/public/tiles` antes de armar la app o la demo (ADR 0013).

## Créditos del mapa

- Mapa: [gtadb.org](https://gtadb.org) y sus colaboradores, CC BY 4.0. Los mosaicos se unieron de 2 en 2 y se recomprimieron.
- Ubicaciones: [gta6map.io](https://gta6map.io), usadas con su permiso (posiciones, nombres del juego y categorías).

Requiere Node 22 o superior.
