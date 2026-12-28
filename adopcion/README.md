# Animales en adopción

Reúne perros y gatos en adopción en Perú y los muestra en un sitio web con buscador y filtros. No usa base de datos: todo queda en un archivo JSON.

| Fuente | Cómo se lee | Qué se toma |
|---|---|---|
| [WUF](https://www.wuf.pe/adoptawuf) | Scraping | Los que figuran como disponibles |
| [Voz Animal](https://www.vozanimalperu.com/adopta) | Scraping | Todo su listado |
| [Ángeles Peludos](https://angelespeludos.org/peludos/) | Scraping | Todo su listado |
| [Fundación Vako](https://www.fundacionvako.com/adopciones) (Trujillo) | Scraping | Todo su listado |
| [Callejeritos sin hogar](https://callejeritossinhogar.com/adopta/) | Scraping | Todo su listado: solo nombre y foto |
| [Wukta](https://wukta.com/adopta/) | API | Avisos de Perú "en adopción", del último año |

Si una fuente falla, se conservan sus datos anteriores y las demás se actualizan igual.

## Usarlo en tu computadora

Necesitas Python 3.

```
pip install -r requirements.txt
python actualizar.py
python -m http.server -d sitio
```

Luego abre http://localhost:8000. La lectura tarda unos minutos, porque hace pausas para no cargar los sitios. WUF limita los pedidos: cada vez se lee su listado completo, pero solo 40 fichas (primero las nuevas). Las demás conservan sus datos, o se muestran con nombre y foto hasta que les toque.

Las siluetas recortadas de la portada y el reconocimiento de afiches (fotos con texto y teléfonos encima, que en el listado se cambian por una huella) son opcionales. Para tenerlos, instala también `pip install -r requirements-recortes.txt` (la primera vez descarga un modelo de unos 180 MB). Sin ellas la página muestra las fotos completas. Se intentan hasta 60 por vez, así que van aumentando cada día.

## Páginas

| Página | Para qué sirve |
|---|---|
| `index.html` | Inicio: presenta el sitio y empieza la búsqueda |
| `animales.html` | Buscar y filtrar entre todos los animales |
| `albergues.html` | Quién publica y cuántos animales tiene |
| `como-adoptar.html` | Guía en cuatro pasos con un animal elegido, y dudas |
| `ayudar.html` | Compartir a un animal, apadrinar, donar o dar tiempo. Los montos están escritos ahí, con la fecha en que se vieron |
| `perros-en-adopcion.html`, `gatos-en-adopcion.html`, `cachorros-en-adopcion.html`, `adopcion-en-lima.html` | Para quien llega desde un buscador: hasta 24 animales de ese grupo, consejos y enlace al listado completo |
| `404.html` | Dirección que no existe |

**Buscadores.** Al publicar, `posicionar.mjs` escribe los animales del día en esas cuatro páginas, y la cabecera y el pie en todas, para que el menú funcione aunque no cargue JavaScript. De paso aligera `animales.json` y crea `sitemap.xml` y `robots.txt`. También mueve las fotos de avisos de particulares (Wukta) a `avisos/`, una carpeta que `robots.txt` pide no leer, porque algunas muestran teléfonos personales. Para sumar otra página de este tipo, copia una, cambia sus textos y su `data-filtro`, y enlázala en el pie (`sitio/js/partes.js`). El archivo `sitio/google3e67aa4e8ac2c93b.html` le demuestra a Google Search Console de quién es la web: no lo borres. Toda página nueva necesita su propio `title`, `description` y `canonical`.

Al publicar, `direcciones.py` quita el `.html` de los enlaces: `animales.html` se ve como https://adopcion.toca.pe/animales. En `sitio/` escribe los enlaces con `.html`, como siempre, para poder probar en tu computadora. Las direcciones antiguas con `.html` siguen funcionando.

Al publicar, `versionar.py` agrega una versión a los enlaces de estilos y programas. Así, quien ya había visitado la web no recibe la página nueva con los estilos viejos que guardó su navegador.

La cabecera, el pie, la ficha del animal y el preloader son iguales en todas, así que están una sola vez, en `sitio/js/partes.js`. El animal del encabezado de Albergues también empieza ahí: desde la segunda página que se visita, su foto ya está descargada y aparece junto con la página. Para agregar una página, copia una de las que ya existen, súmala a `SECCIONES` en ese archivo y, si necesita datos, dale una función en `paginas`, dentro de `sitio/js/controlador.js`.

## Organización (MVC)

| Parte | Lectura de datos (Python) | Página (JavaScript) |
|---|---|---|
| Modelo | `recolector/modelo.py`: guarda el JSON y las fotos; `recolector/recortes.py`: crea las siluetas; `recolector/afiches.py`: reconoce los afiches | `sitio/js/modelo.js`: carga y filtra los animales |
| Vista | No tiene: su salida es `sitio/animales.json` | Las páginas `sitio/*.html`, `sitio/css/estilos.css`, `sitio/js/partes.js`, `sitio/js/vista/`, `sitio/js/efectos.js` y `sitio/js/rueda.js` (el desplazamiento suave) |
| Controlador | `recolector/controlador.py` | `sitio/js/controlador.js` |

`recolector/fuentes/` tiene un archivo por sitio y `recolector/cliente.py` hace las descargas. Para sumar un sitio, crea su archivo y agrégalo a `FUENTES` en `recolector/fuentes/__init__.py`. Escribe también quién es y cómo se adopta allí en `sitio/js/vista/fuentes.js`. Si un sitio no responde, se conservan sus animales anteriores y `animales.json` lo anota en `sin_respuesta`.

**Para cambiar el diseño** basta con editar `sitio/css/estilos.css` y las páginas. Los colores están juntos al inicio del CSS. Conserva los `id` y los `data-` del HTML, porque los archivos de `sitio/js/vista/` los usan. Las reglas visuales están en `DESIGN.md`.

Los filtros y la ficha abierta quedan en la dirección de la página, así que se puede copiar el enlace a una búsqueda o a un animal, y el botón Atrás deshace el último filtro o cierra el panel de filtros. Los animales guardados con el corazón quedan solo en el navegador de cada persona (`sitio/js/guardados.js`): no hay cuentas ni base de datos.

## GitHub Pages

`.github/workflows/pagina.yml` lee las fuentes cada día a las 5:42 a. m. (hora de Lima) y publica la página. También la publica cuando subes cambios a `main`, reutilizando los datos del día.

La dirección es https://adopcion.toca.pe/. El dominio se configura en **Settings > Pages > Custom domain** y su registro (CNAME `adopcion` hacia `zandrfox7.github.io`) está en el DNS de toca.pe, en Netlify. La dirección anterior de github.io redirige sola.

Para activarlo: **Settings > Pages > Source > GitHub Actions**. Luego, en **Actions**, ejecuta "Actualizar y publicar la página" con **Run workflow**. Con GitHub Free el repositorio debe ser público.

Los datos y las fotos no se guardan en el repositorio, porque cambian a diario y pertenecen a los albergues, a sus fotógrafos y a quienes publican. Pide permiso antes de difundir la página.
