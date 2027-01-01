// Vista: piezas que usan varias páginas. No sabe de dónde salen los datos.
export const $ = id => document.getElementById(id);
export const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';
export const cuantos = n => `${n} ${n === 1 ? 'animal' : 'animales'}`;

// Los textos con cifras de las páginas de búsqueda. posicionar.mjs los escribe al publicar, para que los botones
// no cambien de tamaño cuando llegan los datos.
export const textosDeGrupo = (total, antiguos) => ({
  'filtrar-texto': total === 1 ? 'Filtrar la lista' : `Filtrar los ${total}`,
  'ver-texto': `Ver los ${total}`,
  'nota-grupo': antiguos ? `${cuantos(total)} en total. ${antiguos === 1 ? '1 tiene un aviso' : `${antiguos} tienen avisos`} de más de seis meses.` : `${cuantos(total)} en total.`,
});

// Qué hacer al elegir un animal: lo decide el controlador.
let alAbrir = () => {};
export const alElegir = accion => { alAbrir = accion; };
export const abrir = (animal, boton) => alAbrir(animal, boton);

// El corazón que guarda a un animal. Quién está guardado lo sabe el controlador.
let favoritos = { tiene: () => false, alternar() {} };
export const conGuardados = quienes => { favoritos = quienes; };
export function ponerGuardar(boton, animal) {
  boton.dataset.guardar = animal.id;
  boton.ariaLabel = `Guardar a ${animal.nombre}`;
  boton.setAttribute('aria-pressed', favoritos.tiene(animal.id));
  boton.onclick = () => favoritos.alternar(animal);
}
// Un mismo animal puede estar en la lista y en la ficha: sus corazones cambian juntos.
export function mostrarGuardados(cuantosHay) {
  for (const b of document.querySelectorAll('[data-guardar]')) b.setAttribute('aria-pressed', favoritos.tiene(b.dataset.guardar));
  const enlaceArriba = $('favoritos');
  if (cuantosHay) enlaceArriba.dataset.hay = cuantosHay;
  else delete enlaceArriba.dataset.hay;
  enlaceArriba.ariaLabel = `Guardados: ${cuantosHay}`;
}

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
export function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

export function botonNuevo(texto, clase, accion) {
  const b = nodo('button', texto, clase);
  b.type = 'button';
  if (accion) b.addEventListener('click', accion);
  return b;
}

export function enlace(texto, clase, url) {
  const a = nodo('a', texto, clase);
  a.href = url;
  return a;
}

export const HUELLA = 'M12 12.500c-2.800 0-5.200 2.600-5.200 4.900 0 1.600 1.200 2.600 2.700 2.600 1 0 1.600-.4 2.500-.4s1.500.4 2.500.4c1.500 0 2.700-1 2.700-2.600 0-2.300-2.400-4.900-5.200-4.900ZM3 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0M7.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M13.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M17.600 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0';
// Lo que se ve si una foto no llega: una huella en vez del cuadro roto del navegador.
const SIN_FOTO = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 72 72" width="720" height="720"><path fill="#ece3db" d="M-24-24h72v72h-72z"/><path fill="#cbbcaf" d="${HUELLA}"/></svg>`)}`;

// Cada publicación puede borrar o mover fotos, y una página ya abierta sigue pidiendo las de antes.
// Si una falla, se piden los datos nuevos y se prueba otra vez. Cómo pedirlos lo decide el controlador.
let ponerAlDia = async () => {};
export const alPerderFoto = accion => { ponerAlDia = accion; };
const direccionDe = (animal, campo) => campo === 'recorte' ? animal.recorte?.foto : animal[campo];

// campos: los tamaños que sirven en ese lugar, del preferido al último recurso.
export function cuidarFoto(img, animal, campos) {
  const probadas = new Set();
  const revisar = async () => {
    probadas.add(img.getAttribute('src'));
    await ponerAlDia(animal);
    if (img.onerror !== revisar) return; // mientras tanto pasó a mostrar a otro animal
    const campo = campos.find(c => direccionDe(animal, c) && !probadas.has(direccionDe(animal, c)));
    if (img.classList.contains('silueta') && campo !== 'recorte') img.classList.replace('silueta', 'sin-recorte');
    if (!campo) img.onerror = null;
    img.src = campo ? direccionDe(animal, campo) : SIN_FOTO;
  };
  img.onerror = revisar;
}

export function foto(animal, { grande = false, pronto = false } = {}) {
  if (!animal.foto) return nodo('span', 'Sin foto', 'sinfoto');
  // Un afiche se vería cortado y con el teléfono de una persona a la vista: entero, solo en la ficha.
  if (animal.afiche) {
    const aviso = nodo('span', '', 'sinfoto');
    aviso.append(icono(HUELLA), nodo('span', 'Ver afiche'));
    return aviso;
  }
  const img = nodo('img');
  if (!pronto) img.loading = 'lazy';
  img.alt = '';
  cuidarFoto(img, animal, grande ? ['foto_grande', 'foto'] : ['foto']);
  img.src = grande && animal.foto_grande || animal.foto;
  return img;
}

