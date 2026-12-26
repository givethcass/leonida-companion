# 0014. La app instalable arranca vacía, con un recorrido inicial

Fecha: 2026-12-26 · Estado: aceptada · Amplía [0012](0012-app-instalable-en-el-telefono.md)

## Contexto

Hasta ahora la app instalable (la del código QR) abría con la partida de Neon_Gator, el jugador de la demo: 68 % de la historia, 2,249 lugares encontrados. Para alguien que la instala en su teléfono eso no es su partida. Giveth pidió que la app instalada llegue vacía y que la persona la recorra al entrar para configurarla, incluidos los puntos del mapa que ya encontró, con la opción de saltarlo y hacerlo después a su ritmo.

## Decisión

- Solo la build instalable (`npm run app`, que exporta con `EXPO_PUBLIC_LEONIDA_FRESH=1`) arranca vacía. La demo del portafolio y el selector Móvil/Tablet/Web siguen con Neon_Gator, porque ahí lo que importa es ver la app llena.
- "Vacía" quiere decir sin avance del jugador. Noticias, misiones, trofeos y las 5,712 ubicaciones siguen ahí: son contenido del juego, no de la partida.
- Al abrirla por primera vez lleva a `/bienvenida`: idioma, perfil (gamertag, PS5 o Xbox Series, edición), hasta dónde va en la historia y el mapa. Para no adelantar nada, primero se elige el capítulo y solo después se ven los nombres de sus misiones.
- Cada paso tiene "Saltar", y "Explorar sin configurar" salta todo. En el paso del mapa, "Lo hago después, a mi ritmo" es tan visible como "Marcar ahora".
- "Tus puntos" (`/puntos`) junta las 111 categorías con lo marcado en cada una. Una categoría abre el mapa solo con esos lugares en modo de marcar (tocar marca, "Marcar todos") y "Los tengo todos" marca la categoría completa con dos toques. Inicio muestra "Termina de armar tu mapa" mientras quede pendiente, y "Empezar de cero" borra perfil y marcas.
- El seed arma un jugador nuevo con `generate({ profile })`: todo en cero salvo las misiones que la persona dijo haber terminado y los trofeos ligados a ellas. La API lo recibe con `createApi({ seed, profile })`. Sin `profile`, el seed de la demo sale idéntico byte a byte.
- El perfil se guarda en el teléfono (`localStorage`, `leonida-profile`), igual que las marcas. No hay cuenta ni servidor.

## Consecuencias

- La instalable y la demo divergen a propósito: las capturas con avance (68 %, 2,249 encontrados) son de la demo, y las del recorrido son de la instalable.
- Cualquier dato nuevo del jugador debe respetar el modo `profile` del seed.
- Si la app llegara a tener cuentas reales, el recorrido es el lugar natural para iniciar sesión o importar la partida desde la consola.
