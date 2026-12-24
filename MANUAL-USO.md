# Manual de YAIZA IMPERIAL

## Dirección de la web

https://yaiza-imperial-web.pages.dev/

El alojamiento está en Cloudflare Pages con el subdominio gratuito `pages.dev`. Los cambios de código en la rama `main` del repositorio conectado se publican automáticamente.

## Publicar en las dos webs

YAIZA IMPERIAL tiene su propio archivo de publicaciones, independiente de YAIZA.ART.BLOG. En **⚙ Gestionar contenido → Publicar en YAIZA IMPERIAL**, inicia sesión con la clave privada, escribe el titular y el contenido y elige **Dónde publicar**: Apple, Android, PC, Gaming, IA, Ciberseguridad, Fútbol, Remember, Academias o Noticias. Pulsa **Publicar en YAIZA IMPERIAL**. La entrada queda disponible para todas las visitas y aparece en su categoría y en **Publicaciones YAIZA IMPERIAL**.

Para publicar el mismo artículo en YAIZA.ART.BLOG, pulsa **Abrir editor de YAIZA.ART.BLOG** y publícalo allí con la categoría que corresponda. El blog solo muestra su propio contenido; la web nueva muestra tanto ese feed como su archivo independiente. La publicación doble se hace en los dos editores.

El usuario conectado de WordPress es la única persona con acceso de administradora al blog y no hay invitaciones pendientes. El editor independiente de YAIZA IMPERIAL requiere la clave privada del propietario. La sesión caduca a las seis horas y se puede cerrar desde el gestor.

Las secciones Apple, Android, PC, Gaming, IA, Ciberseguridad, Fútbol, Remember, Academias y Noticias muestran publicaciones de ambos orígenes, agrupadas por la categoría seleccionada.

## Imperial IA y búsquedas

Phoenix consulta resultados web actuales de DuckDuckGo y artículos públicos de YAIZA.ART.BLOG. Enseña enlaces y fragmentos y, cuando está disponible la cuota gratuita de Cloudflare Workers AI, genera una síntesis breve basada en esas fuentes. Abre los enlaces para leer las páginas completas. La cuota de IA se reinicia cada día; al agotarse, Phoenix sigue mostrando resultados y fuentes pero deja de generar síntesis hasta el siguiente reinicio.

## Radio

En **Radio Online**, selecciona LOS40, Loca FM, UNIKA FM, Cadena Dial, Cadena SER o MegaStar FM y pulsa **▶**. **Ⅱ** pausa la reproducción y la barra cambia el volumen. Cada emisora depende de que su señal HTTPS esté disponible y permita reproducción externa.

El gestor permite añadir señales personales, pero esos cambios se guardan en ese navegador. Para cambiar la lista que reciben todos los visitantes hay que modificar la configuración publicada del sitio.

## Noticias 24 h

Pulsa **Ver en directo** para cargar el reproductor oficial de Noticias 24 Horas de RTVE dentro de YAIZA IMPERIAL. Si el reproductor muestra **Ver ahora**, púlsalo para iniciar el vídeo; algunos navegadores exigen esa segunda pulsación para permitir reproducción con sonido. También hay enlaces a RTVE Play y al canal oficial de YouTube si el navegador bloquea el reproductor incrustado. En el gestor puedes sustituirlo por un vídeo o directo de YouTube; esa preferencia se guarda solo en ese navegador.

## Comunidad

El bloque de Comunidad muestra publicaciones recientes de YAIZA.ART.BLOG. Al abrir un artículo puedes leerlo y comentar allí cuando los comentarios estén habilitados. La participación compartida se gestiona en el blog, no en un muro local de esta página.

## Copias y restauración

Entra con la clave privada y ve a **Copia y restauración**. **Descargar copia de contenido** guarda en un JSON las publicaciones de YAIZA IMPERIAL y los ajustes de emisoras, canal y preferencias guardados en ese navegador. Guarda ese archivo en un lugar seguro y repite la descarga cuando publiques cambios.

Para recuperar el contenido, elige **Restaurar contenido** y confirma. Esto reemplaza la lista de publicaciones de YAIZA IMPERIAL por la que contiene el archivo y carga sus ajustes en el navegador actual. Descarga una copia reciente antes de restaurar. La copia no contiene el código del sitio; pulsa **Abrir historial de versiones** en esa misma zona. En Cloudflare Pages, abre una implementación anterior y elige su opción para volver a publicar/restaurar.

La web, el alojamiento y la búsqueda no necesitan servicios de pago. Phoenix usa la asignación gratuita diaria de Workers AI; al agotarla, las solicitudes de IA fallan hasta que se reinicia. Los servicios gratuitos tienen límites de uso.

## Secciones y enlaces

- Apple, Android, PC, Gaming, Academias, Fútbol, Ciberseguridad, Remember e IA filtran las noticias por categoría.
- **Noticias destacadas** enlaza con la publicación original y permite actualizar el feed. Si WordPress tarda, la página deja de mostrar “Cargando” tras 12 segundos; pulsa **↻ Actualizar** para intentarlo otra vez.
- **YAIZA.ART.BLOG** enlaza con su portada, academia, archivo y categorías.
- **El Rincón de Javi** abre el canal de YouTube.

