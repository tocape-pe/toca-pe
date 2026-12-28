// Vista: lo que se repite en todas las páginas (cabecera, pie, ficha y preloader).
// Se carga antes que el contenido, para que aparezca junto con la página y no salte después.
(() => {
  const raiz = document.documentElement, pagina = raiz.dataset.pagina;

  // Quien llega por un enlace antiguo con .html ve la dirección limpia. En tu computadora no cambia (direcciones.py).
  const oficial = document.querySelector('link[rel="canonical"]');
  if (oficial && location.pathname.endsWith('.html')) {
    const limpia = new URL(oficial.href).pathname;
    if (!limpia.endsWith('.html')) history.replaceState(history.state, '', limpia + location.search + location.hash);
  }

  // Enlaces compartidos cuando todo estaba en una sola página.
  if (pagina === 'inicio') {
    const nueva = { '#animales': 'animales.html', '#como-adoptar': 'como-adoptar.html', '#ayudar': 'ayudar.html' }[location.hash];
    const busqueda = [...new URLSearchParams(location.search).keys()].some(c => ['q', 'especie', 'edad', 'tamano', 'sexo', 'ciudad', 'fuente', 'guardados'].includes(c));
    if (nueva) location.replace(nueva);
    else if (busqueda || location.hash.startsWith('#animal=')) location.replace(`animales.html${location.search}${location.hash}`);
  }

  const svg = dibujo => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dibujo}"/></svg>`;
  const X = svg('m6 6 12 12M18 6 6 18'), LUPA = svg('M4.500 11a6.500 6.500 0 1 0 13 0 6.500 6.500 0 1 0-13 0M16 16l4.500 4.500');
  const CORAZON = svg('M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10Z');
  // Cuántos animales tiene guardados (guardados.js), para que la cabecera llegue completa.
  let cuantosGuardados = 0;
  try {
    cuantosGuardados = Object.keys(JSON.parse(localStorage.getItem('guardados')) || {}).length;
  } catch { /* sin almacenamiento no hay guardados */ }
  // [página, dirección, nombre, nombre corto para la barra del celular, icono]
  const SECCIONES = [
    ['inicio', './', 'Inicio', 'Inicio', 'M3.500 11 12 4l8.500 7M6 9.500V20h12V9.500M10 20v-5.500h4V20'],
    ['animales', 'animales.html', 'Animales', 'Animales', 'M12 12.500c-2.800 0-5.200 2.600-5.200 4.900 0 1.600 1.200 2.600 2.700 2.600 1 0 1.600-.4 2.500-.4s1.500.4 2.500.4c1.500 0 2.700-1 2.700-2.600 0-2.300-2.400-4.900-5.200-4.900ZM3 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0M7.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M13.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M17.600 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0'],
    ['como-adoptar', 'como-adoptar.html', 'Cómo adoptar', 'Guía', 'M9 4h6v3H9zM15 5.500h3.500V20h-13V5.500H9M8.800 12.500l2 2 4.200-4.500'],
    ['albergues', 'albergues.html', 'Albergues', 'Albergues', 'M4 20V9.500L12 4l8 5.500V20zM12 17s-3.500-2-3.500-4.500a1.900 1.900 0 0 1 3.500-1 1.900 1.900 0 0 1 3.500 1C15.500 15 12 17 12 17Z'],
    ['ayudar', 'ayudar.html', 'Ayudar', 'Ayudar', 'M3 12.500h3v8H3zM6 13.500h3.500l3.500 1.800c1.500.8 1 2.700-.700 2.700H9.500M13.500 17l5.200-2.600c1.900-.9 3.100 1.300 1.500 2.500L14.500 21H9l-3-1M14 10.500s-3.700-2-3.700-4.700A1.950 1.950 0 0 1 14 5a1.950 1.950 0 0 1 3.700.8c0 2.700-3.700 4.700-3.700 4.700Z'],
  ];
  const marca = '<a class="marca" href="./"><img src="logo.svg" alt="Animales en adopción, ir al inicio" width="215" height="54"></a>';

  const CABECERA = `<a class="saltar" href="#contenido">Ir al contenido</a>
<header id="cabecera">${marca}
  <nav id="menu" aria-label="Principal">${SECCIONES.map(([id, url, nombre, corto, dibujo]) =>
    `<a href="${url}"${id === pagina ? ' aria-current="page"' : ''}>${svg(dibujo)}<span class="largo">${nombre}</span><span class="corto">${corto}</span></a>`).join('')}</nav>
  <div class="a-mano">${pagina === 'animales' ? '' : `<form class="busqueda" action="animales.html" role="search"><label><span class="oculto">Buscar animales</span>${LUPA}<input type="search" name="q" placeholder="Nombre o ciudad" autocomplete="off"></label></form>`}
    <a class="icono" id="favoritos" href="animales.html?guardados=si"${cuantosGuardados ? ` data-hay="${cuantosGuardados}"` : ''} aria-label="Guardados: ${cuantosGuardados}">${CORAZON}<span>Guardados</span></a></div>
</header>`;

  const FICHA = `<dialog id="ficha" aria-labelledby="d-nombre">
  <div class="d-barra">
    <button type="button" class="icono" id="anterior" aria-label="Animal anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg></button>
    <button type="button" class="icono" id="siguiente" aria-label="Animal siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg></button>
    <p><span id="d-puesto"></span><b id="d-corto" aria-hidden="true"></b></p>
    <button type="button" class="icono guardar" id="d-guardar" aria-pressed="false">${CORAZON}</button>
    <button type="button" class="icono" id="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="d-foto"><img id="d-fondo" alt=""><img id="d-foto" alt=""><p id="d-sinfoto" hidden>Sin foto</p></div>
  <div class="d-cuerpo desliza">
    <h2 id="d-nombre" tabindex="-1"></h2>
    <p id="d-origen"></p>
    <p id="d-aviso"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.500h16V20H4zM4 11h16M8.500 4v4M15.500 4v4"/></svg><span></span></p>
    <dl id="d-claves"></dl>
    <p id="d-falta"></p>
    <p id="d-texto"></p>
    <a id="d-fotos" target="_blank" rel="noopener"></a>
    <div id="d-mas"><h3>Más datos</h3><dl id="d-datos"></dl></div>
    <div class="preguntas"><h3>Pregunta antes de decidir</h3>
      <ul>
        <li>¿Sigue disponible?</li>
        <li>¿Qué requisitos piden para adoptar?</li>
        <li>¿Cómo se lleva con niños y con otros animales?</li>
      </ul><button type="button" class="boton claro" id="d-copiar" aria-live="polite"><span>Copiar un mensaje con estas preguntas</span></button>
      <p id="d-como"></p>
      <a class="enlace" id="d-guia" href="como-adoptar.html"></a></div>
    <div id="d-otros"><h3>También podrían encajar contigo</h3><ul id="parecidos"></ul></div>
  </div>
  <div class="d-acciones">
    <p id="d-salida"></p>
    <a class="boton primario" id="d-url" target="_blank" rel="noopener" aria-describedby="d-salida"><span></span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5h6v6M19 5l-9 9M17 14v5H5V7h5"/></svg></i></a>
    <a class="boton claro" id="d-compartir" target="_blank" rel="noopener" aria-label="Compartir por WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m-4 4 4-4 4 4M5 12v8h14v-8"/></svg><span>Compartir</span></a>
  </div>
</dialog>`;

  // El perro y el gato del logo. La cabeza, el brazo y los ojos se mueven desde el CSS.
  const PERSONAJES = `<svg viewBox="-10 -4 172 164" aria-hidden="true"><mask id="c-r"><path fill="#fff" d="M-20-30H190V140H-20Z"/><g transform="translate(-1 -3) rotate(9 50 60)" stroke="#000" stroke-width="8" stroke-linejoin="round"><path d="M50 16C72 16 86 31 86 53 86 75 71 88 50 88S14 75 14 53C14 31 28 16 50 16Z"/><path d="M69 19C76 12 89 14 94 25 99 37 98 52 92 59 88 63 82 61 80 55 78 46 76 35 66 26 64 24 66 21 69 19Z"/></g></mask><g><g class="c-gato"><path fill="#4a3932" d="M118 78C140 78 152 96 154 124V160H82V124C84 96 96 78 118 78Z"/></g><g class="c-perro"><path fill="#f0935f" d="M48 76C72 76 84 94 86 124V160H6V124C8 94 22 76 48 76Z"/><path fill="#fff1e4" d="M46 98C57 98 64 108 64 124V160H28V124C28 108 35 98 46 98Z"/></g><g mask="url(#c-r)"><g class="c-gato"><g transform="translate(74 13) rotate(7 50 56) scale(.92)"><g fill="#4a3932"><path stroke="#4a3932" stroke-width="7" stroke-linejoin="round" d="M17 50 19 17 40 28Z"/><path stroke="#4a3932" stroke-width="7" stroke-linejoin="round" d="M83 50 81 17 60 28Z"/><path d="M50 23C73 23 88 36 88 56 88 76 72 88 50 88S12 76 12 56C12 36 27 23 50 23Z"/></g><path fill="#f7bd9c" stroke="#f7bd9c" stroke-width="3" stroke-linejoin="round" d="M23 34 24 23.5 32 28.5ZM77 34 76 23.5 68 28.5Z"/><g class="c-ojos"><path fill="#fff" d="M22 51H44C44 59 39 63 33 63S22 59 22 51Z"/><path fill="#4a3932" d="M24.5 51H36.5C36.5 57 34 60.5 30.5 60.5S24.5 57 24.5 51Z"/><circle cx="28.5" cy="54.3" r="1.5" fill="#fff"/><path fill="#fff" d="M56 51H78C78 59 73 63 67 63S56 59 56 51Z"/><path fill="#4a3932" d="M58.5 51H70.5C70.5 57 68 60.5 64.5 60.5S58.5 57 58.5 51Z"/><circle cx="62.5" cy="54.3" r="1.5" fill="#fff"/></g><path d="M22 50.5H44M56 50.5H78" stroke="#8a7468" stroke-width="3" stroke-linecap="round"/><ellipse cx="22" cy="68" rx="5" ry="3.4" fill="#e77f4a"/><ellipse cx="78" cy="68" rx="5" ry="3.4" fill="#e77f4a"/><path fill="#f7bd9c" d="M45 65.5C45 64 47 63.5 50 63.5S55 64 55 65.5C55 67.7 51.8 69.8 50 69.8S45 67.7 45 65.5Z"/><path d="M44 74.5Q47 72.5 50 73.5 53 72.5 56 74.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M8 62 17 63.5M7 71 16.5 70M92 62 83 63.5M93 71 83.5 70" stroke="#b09d92" stroke-width="1.5" stroke-linecap="round"/></g></g></g><g class="c-perro"><g class="c-brazo"><path d="M80 101C100 113 124 114 142 103" fill="none" stroke="#f0935f" stroke-width="17" stroke-linecap="round"/><path d="M139 99 144 104M133 103 137 109" stroke="#4a3932" stroke-width="2" stroke-linecap="round"/></g><g class="c-cabeza"><g transform="translate(-1 -3) rotate(9 50 60)"><g fill="#f0935f"><path d="M50 16C72 16 86 31 86 53 86 75 71 88 50 88S14 75 14 53C14 31 28 16 50 16Z"/></g><path fill="#fff1e4" d="M57 38C62 31 74 31 80 39 86 48 84 62 78 68 72 72 64 66 60 60 55 53 54 45 57 38Z"/><path fill="#fff1e4" d="M50 53C54 53 56 56 60 58.5 66 61.5 69 66 69 71.5 69 81 60 87.5 50 87.5S31 81 31 71.5C31 66 34 61.5 40 58.5 44 56 46 53 50 53Z"/><path fill="#4a3932"  d="M31 19C24 12 11 14 6 25 1 37 2 52 8 59 12 63 18 61 20 55 22 46 24 35 34 26 36 24 34 21 31 19Z"/><path fill="#4a3932"  d="M69 19C76 12 89 14 94 25 99 37 98 52 92 59 88 63 82 61 80 55 78 46 76 35 66 26 64 24 66 21 69 19Z"/><path d="M27.5 51Q34.5 40.25 41.5 51" fill="none" stroke="#4a3932" stroke-width="3.6" stroke-linecap="round"/><path d="M58.5 51Q65.5 40.25 72.5 51" fill="none" stroke="#4a3932" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="25" cy="62" rx="5" ry="3.6" fill="#f7bd9c"/><ellipse cx="75" cy="62" rx="5" ry="3.6" fill="#f7bd9c"/><path fill="#8a3a2c" d="M37 69.5C42 73 47 73 50 70 53 73 58 73 63 69.5 63.5 79 58 85 50 85S36.5 79 37 69.5Z"/><path fill="#f49a97" d="M50 76C55 76 58 78.5 57.7 81.5 55.5 84 53 85 50 85S44.5 84 42.3 81.5C42 78.5 45 76 50 76Z"/><path d="M36 68.8C41.5 73.8 47.5 73.5 50 69.5 52.5 73.5 58.5 73.8 64 68.8" fill="none" stroke="#4a3932" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/><path fill="#4a3932" d="M41.5 62C41.5 58.7 45.5 57.5 50 57.5S58.5 58.7 58.5 62C58.5 66.3 54 69.7 50 69.7S41.5 66.3 41.5 62Z"/><ellipse cx="47" cy="61" rx="2.5" ry="1.3" fill="#fff" opacity=".85"/></g></g></g></g></svg>`;
  // El pie cierra la página con el siguiente paso (buscar o, si ya está buscando, cómo adoptar) y con quién hizo la web.
  const [pregunta, siguiente, texto] = pagina === 'animales'
    ? ['¿Ya encontraste <em>a alguien?</em>', 'como-adoptar.html', 'Cómo adoptar']
    : ['¿A quién vas a <em>conocer hoy?</em>', 'animales.html', 'Ver animales'];
  const enlaces = lista => lista.map(([url, nombre]) => `<li><a href="${url}">${nombre}</a></li>`).join('');
  const PIE = `<footer>
  <div class="ancho">
    <div class="invita"><a href="./"><img src="logo.svg" alt="Animales en adopción, ir al inicio" width="215" height="54" loading="lazy"></a>
      <h2>${pregunta}</h2>
      <a class="boton primario" href="${siguiente}"><span>${texto}</span><i>${svg('M5 12h14m-6-6 6 6-6 6')}</i></a></div>
    <div class="indice">
      <div><h3>Secciones</h3><ul>${enlaces(SECCIONES.map(([, url, nombre]) => [url, nombre]))}</ul></div>
      <div><h3>Buscar</h3><ul>${enlaces([['perros-en-adopcion.html', 'Perros'], ['gatos-en-adopcion.html', 'Gatos'],
        ['cachorros-en-adopcion.html', 'Cachorros'], ['adopcion-en-lima.html', 'En Lima'], ['animales.html?edad=8-mas', '8 años o más'], ['animales.html?guardados=si', 'Mis guardados']])}</ul></div>
      <div class="publican"><h3>Quiénes publican</h3><ul id="origenes">${enlaces([['albergues.html', 'Albergues y sitios de adopción']])}</ul></div>
    </div>
  </div>
  <div class="base"><div class="ancho">
      <a class="autor" href="https://toca.pe/" target="_blank" rel="noopener"><span>Web creada por</span><b>toca.pe</b><i>${svg('M8 16 17 7M9.500 7H17v7.500')}</i></a>
      <div class="creditos"><p id="fecha">Se actualiza cada día.</p><p id="sin-respuesta" hidden></p><p>Las fotos y los textos pertenecen a quienes los publican.</p></div>
  </div></div>
</footer>
<button type="button" id="subir" aria-label="Volver arriba"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>`;

  const CARGADOR = `<div class="cargador" role="status"><div class="c-escena">
<svg class="c-anillo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.500"/><circle cx="50" cy="50" r="48.500" pathLength="1"/></svg>
<div class="c-sol">${PERSONAJES}</div></div><p>Buscando a quienes te esperan</p></div>`;

  // El preloader sale al llegar al sitio y al recargar. Entre una página y otra no: haría más lento pasear por la web.
  // La página 404 no tiene datos que esperar, y las de búsqueda (grupo) ya traen a sus animales escritos.
  // Tampoco sale si la persona pidió menos movimiento o ahorrar datos: solo la haría esperar.
  const sinPrisa = !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches && !globalThis.navigator?.connection?.saveData;
  let primera = sinPrisa && pagina !== 'perdida' && pagina !== 'grupo';
  try {
    const recarga = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    if (sessionStorage.getItem('visto') && !recarga) primera = false;
    else if (primera) sessionStorage.setItem('visto', '1');
  } catch { /* sin almacenamiento, se muestra siempre */ }
  if (primera) raiz.classList.add('cargando');

  // El controlador avisa con el evento "avance" cuánto va, de 1 a 5, y el anillo lo sigue. Al llegar a 5 la página
  // se abre desde el círculo, pero no antes de SE_VE: con buena conexión todo carga en un instante y el perro y el gato
  // no alcanzarían a verse. A los 3 segundos se abre aunque algo no responda.
  const PASOS = 5, SE_VE = 900;
  function seguirCarga(caja) {
    const inicio = performance.now();
    let retirada = false;
    const abrir = () => {
      caja.classList.add('sale');
      raiz.classList.remove('cargando');
      setTimeout(() => {
        caja.remove();
        document.dispatchEvent(new Event('descubierto'));
      }, 460);
    };
    const retirar = () => {
      if (retirada) return;
      retirada = true;
      setTimeout(abrir, Math.max(0, SE_VE - (performance.now() - inicio)));
    };
    document.addEventListener('avance', e => {
      caja.style.setProperty('--van', e.detail / PASOS);
      if (e.detail === PASOS) retirar();
    });
    setTimeout(retirar, 3000);
  }

  // Si el programa de la página no llega (se cortó internet a medias), se dice y se ofrece intentar otra vez.
  function avisarSinPrograma() {
    document.dispatchEvent(new CustomEvent('avance', { detail: PASOS }));
    const lista = document.getElementById('lista'), aviso = document.getElementById(lista ? 'vacio' : 'fallo');
    if (!aviso || document.body.classList.contains('sin-datos') || lista && !lista.hasAttribute('aria-busy')) return;
    document.body.classList.add('sin-datos');
    lista?.replaceChildren();
    const titulo = document.createElement('h2'), texto = document.createElement('p'), boton = document.createElement('button');
    titulo.textContent = 'No pudimos cargar la página completa';
    texto.textContent = 'Revisa tu conexión a internet y vuelve a intentarlo.';
    Object.assign(boton, { type: 'button', className: 'boton primario', textContent: 'Intentar de nuevo', onclick: () => location.reload() });
    aviso.replaceChildren(titulo, texto, boton);
    aviso.setAttribute('role', 'alert');
    aviso.hidden = false;
  }
  addEventListener('error', e => { if (e.target.type === 'module') avisarSinPrograma(); }, true);
  document.addEventListener('sin-programa', avisarSinPrograma);

  // Al publicar, posicionar.mjs ya escribe la cabecera y el pie en cada página ("puesta"): se ven sin este programa.
  const parte = (nombre, html, alPoner) => customElements.define(nombre, class extends HTMLElement {
    connectedCallback() {
      if (!html || this.hasAttribute('puesta') || this.firstChild) return;
      this.innerHTML = html;
      alPoner?.(this.firstElementChild);
    }
  });
  // El animal del encabezado se elige con los datos del día, que tardan en llegar. Desde la segunda página
  // que se visita ya se sabe quién es (lo anota controlador.js) y aparece junto con el encabezado.
  customElements.define('sitio-compania', class extends HTMLElement {
    connectedCallback() {
      let nota;
      try {
        nota = JSON.parse(localStorage.getItem('compania'));
      } catch { /* sin almacenamiento, lo pone el controlador */ }
      const animal = nota?.dia === Math.floor(Date.now() / 864e5) && nota.animales[pagina];
      if (!animal || this.firstChild) return;
      const boton = document.createElement('button'), img = new Image(), nombre = document.createElement('b');
      Object.assign(boton, { type: 'button', className: 'figura' }).dataset.animal = animal.id;
      Object.assign(img, { className: 'silueta', alt: '', fetchPriority: 'high', src: animal.foto });
      nombre.textContent = `Conoce a ${animal.nombre}`;
      boton.append(img, nombre);
      this.append(boton);
    }
  });
  // La página que se está por abrir se pide desde que el cursor o el dedo se apoya en su enlace.
  // Los navegadores que no conocen estas reglas las ignoran.
  if (HTMLScriptElement.supports?.('speculationrules') && !navigator.connection?.saveData) {
    const reglas = document.createElement('script');
    reglas.type = 'speculationrules';
    reglas.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: './*' }, { not: { selector_matches: '.tarjeta, .grande' } }] }, eagerness: 'moderate' }] });
    document.head.append(reglas);
  }

  parte('sitio-cargador', primera && CARGADOR, seguirCarga);
  parte('sitio-cabecera', CABECERA);
  parte('sitio-pie', PIE);
  parte('sitio-ficha', FICHA);
})();
