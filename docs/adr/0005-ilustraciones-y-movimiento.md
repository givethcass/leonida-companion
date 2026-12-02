# 0005. Ilustraciones por región, títulos en itálica y movimiento

Fecha: 2026-12-02 · Estado: aceptada

Giveth pidió más impacto visual en la app después de la semana 2.

Decisión, dentro de la dirección A (0002):

- Cada región tiene su escena dibujada con código en `apps/mobile/src/ui/Scene.tsx` (Vice City, Leonida Keys, Grassrivers, Mount Kalaga, Ambrosia, Port Gellhorn), más el atardecer de Inicio y una noche synthwave para Online. Son formas simples (degradados, sol con franjas, siluetas, palmeras, agua), todas originales.
- Inicio, la ficha de región y el detalle de noticia abren con una escena a todo lo ancho que se funde con el fondo. Las noticias y los capítulos usan la escena como portada o miniatura.
- Títulos en Inter Tight Black Italic; los de pestaña, con el degradado del atardecer.
- Barra de pestañas flotante en forma de píldora: la pestaña activa crece a cápsula ámbar con su nombre.
- Entradas escalonadas, números que cuentan hacia arriba y anillo de progreso, todo respetando "reducir movimiento" del sistema.
- Anuncios de marcas inventadas como carteles retro en los colores de cada marca.

El ancho para el diseño se mide en la raíz de la app, no en la ventana, para que la demo web dentro del marco de teléfono se vea como teléfono.
