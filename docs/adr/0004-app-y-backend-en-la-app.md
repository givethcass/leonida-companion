# 0004. App Expo con el backend simulado dentro de la app

Fecha: 2026-12-02 · Estado: aceptada

La app (apps/mobile, Expo Router) habla solo con `api` (src/api/client.ts), que llama a `@leonida/api`: un backend simulado que responde el contrato desde el seed, de forma síncrona y sin servidor. Así la demo web es un sitio estático. Las respuestas que dependen del tiempo reciben `at`, el reloj de demo, con tres momentos: lanzamiento, hoy y el día hipotético en que llega Online.

El texto de las pantallas está en español y pasa por `t()` de `@leonida/i18n`; el botón ES/EN cambia el idioma en vivo, también en nativo.