export function icono(dibujo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', dibujo);
  svg.append(path);
  const caja = nodo('i');
  caja.append(svg);
  return caja;
}
export const LUGAR = 'M12 21s-7-5.800-7-11.200a7 7 0 0 1 14 0C19 15.200 12 21 12 21ZM9.500 9.800a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0';
export const flecha = () => icono('M5 12h14m-6-6 6 6-6 6');

// El animal sin fondo. Si no hay recorte, su foto completa: la página nunca depende de ellos.
export function silueta(animal, pronto = false) {
  if (!animal.recorte) {
    const img = foto(animal, { grande: true, pronto });
    img.classList.add('sin-recorte');
    return img;
  }
  const img = nodo('img', '', 'silueta');
  if (pronto) img.fetchPriority = 'high';
  else img.loading = 'lazy';
  img.alt = '';
  cuidarFoto(img, animal, ['recorte', 'foto_grande', 'foto']);
  img.src = animal.recorte.foto;
  return img;
}

// Las primeras frases de su descripción, sin cortar palabras.
export function extracto(texto, largo) {
  const limpio = texto.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/([^\s.,;:!?…])\s*\n+/g, '$1. ').replace(/\s+/g, ' ').trim();
  if (limpio.length <= largo) return limpio;
  const corte = limpio.slice(0, largo), frase = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  return frase > largo * 0.4 ? corte.slice(0, frase + 1) : `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '')}…`;
}

const mesDe = (publicado, month = 'long') => new Date(`${publicado.slice(0, 7)}-15T12:00:00`)
  .toLocaleDateString('es-PE', { month, year: 'numeric' });
// Callejeritos solo permite saber el mes en que se subió la foto.
const tipoDeFecha = ({ publicado }) => publicado.length === 7 ? 'Foto' : 'Aviso';
export const antiguedad = a => a.publicado ? `${tipoDeFecha(a)} de ${mesDe(a.publicado)}` : `Su aviso parece de ${a.deCachorro.anio}`;
// Lo que va sobre la foto: su edad y, si el aviso es antiguo, de cuándo es.
export const edadDe = a => mayus(a.edad?.texto) || (a.deCachorro ? 'Edad por confirmar' : '');
export const letreroDe = a => !a.antiguo ? '' : a.publicado ? `${tipoDeFecha(a)}: ${mesDe(a.publicado, 'short')}` : 'Aviso antiguo';
export { mesDe };

// Copia un texto y lo confirma en el mismo botón.
export async function copiar(texto, boton) {
  const letrero = boton.querySelector('span') || boton, antes = boton.dataset.texto ||= letrero.textContent;
  try {
    await navigator.clipboard.writeText(texto);
    letrero.textContent = 'Copiado, ya puedes pegarlo';
  } catch {
    letrero.textContent = 'No se pudo copiar';
  }
  setTimeout(() => { letrero.textContent = antes; }, 3500);
}

// La ficha en esta web. La dirección sale de la etiqueta canonical, que siempre es la pública.
const fichaDe = ({ id }) => {
  const base = document.querySelector('link[rel=canonical]')?.href || document.baseURI;
  return new URL(`animales.html#${new URLSearchParams({ animal: id })}`, base).href;
};
// Donde quien lo publicó reconoce al animal. Si su sitio solo tiene una lista general, sirve más la ficha de aquí.
const referenciaDe = animal => animal.enLista ? fichaDe(animal) : animal.url;

// La pregunta por vacunas y esterilización, sin pedir lo que su aviso ya cuenta. Vacía si ya cuenta las dos.
export function preguntaDeSalud(a) {
  const dicho = [a.salud, a.vacunas && `vacunas ${a.vacunas}`, a.esterilizacion && `esteriliza ${a.esterilizacion}`, a.descripcion].join(' ');
  const o = a.sexo === 'Hembra' ? 'a' : 'o';
  const faltan = [!/vacun/i.test(dicho) && `vacunad${o}`, !/esteriliz|castrad/i.test(dicho) && `esterilizad${o}`].filter(Boolean);
  return faltan.length ? `¿Está ${faltan.join(' y ')}?` : '';
}

// El mensaje para quien lo publicó, igual en la ficha y en la guía. partes: saludo, preguntas y enlace.
export const mensajePara = (animal, preguntas) => ({
  saludo: `Hola${animal ? `, vi a ${animal.nombre} en ${animal.fuente} y` : ','} me interesa adoptar.${preguntas.length ? ' Quisiera saber:' : ''}`,
  preguntas,
  enlace: animal ? referenciaDe(animal) : '',
});
export const enTexto = ({ saludo, preguntas, enlace: url }) =>
  [saludo, ...preguntas.map(p => `- ${p}`), ...(url ? ['', `Aquí se ve: ${url}`] : [])].join('\n');

