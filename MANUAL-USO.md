# Manual de YAIZA IMPERIAL

## Dirección de la web

https://yaiza-imperial-web.pages.dev/

El alojamiento está en Cloudflare Pages con el subdominio gratuito `pages.dev`. Los cambios de código en la rama `main` del repositorio conectado se publican automáticamente.

## Publicar una noticia, guía o artículo

1. Pulsa **⚙ Gestionar contenido** en la cabecera.
2. Pulsa **Publicar artículo en YAIZA.ART.BLOG** e inicia sesión en la cuenta que administra el blog.
3. Escribe la entrada, añade las imágenes y asigna la categoría correspondiente.
4. Publica el artículo. Aparecerá en YAIZA IMPERIAL al cargar el feed; pulsa **↻ Actualizar** si quieres refrescarlo enseguida.

Las secciones Apple, Android, PC, Gaming, IA, Ciberseguridad, Fútbol, Remember, Academias y Noticias usan las categorías públicas de YAIZA.ART.BLOG. El formulario de borradores del gestor es privado de ese navegador y no publica entradas para otras personas.

## Imperial IA y búsquedas

La búsqueda consulta artículos publicados en YAIZA.ART.BLOG y ofrece un enlace a una búsqueda actual de Google. Google puede mostrarse integrado en la misma tarjeta cuando se configure el ID de un Buscador Programable.

Para habilitar los resultados integrados:

1. Entra en [Google Programmable Search Engine](https://programmablesearchengine.google.com/controlpanel/all) con la cuenta propietaria.
2. Crea el buscador y completa tú cualquier CAPTCHA y aceptación de condiciones que solicite Google.
3. Copia el **Search engine ID** y entrégalo para incorporarlo a `news-content.js`.
4. El cambio se publica automáticamente al actualizar la rama `main`.

Sin ese ID, el formulario sigue buscando en el blog y ofrece el enlace a Google. La página no genera respuestas de IA ni afirma haber verificado resultados que no ha abierto. Para redactar respuestas generativas haría falta conectar un modelo y revisar sus costes y límites; no está activado.

## Radio

En **Radio Online**, selecciona LOS40, Loca FM, UNIKA FM, Cadena Dial, Cadena SER o MegaStar FM y pulsa **▶**. **Ⅱ** pausa la reproducción y la barra cambia el volumen. Cada emisora depende de que su señal HTTPS esté disponible y permita reproducción externa.

El gestor permite añadir señales personales, pero esos cambios se guardan en ese navegador. Para cambiar la lista que reciben todos los visitantes hay que modificar la configuración publicada del sitio.

## Noticias 24 h

Pulsa **Ver en directo** para cargar el canal oficial de RTVE Noticias desde YouTube dentro de YAIZA IMPERIAL. No abre una página aparte. En el gestor puedes sustituirlo por otro enlace de vídeo o directo de YouTube; la preferencia del gestor se guarda solo en ese navegador.

## Comunidad

El bloque de Comunidad muestra publicaciones recientes de YAIZA.ART.BLOG. Al abrir un artículo puedes leerlo y comentar allí cuando los comentarios estén habilitados. La participación compartida se gestiona en el blog, no en un muro local de esta página.

## Copias del gestor

**Descargar copia** exporta borradores locales, emisoras personalizadas y la preferencia del canal a un JSON. **Cargar copia** recupera esos datos en el navegador actual. La copia no publica contenido en internet.

## Secciones y enlaces

- Apple, Android, PC, Gaming, Academias, Fútbol, Ciberseguridad, Remember e IA filtran las noticias por categoría.
- **Noticias destacadas** enlaza con la publicación original y permite actualizar el feed.
- **YAIZA.ART.BLOG** enlaza con su portada, academia, archivo y categorías.
- **El Rincón de Javi** abre el canal de YouTube.

