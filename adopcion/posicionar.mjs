// Prepara la carpeta que se publica para los buscadores (Google, Bing), justo antes de publicar:
//
//     node posicionar.mjs publicado
//
// - Escribe en las páginas de búsqueda (perros, gatos, cachorros, Lima) las tarjetas del día,
//   para que un buscador las lea sin ejecutar la página.
// - Escribe la cabecera y el pie en todas las páginas, para que el menú funcione aunque no cargue JavaScript.
// - Escribe los animales de la portada de Inicio y de Ayudar dentro de <noscript>: solo se ven, y solo se descargan,
//   si no hay JavaScript. Cada uno lleva a su publicación, porque la ficha sí lo necesita.
// - Aligera animales.json: la web muestra una foto por animal, así que de las demás solo guarda cuántas son.
// - Crea sitemap.xml y robots.txt.
// - Aparta en avisos/ las fotos de avisos de particulares, y pide a los buscadores no leer esa carpeta:
//   algunas son afiches con el teléfono de una persona.
//
// Usa el mismo modelo que la web, así que filtra y calcula las edades igual.
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { Animales } from './sitio/js/modelo.js';
import { edadDe, letreroDe, mayus, rasgosDe, textosDeGrupo } from './sitio/js/vista/piezas.js';

const DIRECCION = 'https://adopcion.toca.pe/';
const APARTE = 'avisos';
const POR_PAGINA = 24;

const seguro = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Las mismas partes que tarjeta() en sitio/js/vista/piezas.js, que la reemplaza al cargar la página.
function tarjeta(a, i) {
  const foto = a.afiche ? '<span class="sinfoto">Ver afiche</span>' : `<img src="${seguro(a.foto)}" alt=""${i > 3 ? ' loading="lazy"' : ''}>`;
  const edad = edadDe(a) ? `<span class="edad">${seguro(edadDe(a))}</span>` : '', antiguo = a.antiguo ? `<span class="antiguo">${seguro(letreroDe(a))}</span>` : '';
  const ciudad = a.ciudad ? `<span class="ciudad">${seguro(a.ciudad)}</span>` : '';
  return `<li class="animal" data-id="${seguro(a.id)}"><a class="tarjeta" href="animales.html#${seguro(new URLSearchParams({ animal: a.id }))}">`
    + `<span class="pie"><b>${seguro(a.nombre)}</b><span class="datos">${seguro(mayus(rasgosDe(a)) || 'Sexo y tamaño sin indicar')}</span>`
    + `<span class="origen"><span>${seguro(a.fuente)}</span>${ciudad}</span></span><span class="marco">${foto}${edad}${antiguo}</span></a></li>`;
}

const figura = a => `<li><a class="figura" href="${seguro(a.url)}"><img src="${seguro(a.recorte?.foto || a.foto_grande || a.foto)}" alt=""${a.recorte ? '' : ' class="sin-recorte"'}><b>${seguro(a.nombre)}</b></a></li>`;
const conSiluetas = (html, animales) => html.replace(/<ul id="siluetas"/, vacia =>
  `<noscript><ul id="siluetas" aria-label="Algunos de los animales en adopción">${animales.map(figura).join('')}</ul></noscript>${vacia}`);

function apartarFotos(carpeta, animales) {
  mkdirSync(join(carpeta, APARTE), { recursive: true });
  for (const a of animales.filter(a => a.fuente === 'Wukta')) {
    for (const campo of ['foto', 'foto_grande']) {
      if (!a[campo]?.startsWith('fotos/')) continue;
      const nueva = `${APARTE}/${basename(a[campo])}`;
      // Dos avisos pueden compartir la misma foto.
      if (!existsSync(join(carpeta, nueva))) renameSync(join(carpeta, a[campo]), join(carpeta, nueva));
      a[campo] = nueva;
    }
  }
}

