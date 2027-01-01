---
name: Animales en adopción
colors:
  papel: "#faf3ec"
  blanco: "#ffffff"
  tinta: "#3d2f29"
  tenue: "#6f5e55"
  oscuro: "#4a372e"
  vivo: "#f8c3a3"
  acento: "#a34a27"
  acento-grande: "#c66a3e"
  tono: "#fdeadf"
  tono-2: "#e3f0f5"
  cielo: "#d3e9f1"
  palabra: "#8dc2d8"
typography:
  titulares: Fredoka
  texto: Nunito
---
# Diseño

**Idea.** Los animales son los protagonistas: salen de su foto, recortados, y se paran delante de letras enormes y círculos. La dirección viene de cuatro referencias elegidas por zandro (PawNest, Pawtify, HAUS y MindWell); se toma su lenguaje, no sus marcas, textos ni fotos.

**Limpio y actual.** Zandro pidió tres veces en un día que se vea más profesional (2026-12-26). La última versión cambia la base: página blanca, fotos sin caja, líneas finas en vez de tarjetas de color, y rectángulos suaves en vez de píldoras. El color queda para pocos paneles por página, y así resaltan las fotos. La cabecera es una barra blanca de lado a lado, pegada arriba, con una línea durazno bajo la página actual: probamos una píldora flotante y zandro prefirió esta. Las sombras son suaves y solo para lo que flota (`--sombra`).

**Logo.** Un cachorro feliz que abraza a un gato serio, y el nombre en letras redondeadas (Fredoka, licencia OFL, convertidas a trazos). `sitio/logo.svg` va sobre fondos claros. `sitio/icono.svg`, solo el cachorro con borde blanco, es para la pestaña del navegador y fondos oscuros.

**Páginas.** Es un sitio de varias páginas, no una página larga: Inicio presenta y dirige; Animales sirve para buscar; Albergues dice quién publica; Cómo adoptar y Ayudar se leen. Cada una resuelve una sola cosa, y la cabecera marca dónde estás.

**Compacto.** Zandro pidió que sea fácil de usar y con secciones más compactas (2026-12-26). Salvo los listados, cada sección cabe entera en una pantalla de computadora: el aire entre secciones es de 36 a 64 px (`--franja`), los titulares llegan a 48 px y lo que se compara va lado a lado, no uno debajo de otro. Lo enorme queda para la portada. No se repite un enlace que ya está a la vista en la cabecera.

**Menú en el celular.** En pantallas de menos de 860 px el menú pasa a una barra blanca fija abajo, de lado a lado, con los mismos cinco destinos, al alcance del pulgar.

**Color.** Colores pastel, por pedido de zandro (2026-12-26): el negro con naranja intenso le pareció demasiado llamativo para una página de adopción, y antes había descartado un verde bosque. El fondo de la página es blanco. El crema (`--papel`) rellena controles y algún panel, y las secciones con color usan un durazno (`--tono`) o un celeste (`--tono-2`) muy claros. En lugar de negro se usa marrón: `--tinta` para las letras y `--oscuro` para los botones. `--vivo`, el durazno del círculo, marca lo elegido (la página actual, la especie) y las flechas, siempre con letra oscura encima. Para letras de color sobre fondo claro se usa `--acento`, o `--acento-grande` desde 24 px. Todo texto cumple 4,5 a 1 (3 a 1 en titulares grandes). La palabra gigante de la portada es decorado y va más clara: lo que dice se repite en el titular. Los nombres de las variables dicen para qué sirve cada color, así que cambiar la paleta es cambiar el bloque del inicio del CSS.

**Franjas.** Las secciones con color son paneles de esquinas redondeadas (`--panel`), del mismo ancho que el resto del contenido. Van pocas por página, y nunca dos seguidas del mismo color.

**Tipografía.** Fredoka, la letra del logo, solo para los titulares; Nunito, en negrita, para los nombres de las tarjetas, y para todo lo demás. Las dos son redondeadas, libres (OFL) y se sirven desde `sitio/tipografia/`. Reemplazan a Archivo gruesa y en mayúsculas porque a zandro le pareció que "quiere vender algo" (2026-12-26). Todo va con mayúscula solo al inicio, los titulares grandes con peso medio (500) y sin juntar las letras.

