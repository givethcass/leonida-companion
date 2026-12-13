# 0012. App instalable en el teléfono

Fecha: 2026-12-13 · Estado: aceptada

## Contexto

Giveth pidió una versión 100 % móvil: que al abrirla en el teléfono se vea y se sienta como una app prototipada, a pantalla completa y adaptada al tamaño de ese teléfono, sin el marco ni el selector de dispositivos de la demo. Debía conservar español e inglés y abrirse con un enlace fácil.

## Decisión

- Una build aparte de la app Expo, `npm run app` (`apps/mobile/scripts/app-web.mjs`), escribe `apps/mobile/dist-app`. No cambia la demo ni el selector.
- Es una app web instalable: manifiesto `standalone` en vertical, íconos propios (`apps/mobile/assets/pwa`, dibujados por `scripts/pwa-icons.cjs` con el sello de Leonida), etiquetas de pantalla de inicio para iPhone y un service worker que va primero a la red y solo usa la copia guardada sin conexión.
- Se comporta como app: la página no hace zoom, no rebota y no recarga al jalar; la barra de estado queda translúcida y la app respeta las áreas seguras (muesca, isla dinámica y barra de inicio). En la web, Expo Router informa áreas seguras en cero, así que `_layout.tsx` envuelve la app en el `SafeAreaProvider` de `react-native-safe-area-context`, que sí las mide.
- Funciona en cualquier carpeta: la build exporta con una ruta base de marcador y la página la cambia al cargar por la carpeta donde vive. `404.html` es la misma página, para que un enlace directo como `/app/mapa` abra en GitHub Pages.
- El idioma de la primera visita es el del teléfono; después manda lo que la persona elija en la app.
- En una computadora con mouse, la misma dirección muestra la app dentro de un teléfono y, al lado, un código QR y los pasos para instalarla.
- Se publica en GitHub Pages desde la rama `gh-pages`, en `/app/`, sin esperar a fusionar el PR #1.

## Consecuencias

- Tras cambiar la app hay que volver a correr `CI=1 npm run app` y subir `dist-app` a `app/` en la rama `gh-pages`.
- Cuando se fusione el PR #1 y la demo y el caso de estudio pasen a Pages, conviene que un flujo de Actions arme las tres cosas juntas.
