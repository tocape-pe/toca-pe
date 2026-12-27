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

Las siluetas recortadas de la portada son opcionales. Para crearlas, instala también `pip install -r requirements-recortes.txt` (la primera vez descarga un modelo de unos 180 MB). Sin ellas la página muestra las fotos completas. Se intentan hasta 60 por vez, así que van aumentando cada día.

## Páginas

| Página | Para qué sirve |
|---|---|
| `index.html` | Inicio: presenta el sitio y empieza la búsqueda |
| `animales.html` | Buscar y filtrar entre todos los animales |
| `albergues.html` | Quién publica y cuántos animales tiene |
| `como-adoptar.html` | Guía en cuatro pasos con un animal elegido, y dudas |
| `ayudar.html` | Compartir a un animal, apadrinar, donar o dar tiempo. Los montos están escritos ahí, con la fecha en que se vieron |
| `404.html` | Dirección que no existe |

Al publicar, `versionar.py` agrega una versión a los enlaces de estilos y programas. Así, quien ya había visitado la web no recibe la página nueva con los estilos viejos que guardó su navegador.

La cabecera, el pie, la ficha del animal y el preloader son iguales en todas, así que están una sola vez, en `sitio/js/partes.js`. El animal del encabezado de Albergues también empieza ahí: desde la segunda página que se visita, su foto ya está descargada y aparece junto con la página. Para agregar una página, copia una de las que ya existen, súmala a `SECCIONES` en ese archivo y, si necesita datos, dale una función en `paginas`, dentro de `sitio/js/controlador.js`.

## Organización (MVC)

| Parte | Lectura de datos (Python) | Página (JavaScript) |
|---|---|---|
| Modelo | `recolector/modelo.py`: guarda el JSON y las fotos; `recolector/recortes.py`: crea las siluetas | `sitio/js/modelo.js`: carga y filtra los animales |
| Vista | No tiene: su salida es `sitio/animales.json` | Las páginas `sitio/*.html`, `sitio/css/estilos.css`, `sitio/js/partes.js`, `sitio/js/vista/`, `sitio/js/efectos.js` y `sitio/js/rueda.js` (el desplazamiento suave) |
| Controlador | `recolector/controlador.py` | `sitio/js/controlador.js` |

`recolector/fuentes/` tiene un archivo por sitio y `recolector/cliente.py` hace las descargas. Para sumar un sitio, crea su archivo y agrégalo a `FUENTES` en `recolector/fuentes/__init__.py`.

**Para cambiar el diseño** basta con editar `sitio/css/estilos.css` y las páginas. Los colores están juntos al inicio del CSS. Conserva los `id` y los `data-` del HTML, porque los archivos de `sitio/js/vista/` los usan. Las reglas visuales están en `DESIGN.md`.

Los filtros y la ficha abierta quedan en la dirección de la página, así que se puede copiar el enlace a una búsqueda o a un animal. Los animales guardados con el corazón quedan solo en el navegador de cada persona (`sitio/js/guardados.js`): no hay cuentas ni base de datos.

## GitHub Pages

`.github/workflows/pagina.yml` lee las fuentes cada día a las 5:42 a. m. (hora de Lima) y publica la página. También la publica cuando subes cambios a `main`, reutilizando los datos del día.

Para activarlo: **Settings > Pages > Source > GitHub Actions**. Luego, en **Actions**, ejecuta "Actualizar y publicar la página" con **Run workflow**. Con GitHub Free el repositorio debe ser público.

Los datos y las fotos no se guardan en el repositorio, porque cambian a diario y pertenecen a los albergues, a sus fotógrafos y a quienes publican. Pide permiso antes de difundir la página.
