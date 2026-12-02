# 0010. Sitio web de escritorio y selector de dispositivos

Fecha: 2026-12-02 · Estado: aceptada

## Contexto

La semana 4 del plan pide mostrar Leonida Companion en teléfono, tablet y web, como se hizo con E-Day Companion. La app Expo ya corre en el navegador, pero en una pantalla ancha se ve como una app estirada, no como un sitio.

## Decisión

- `apps/web` es un sitio propio de escritorio hecho con React, Tailwind y three.js. Usa el mismo backend simulado (`@leonida/api`), los mismos textos con su inglés (`@leonida/i18n`), la misma geometría del mapa y las mismas imágenes pintadas por código. No copia datos ni arte.
- La portada es una escena en vivo de three.js: cielo con nubes por shader, un sol retro con franjas, mar con reflejos del sol, el perfil de Vice City y palmeras que se mecen. Todo hecho con código. Mientras carga, y sin WebGL, se ve la pintura del atardecer; con movimiento reducido es una imagen fija.
- `scripts/demo` junta las dos apps detrás de un selector Móvil/Tablet/Web. El teléfono y la tablet son la app Expo en un marco; la web es el sitio en un navegador dibujado.
- El idioma se sincroniza con mensajes entre ventanas (`leonida-lang`): si cambias el idioma en el selector o en cualquiera de las apps, las otras cambian en vivo, sin recargar. Cada app solo acepta ese mensaje de la ventana que la contiene.

## Consecuencias

- La prueba de inglés revisa también `apps/web/src`, así que un texto nuevo del sitio sin inglés rompe `npm run check`.
- El CI compila el sitio además de exportar la app.
