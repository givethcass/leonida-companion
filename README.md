# Leonida Companion

**Concepto no oficial / Unofficial concept.** Proyecto de portafolio que imagina la app companion "oficial" de GTA 6. No está afiliado a Rockstar Games ni a Take-Two Interactive, ni cuenta con su aprobación. No usa logos, fuentes, capturas ni arte del juego: todo el arte, las marcas y los datos son inventados o ilustrativos.

*Portfolio project imagining an "official" companion app for GTA 6. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. It uses no logos, fonts, screenshots or art from the game; all art, brands and data are invented or illustrative.*

## Qué es / What it is

GTA 6 salió el 19 nov 2026 solo con modo historia, así que la app gira en torno al mundo abierto: mapa de Leonida, progreso de Jason y Lucia, garaje, propiedades, noticias y comunidad. Online aparece como "próximamente" y se activa con el reloj de demo.

| Pestaña | Contenido |
| --- | --- |
| Inicio | Progreso de historia, dinero, próximo objetivo, noticia destacada |
| Noticias | Parches, eventos, problemas conocidos, avance de Online |
| Mapa | 6 regiones con capas: misiones, tiendas, coleccionables, propiedades |
| Mi historia | Misiones, stats por protagonista, logros, garaje, propiedades |
| Comunidad | Fotos, retos, creadores y Online "próximamente" |

Plan completo: [docs/plan.md](docs/plan.md).

## Estructura

```
contract/openapi.yaml   Contrato del backend simulado (v0.1.0)
packages/tokens         Tokens de diseño, dirección A "Atardecer en Leonida"
packages/seed           Datos de demo deterministas (jugador Neon_Gator)
docs/adr                Decisiones de arquitectura y diseño
```

## Comandos

```bash
npm install
npm run seed    # escribe packages/seed/out/seed.json
npm run check   # contraste AA de tokens, contrato válido, seed determinista y coherente
```

Requiere Node 22 o superior.