// La cabecera y el pie salen de partes.js, igual que en el navegador, pero con lo mínimo que ese archivo necesita.
function partesDe(pagina, codigo) {
  const clases = {};
  runInNewContext(codigo, {
    document: { documentElement: { dataset: { pagina }, classList: { add() {} } }, querySelector() {}, addEventListener() {} },
    location: { hash: '', search: '' }, URLSearchParams,
    customElements: { define: (nombre, clase) => { clases[nombre] = clase; } },
    HTMLElement: class { hasAttribute() { return false; } },
    HTMLScriptElement: {}, addEventListener() {},
  });
  return nombre => {
    const parte = new clases[nombre]();
    parte.connectedCallback();
    return parte.innerHTML;
  };
}
function conPartes(html, codigo) {
  const de = partesDe(html.match(/data-pagina="([^"]+)"/)[1], codigo);
  return html.replace(/<(sitio-cabecera|sitio-pie)><\/\1>/g, (_, nombre) => `<${nombre} puesta>${de(nombre)}</${nombre}>`);
}

const carpeta = process.argv[2];
if (!carpeta) throw new Error('Falta la carpeta: node posicionar.mjs publicado');

const archivo = join(carpeta, 'animales.json'), datos = JSON.parse(readFileSync(archivo, 'utf8'));
apartarFotos(carpeta, datos.animales);
for (const a of datos.animales) {
  a.cuantas_fotos = a.fotos.length;
  delete a.fotos;
}
const texto = JSON.stringify(datos);
writeFileSync(archivo, texto);

const modelo = new Animales();
await modelo.cargar(`data:application/json,${encodeURIComponent(texto)}`);

// El archivo google….html solo le demuestra a Google Search Console de quién es la web: no es una página.
const codigo = readFileSync(join(carpeta, 'js', 'partes.js'), 'utf8');
for (const pagina of readdirSync(carpeta).filter(f => f.endsWith('.html') && !f.startsWith('google'))) {
  const ruta = join(carpeta, pagina);
  writeFileSync(ruta, conPartes(readFileSync(ruta, 'utf8'), codigo));
}
const { portada, ayuda } = modelo.destacados();
for (const [pagina, animales] of [['index.html', portada], ['ayudar.html', ayuda]]) {
  const ruta = join(carpeta, pagina);
  writeFileSync(ruta, conSiluetas(readFileSync(ruta, 'utf8'), animales));
}
const conDatosDelDia = new Set(['index.html', 'animales.html', 'albergues.html']), direcciones = [];
for (const pagina of readdirSync(carpeta).filter(f => f.endsWith('.html') && f !== '404.html' && !f.startsWith('google')).sort()) {
  const ruta = join(carpeta, pagina), html = readFileSync(ruta, 'utf8');
  const [lista, filtro] = html.match(/<ul class="tarjetas" id="grupo" data-filtro="([^"]+)">/) || [];
  if (lista) {
    const pedido = Object.fromEntries(new URLSearchParams(filtro)), animales = modelo.paraBuscadores(pedido, POR_PAGINA);
    // Una página sin nadie no le sirve a quien llega desde Google: ese día no se anuncia.
    if (!animales.length) {
      writeFileSync(ruta, html.replace('</head>', '<meta name="robots" content="noindex">\n</head>'));
      continue;
    }
    const hay = modelo.filtrar(pedido);
    let completa = html.replace(lista, () => lista + animales.map(tarjeta).join(''));
    for (const [id, texto] of Object.entries(textosDeGrupo(hay.length, hay.filter(a => a.antiguo).length))) {
      completa = completa.replace(new RegExp(`(id="${id}">)[^<]*`), (_, antes) => antes + seguro(texto));
    }
    writeFileSync(ruta, completa);
    conDatosDelDia.add(pagina);
  }
  const fecha = conDatosDelDia.has(pagina) ? `<lastmod>${datos.actualizado}</lastmod>` : '';
  direcciones.push(`  <url><loc>${DIRECCION}${pagina === 'index.html' ? '' : pagina}</loc>${fecha}</url>`);
}

writeFileSync(join(carpeta, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${direcciones.join('\n')}\n</urlset>\n`);
writeFileSync(join(carpeta, 'robots.txt'), `User-agent: *\nDisallow: /${APARTE}/\n\nSitemap: ${DIRECCION}sitemap.xml\n`);
console.log(`Buscadores: ${direcciones.length} páginas en el sitemap, fotos de particulares en ${APARTE}/`);