// Lo que se envía para que alguien conozca a un animal: solo con los datos que la fuente publica.
function presentacion(animal) {
  const { nombre, edad, ciudad } = animal;
  const datos = [edad && `tiene ${edad.texto.toLowerCase()}`, ciudad && `está en ${ciudad}`].filter(Boolean).join(' y ');
  return `${nombre} busca un hogar.${datos && ` ${mayus(datos)}.`}${animal.antiguo ? ` ${antiguedad(animal)}: hay que preguntar si sigue disponible.` : ''}`;
}
export const porWhatsApp = animal => 'https://wa.me/?text=' + encodeURIComponent(
  `${presentacion(animal)}\n\nMira su ficha: ${fichaDe(animal)}\n\nLo publicó ${animal.fuente}: ${animal.url}`);

// Los guardados, en un solo mensaje para la familia. Hasta 20, para que el enlace no sea larguísimo.
export const listaPorWhatsApp = animales => 'https://wa.me/?text=' + encodeURIComponent([
  animales.length === 1 ? 'Me gustó este animal en adopción:' : 'Me gustaron estos animales en adopción:',
  ...animales.slice(0, 20).map(a => `${a.nombre}, de ${a.fuente}: ${fichaDe(a)}`)].join('\n\n'));

// "hembra, pequeña". La edad va aparte, sobre la foto.
export const rasgosDe = a => [a.sexo, a.sexo === 'Hembra' ? a.tamano?.replace(/o\b/g, 'a') : a.tamano]
  .filter(Boolean).join(', ').toLowerCase();

// Lleva a la ficha. Es un enlace de verdad: se puede abrir en otra pestaña o copiar. Un toque normal la abre aquí mismo.
function haciaFicha(animal, clase) {
  const a = enlace('', clase, `animales.html#${new URLSearchParams({ animal: animal.id })}`);
  a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    abrir(animal, a);
  });
  return a;
}

export function retrato(animal, pronto = true) {
  const li = nodo('li'), boton = botonNuevo('', '', () => abrir(animal, boton));
  const marco = nodo('span', '', 'marco');
  marco.append(foto(animal, { pronto }));
  boton.append(marco, nodo('b', animal.nombre));
  li.append(boton);
  return li;
}

const CORAZON = 'M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10Z';

export function tarjeta(animal) {
  const li = nodo('li', '', 'animal'), boton = haciaFicha(animal, 'tarjeta');
  const marco = nodo('span', '', 'marco'), pie = nodo('span', '', 'pie'), origen = nodo('span', '', 'origen');
  marco.append(foto(animal));
  // Asoma al pasar el cursor: lo que ayuda a decidir si abrir la ficha.
  // El lector de pantalla la salta, para decir primero el nombre: el texto completo está en la ficha.
  const asoma = nodo('span', '', 'asoma');
  asoma.append(nodo('span', extracto(animal.descripcion || 'Sin descripción publicada.', 130)));
  asoma.ariaHidden = 'true';
  marco.append(asoma);
  if (edadDe(animal)) marco.append(nodo('span', edadDe(animal), 'edad'));
  if (animal.antiguo) marco.append(nodo('span', letreroDe(animal), 'antiguo'));
  origen.append(nodo('span', animal.fuente));
  if (animal.ciudad) {
    const ciudad = nodo('span', animal.ciudad, 'ciudad');
    ciudad.prepend(icono(LUGAR));
    origen.append(ciudad);
  }
  pie.append(nodo('b', animal.nombre), nodo('span', mayus(rasgosDe(animal)) || 'Sexo y tamaño sin indicar', 'datos'), origen);
  // El nombre va primero para quien usa lector de pantalla; a la vista, la foto queda arriba (CSS).
  boton.append(pie, marco);
  li.append(boton, corazonDe(animal));
  return li;
}

export function corazonDe(animal) {
  const corazon = botonNuevo('', 'guardar');
  corazon.append(icono(CORAZON).firstChild);
  ponerGuardar(corazon, animal);
  return corazon;
}

// Uno en grande: su silueta y lo primero que cuenta de sí. Abre la misma ficha.
export function protagonista(animal) {
  const li = nodo('li', '', 'animal protagonista'), boton = haciaFicha(animal, 'grande');
  const texto = nodo('span', '', 'presenta'), rasgos = nodo('span', '', 'rasgos');
  rasgos.append(...[animal.edad?.texto, ...rasgosDe(animal).split(', '), animal.ciudad].filter(Boolean).map(r => nodo('span', mayus(r))));
  const ver = nodo('span', '', 'boton primario');
  ver.append(nodo('span', 'Conocer más'), flecha());
  texto.append(nodo('b', animal.nombre), rasgos, nodo('span', extracto(animal.descripcion || '', 150), 'cuenta-de-si'), ver);
  const figura = nodo('span', '', 'retrato');
  figura.append(silueta(animal));
  boton.append(texto, figura);
  li.append(boton, corazonDe(animal));
  return li;
}

// Una silueta con su nombre, que abre la ficha.
export function figura(animal, texto, pronto = false) {
  const boton = botonNuevo('', 'figura', () => abrir(animal, boton));
  boton.append(silueta(animal, pronto), nodo('b', texto));
  return boton;
}