**Portada de Inicio.** Zandro eligió esta composición frente a un panel naranja y frente a un solo animal en grande: "Adóptame" en celeste de lado a lado, un círculo durazno y tres animales delante. Todo va sobre un escenario celeste (`--cielo`) que termina en curva, y el buscador se apoya en ese borde. Los animales tapan solo la parte baja de las letras, para que la palabra se lea. A la izquierda, el titular con "esperando" en color, la cifra del día y un botón que explica cómo se adopta. El buscador cierra la primera pantalla y es la única entrada al listado: antes había tres que llevaban al mismo sitio. La cifra del día cuenta aparte los avisos de más de seis meses, que están por confirmar: sumarlos prometía animales que quizá ya tienen casa. Al centro va siempre Shaka, porque zandro pidió mantenerlo (2026-12-26); si deja de publicarse, lo reemplaza otro retrato de cerca que cambia cada día (`AL_CENTRO` en `sitio/js/modelo.js`). A los lados, dos animales de cuerpo entero y distinto pelaje, que van cambiando.

**Páginas de búsqueda.** Perros, gatos, cachorros y Lima tienen su página para quien llega desde Google (2026-12-27). Usan el encabezado celeste de Albergues, sin animal, las tarjetas del listado y tres consejos en tarjetas crema. Muestran 24 animales, o 20 cuando entran cinco por línea, para que la última fila quede completa. No tienen preloader: sus animales ya vienen escritos. Se enlazan desde el pie, no desde el menú.

**Pie.** Zandro pidió varias veces mejorarlo (2026-12-26); no lo convencieron las franjas con líneas, ni las dos tarjetas, ni el panel celeste con mascotas, y después preguntó por los colores del bloque marrón, que pesaba mucho en una web pastel. Ahora es durazno claro (`--tono`) con esquinas redondeadas arriba y letras marrones. A la izquierda, la marca y el siguiente paso con su botón: ver animales o, si la persona ya está en el listado, cómo adoptar. A la derecha, tres columnas: las secciones, búsquedas y quiénes publican, con la cantidad del día. Lo único oscuro es la base, con el crédito. En el celular se quitan las secciones, porque ya están en la barra de abajo.

**Crédito.** Zandro quiere que se note que la web fue creada por [toca.pe](https://toca.pe/): cierra el pie en todas las páginas, con el nombre en blanco y en grande. A su lado van la fecha de los datos y de quién son las fotos. El botón de volver arriba se retira al llegar al pie, para no tapar nada.

**Animales.** Zandro pidió que sea más interactiva y fácil de usar (2026-12-26). Se puede empezar de tres maneras, de la más rápida a la más precisa:

- **Búsquedas rápidas.** Bajo el título, seis botones con la cara de un animal (la ciudad con más animales, cachorros, mayores, pequeños, grandes y la segunda ciudad). Cada uno dice cuántos hay. Son para empezar: con algún filtro puesto se retiran, porque la barra ya dice qué está elegido.
- **Barra de filtros.** Una barra que acompaña al bajar: Todos, Perros y Gatos a la vista, y edad, tamaño, sexo, ciudad y quién publica en desplegables. El botón muestra lo elegido, en oscuro. Se abre uno por vez, sobre el listado, sin mover la página. Reemplaza al panel del costado, que le quitaba una columna a las fotos. Por debajo de 960 px, lo que no es la especie sube en un panel desde abajo, junto con el orden. Ahí no hay "Cualquiera": tocar otra vez lo elegido lo quita. "Publicado por" empieza plegado.
- **Buscador**, por nombre, ciudad o carácter.

El resultado se dice en una frase ("12 perras pequeñas en Lima"), con "Quitar filtros" al lado. Se ve de dos formas: "Todos juntos", el listado por tandas de filas completas con "Ver más", o "Uno a uno", una carta grande con lo que el animal cuenta de sí. Se pasa al siguiente con las flechas, el teclado o deslizando la carta, y detrás asoman los que siguen. Deslizar solo avanza o retrocede: no descarta ni guarda a nadie. La forma de ver y los filtros quedan en la dirección, para compartirla o volver.

Debajo de esa frase van las aclaraciones, cada una con su botón al lado: cuántos avisos tienen más de seis meses y cuántos no tienen fecha ("Ocultar los antiguos") y cuántos animales quedan fuera porque nadie publicó el dato pedido ("Incluirlos"). Los incluidos van después de los que cumplen, con un letrero celeste. Si una palabra no da resultados, se proponen búsquedas que hoy sí tienen animales.

Los avisos de más de seis meses quedan siempre al final, tras un letrero amarillo claro (`--aviso`) con un calendario. Ese color solo marca lo que conviene leer antes de seguir. El corazón guarda animales en el navegador de la persona, sin cuenta; si uno guardado deja de publicarse, se avisa. La lista de guardados se puede compartir por WhatsApp, porque adoptar se decide en familia. Si aún no hay ninguno, la página propone a cinco animales (cuatro en el celular) en vez de quedar vacía.

**¿A quién buscas?** En Inicio, cinco grupos con foto (cachorros, adultos, mayores, gatos y Lima) cambian a los animales de debajo: uno en grande, con su silueta, sus datos y lo que cuenta de sí, y los demás en las tarjetas del listado. El elegido se llena de marrón. Un enlace lleva a todos los de ese grupo. Cambian cada día, son solo de albergues y se evita mostrar juntos a hermanos casi idénticos (`algunos` en `sitio/js/modelo.js`).

**Así se adopta.** En Inicio, tres pasos numerados con su dibujo, en columnas separadas por líneas; uno debajo de otro en el celular.

**Encabezados.** Albergues abre con un panel bajo: a la izquierda el nombre de la página, para qué sirve y enlaces a cada parte de la página; a la derecha, un círculo y un animal, que lleva a su ficha. El contenido empieza en la primera pantalla.

**Albergues.** En Inicio, una lista de tres por línea (una en el celular) con la cara de un animal, el nombre y cuántos tienen. Wukta lleva una huella en lugar de foto y dice que son avisos de personas. En su página, tarjetas de tres por línea: arriba una foto grande y dos chicas, después quién es, y al pie sus dos enlaces. Los avisos de personas (Wukta) van después de los albergues. El sitio que solo se enlaza (Patitas Felices) va al final, en una tarjeta baja.

**Cómo adoptar.** Zandro pidió rehacerla pensando en UI y UX (2026-12-26). Ya no es una página para leer sino una guía que se sigue: se elige un animal del día y ese animal acompaña los cuatro pasos. En computadora queda fijo al costado, en un panel durazno, con el avance (1 Elige, 2 Revisa, 3 Escribe, 4 Conoce); en tablet y celular va arriba y el avance se vuelve una barra que acompaña al bajar. Quien llega desde una ficha ("Cómo adoptar a Gloria") empieza con ese animal y el paso 1 cumplido; si no, con el último que abrió. Paso 1: especie y edad, cuatro fotos y "Mostrar otros"; si la persona tiene guardados, también puede elegir entre ellos. Paso 2: cuatro cosas por conversar en casa, que se marcan. Paso 3, en el único panel celeste: qué preguntar y el mensaje con el nombre del animal, tal como se copiará, con el enlace para que sepan de quién se habla. Paso 4: la visita y los primeros días. Al final, las dudas. Cada paso cumplido se marca en el avance. Nada se guarda ni se envía.

**Ayudar.** Usa la portada de Inicio, un poco más baja: "Ayúdalos" detrás de tres animales y, donde va el buscador, cuatro accesos (compartir, apadrinar, donar, dar tu tiempo). Debajo, cinco animales con la misma tarjeta del listado y un botón para enviarlos por WhatsApp; luego las tres formas lado a lado, con foto y una lista de quién recibe, para qué y cuánto; al final, qué revisar antes de aportar. Todo queda a la vista. Zandro descartó dos versiones anteriores (2026-12-26): la de pestañas y la de cuatro paneles de color que se abrían. Los montos salen de las páginas de cada organización y están escritos en `ayudar.html` con la fecha en que se vieron: al cambiarlos, cambia también la fecha. Los números de cuenta y de Yape no se copian aquí, porque una copia vieja mandaría el dinero a otro lado.

**Vista previa al compartir.** `sitio/compartir.png` (1200 x 630) usa solo la marca, sin fotos de los albergues.

**Dudas comunes.** Eran desplegables y zandro pidió rediseñarlas (2026-12-26): las respuestas miden una o dos líneas, y esconderlas dejaba huecos. Ahora están todas a la vista: la que más confunde, en un panel celeste grande con el perro y el gato del logo, y las otras cuatro en tarjetas crema. Si algún día vuelve a haber desplegables, uno abierto a la vez y sin mover la página.

**Siluetas.** `recolector/recortes.py` las crea con el programa libre rembg y descarta las que salen incompletas, con más de una figura o con el borde borroso. Solo de albergues, nunca de avisos de particulares (Wukta). Si un animal no tiene silueta, se muestra su foto completa. Las que pasan el filtro y aun así se ven mal (con un pedazo del fondo, una mano o una parte cortada) se anotan en `RECORTES_MALOS`, en `sitio/js/modelo.js`. En los encabezados salen solo retratos de cerca y de pelaje claro, para que se distingan de las letras oscuras. Cambian cada día. En la ficha se ve siempre la foto original, con la firma de quien la tomó.

**El arco.** La media luna de la portada se repite detrás de cada animal recortado: en los encabezados y en el animal destacado de Inicio. No se usa para fotos ni botones.

**Tarjeta de animal.** Sin caja: la foto redondeada y el texto debajo. Una línea casi invisible marca el borde de la foto, porque varias tienen fondo blanco. La edad va sobre la foto, porque es lo primero que se compara; debajo, el nombre, el sexo y el tamaño en una línea, y quién lo publica. Es un enlace a la ficha: un toque la abre encima, y también se puede abrir en otra pestaña. En la ficha, edad, tamaño, sexo y ciudad van en casillas, una al lado de la otra.

**Formas.** Cinco radios, al inicio del CSS: paneles de 20 a 30 px, tarjetas de 20 y 16, controles de 12 y detalles de 8. Los botones son rectángulos suaves con la flecha al lado del texto. Solo son redondos el corazón y las flechas sueltas sobre fotos. Los albergues y los pasos van en tarjetas de borde fino; las demás listas se separan con líneas.

**Ventanas.** La ficha y los filtros comparten el mismo fondo oscuro desenfocado, las esquinas de los paneles, botón de cerrar arriba a la derecha y botones de acción siempre a la vista abajo. Solo se desliza el texto, entre la barra y los botones, con una barra delgada separada del borde. En la ficha, la foto va en su propio marco y la ventana toma su forma: se ve entera, con la firma de quien la tomó, y si sobra espacio lo llena la misma foto desenfocada. Al bajar, el nombre pasa a la barra. En el celular, al deslizar la foto se pasa al siguiente animal.

**Preloader.** Sobre el celeste de la portada, el perro y el gato del logo se asoman delante del mismo sol durazno que acompaña a los animales. Un anillo alrededor marca el avance real: datos leídos y página dibujada. Al completarse, los dos se esconden y la página se abre desde ese círculo. Zandro pidió mejorarlo (2026-12-26); antes eran huellas sobre fondo blanco y una cortina. Aparece al llegar al sitio y al recargar; no entre una página y otra. Se ve al menos 0,9 segundos, lo que tardan el perro y el gato en asomarse. Eran 1,4 hasta la auditoría del 2026-12-27, y en un celular lento lo principal de Inicio tardaba más de 4 segundos en verse. Al principio se iba apenas cargaba la página y, con buena conexión, el perro y el gato no llegaban a salir, así que zandro volvió a pedir un preloader (2026-12-27). No espera a las fotos, porque la web le había parecido lenta (2026-12-26), y a los 3 segundos se abre aunque algo no responda. No sale si la persona pidió menos movimiento o ahorrar datos.

**Desplazamiento.** La rueda del mouse mueve la página con inercia (`sitio/js/rueda.js`): cada muesca suma distancia y se recorre frenando, también dentro de la ficha y de los filtros. El panel táctil, el dedo, el teclado y la barra conservan su movimiento normal, y si alguno interviene, toma el control.

**Al bajar.** Cada cosa llega a su manera y una sola vez: los títulos salen de su línea, las fotos se destapan de abajo hacia arriba, las filas suben y los animales se asoman. Pasada una pantalla aparece el botón para volver arriba, con un anillo que marca cuánto va de la página.

**Al pasar el cursor.** Todo lo que se puede tocar responde, y despacio: zandro pidió que ningún efecto se sienta rápido. Los colores tardan 0,45 s, lo que se mueve 0,75 s y las fotos 1,1 s, con una curva que arranca y termina suave (`--calma`). Los tiempos están juntos al inicio del CSS; no se escriben otros sueltos. El relleno sube desde abajo y cubre el botón; una línea oscura sigue al cursor por el menú; la tarjeta sube y muestra dos líneas de su descripción. Los animales recortados siguen un poco al cursor. Lo elegido se desliza de una opción a otra.

**Movimiento.** Al entrar a Inicio suben la palabra, el círculo y los animales. Entre páginas el contenido se funde y la cabecera se queda quieta. La foto elegida crece hasta la ficha, y el siguiente animal entra desde el lado hacia el que se avanza. En pantallas táctiles no se pierde nada, y todo se desactiva, también la inercia, si la persona pide menos movimiento.

**Fotos.** Se guardan en WebP, en dos tamaños: 480 px para el listado y 960 px para la ficha. Pesan 43 % menos que en JPEG y se ven igual. Si una no llega, se busca su dirección nueva y, si tampoco, queda una huella sobre fondo claro: nunca el cuadro roto del navegador. Las fotos que son afiches, con texto y teléfonos encima, se cambian por una huella y "Ver afiche" en todo el sitio, y se ven enteras solo en la ficha.

**Accesibilidad.** En pantallas táctiles lo que se toca mide al menos 44 px de alto, y el texto más chico, 14 px, salvo el menú de abajo y el número de guardados. Cada enlace y control tiene nombre también cuando en el celular solo se ve su icono o su palabra corta. Para revisarlo, axe-core en las seis páginas, la ficha y el panel de filtros.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original; su botón dice a quién se va a ver y en qué sitio ("Ver a Crazy en WUF"), con el icono de salida y una línea que explica qué se hace allí. Callejeritos sin hogar no tiene una página por animal: su botón dice "Ir a la lista" y la línea, a quién buscar en ella. Lo que se envía por WhatsApp lleva primero a la ficha de esta web y después a la publicación original. Lo que la fuente no publica se dice en una línea ("Voz Animal no indica su ciudad"), sin recuadros vacíos, y al filtrar se avisa cuántos animales quedan fuera por no indicar ese dato. Los avisos de más de seis meses van al final, con su mes sobre la foto y un aviso amarillo bajo el nombre en la ficha. Un aviso sin fecha nunca se presenta como vigente: la ficha lo dice en un recuadro neutro y las notas del listado lo cuentan aparte. Si el texto habla de un cachorro pero la fecha de nacimiento dice que ya es adulto, la edad queda "Por confirmar" y el aviso cuenta como antiguo. Cómo se adopta en cada sitio está en `sitio/js/vista/fuentes.js`, comprobado en sus propias páginas; no se escribe ahí nada que el sitio no diga. Si un sitio no respondió en la última lectura, se avisa en el pie y en Albergues. Las cifras se cuentan en los datos del día; no se inventan cifras, testimonios ni requisitos.

**Tamaños.** Cada tramo aprovecha su pantalla; no es la misma página encogida. Los cortes por ancho van en `em`: quien agranda la letra del navegador recibe el diseño que le alcanza, en lugar de textos encimados.

- **Más de 1700 px:** crecen juntos el ancho útil (`--tope`), la letra y los botones. Por eso las medidas de los controles van en `rem`.
- **Menos de 1180 px:** la cabecera deja de mostrar el buscador. El corazón lleva la palabra "Guardados" siempre que cabe.
- **Menos de 1080 px:** los albergues van de dos en dos.
- **Menos de 960 px:** los filtros pasan a un panel que sube desde abajo, con Todos, Perros y Gatos siempre a la vista. Las búsquedas rápidas se deslizan de lado y van sin foto, para que los animales se vean en la primera pantalla.
- **Menos de 860 px (tablet en vertical):** menú abajo, portada en columna con el titular a la izquierda y la cifra del día a la derecha, ficha como hoja centrada y cada paso con su dibujo al lado.
- **Menos de 700 px:** las secciones pasan a una columna y las fotos del listado a dos.
- **Menos de 520 px (celular):** ficha a pantalla completa y especies con el número en un segundo renglón, para que quepan las cuatro.
- **Celular acostado (menos de 520 px de alto):** el menú vuelve a la cabecera, en una sola línea, porque dos barras ocupaban un tercio de la pantalla.

En la portada los animales toman el alto que sobra (`--resto` es lo que ocupa todo lo demás), para que el botón de buscar se vea sin bajar aunque la barra del navegador reste espacio. Los titulares tienen un tope según el ancho de la pantalla, para que ninguna palabra se corte, tampoco con letra al doble.
