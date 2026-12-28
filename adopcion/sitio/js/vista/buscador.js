// Vista: la página Animales, con su barra de filtros y su lista.
import { $, cuantos, nodo, botonNuevo, enlace, foto, icono, tarjeta, listaPorWhatsApp } from './piezas.js';

export const FILTROS = ['q', 'especie', 'edad', 'tamano', 'sexo', 'ciudad', 'fuente'];
const GRUPOS = {
  especie: { titulo: 'Especie', opciones: { '': 'Todos', perro: 'Perros', gato: 'Gatos', 'sin-dato': 'Sin indicar' } },
  edad: { titulo: 'Edad', opciones: { '': 'Cualquiera', 'menos-1': 'Menos de 1 año', '1-7': 'De 1 a 7 años', '8-mas': '8 años o más', 'sin-dato': 'Sin indicar' } },
  tamano: { titulo: 'Tamaño', opciones: { '': 'Cualquiera', pequeño: 'Pequeño', mediano: 'Mediano', grande: 'Grande', 'sin-dato': 'Sin indicar' } },
  sexo: { titulo: 'Sexo', opciones: { '': 'Cualquiera', Hembra: 'Hembra', Macho: 'Macho', 'sin-dato': 'Sin indicar' } },
  ciudad: { titulo: 'Ciudad', opciones: { '': 'Cualquiera' } },
  fuente: { titulo: 'Publicado por', opciones: { '': 'Cualquiera' } },
};
const DATOS = { especie: 'especie', edad: 'edad', tamano: 'tamaño', sexo: 'sexo', ciudad: 'ciudad' };
const DIBUJOS = {
  perro: 'M7.500 6 4 7.500 3.500 13l3-1M16.500 6l3.500 1.500.5 5.500-3-1M7.500 6h9c1 2 1 4 1 6a5.500 7.500 0 0 1-11 0c0-2 0-4 1-6ZM9.700 11.200v.3M14.300 11.200v.3M10.800 15h2.400L12 16.300z',
  gato: 'M5 4v9a7 7 0 0 0 14 0V4l-4 3H9zM9.500 12v.5M14.500 12v.5M12 15.500v.5',
};
// Unos 24 por vez, hasta completar la última fila.
let porTanda = 24;
export function medirTanda() {
  const columnas = getComputedStyle($('lista')).gridTemplateColumns.split(' ').length;
  porTanda = Math.ceil(24 / columnas) * columnas;
  return porTanda;
}
const NINGUNO = Object.fromEntries(FILTROS.map(f => [f, '']));
// Todo lo que la dirección puede traer, vacío.
export const NADA = { ...NINGUNO, guardados: '', recientes: '', incluir: '', orden: '', ver: '' };
// Lo que quita "Quitar filtros".
const LIMPIO = { ...NINGUNO, recientes: '', incluir: '' };

const form = $('filtros'), barra = $('grupos');
const ANCHA = matchMedia('(min-width:60.0625em)'); // con los filtros en la barra
const orden = document.querySelector('.orden');
const radios = campo => [...form.elements].filter(e => e.type === 'radio' && (campo ? e.name === campo : e.name in GRUPOS));

// En el celular, ordenar va dentro del panel de filtros: así entran más animales en la primera pantalla.
function ubicarOrden() {
  if (ANCHA.matches) document.querySelector('.resumen').insertBefore(orden, $('vistas'));
  else form.insertBefore(orden, barra);
}

export function leerFiltros() {
  const datos = new FormData(form);
  return Object.fromEntries(Object.keys(NADA).map(f => [f, datos.get(f) || '']));
}

export function ponerFiltros(valores = {}) {
  for (const f of Object.keys(NADA)) {
    if (valores[f] === undefined) continue;
    if (GRUPOS[f]) {
      for (const r of radios(f)) {
        r.checked = r.value === (valores[f] in GRUPOS[f].opciones ? valores[f] : '');
        // El formulario no cuenta las opciones apagadas, y con los filtros nuevos esta puede tener animales.
        if (r.checked) r.disabled = false;
      }
      continue;
    }
    const campo = form.elements[f];
    campo.value = valores[f];
    if (campo.selectedIndex === -1) campo.value = ''; // un orden que no existe
  }
}

// Dibuja los filtros. Las ciudades y las fuentes dependen de los datos.
// En pantallas anchas cada uno es un botón de la barra que abre sus opciones; en el celular van todos en un panel.
export function mostrarOpciones({ ciudad, fuente }) {
  for (const c of ciudad) GRUPOS.ciudad.opciones[c] = c;
  GRUPOS.ciudad.opciones['sin-dato'] = 'Sin indicar';
  for (const f of fuente) GRUPOS.fuente.opciones[f] = f;
  const [especie, ...otros] = Object.entries(GRUPOS).map(([campo, { titulo, opciones }]) => {
    const deEspecie = campo === 'especie', lista = nodo('fieldset', '', deEspecie ? 'segmento' : 'opciones');
    lista.append(nodo('legend', titulo, deEspecie ? 'oculto' : ''), ...Object.entries(opciones).map(([valor, texto]) => {
      const label = nodo('label'), radio = nodo('input'), caja = nodo('span');
      Object.assign(radio, { type: 'radio', name: campo, value: valor, checked: !valor });
      radio.setAttribute('form', 'filtros');
      if (deEspecie && DIBUJOS[valor]) caja.append(icono(DIBUJOS[valor]).firstChild);
      caja.append(texto, nodo('small'));
      label.append(radio, caja);
      return label;
    }));
    lista.id = `g-${campo}`;
    if (deEspecie) return lista;
    const filtro = nodo('div', '', 'filtro'), boton = botonNuevo('', 'f-boton', () => desplegar(filtro.classList.contains('abierto') ? null : filtro));
    boton.append(nodo('span', titulo), icono('m6 9.500 6 6 6-6'));
    boton.setAttribute('aria-controls', lista.id);
    boton.ariaExpanded = 'false';
    filtro.dataset.campo = campo;
    filtro.append(boton, lista);
    return filtro;
  });
  $('especies').replaceChildren(especie);
  barra.replaceChildren(...otros);
  ubicarOrden();
}

// Un filtro abierto a la vez: al abrir uno se cierra el anterior.
function desplegar(filtro) {
  for (const f of barra.children) {
    f.classList.toggle('abierto', f === filtro);
    f.firstElementChild.ariaExpanded = f === filtro;
  }
  filtro?.querySelector('input:checked').focus({ preventScroll: true });
  if (!ANCHA.matches) filtro?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.filtro')) desplegar(null); });
barra.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.filtro.abierto')) desplegar(null); });
barra.addEventListener('keydown', e => {
  const abierto = barra.querySelector('.abierto');
  if (!abierto || e.key !== 'Escape' && e.key !== 'Enter') return;
  e.preventDefault();
  desplegar(null);
  abierto.firstElementChild.focus();
});
// Con el mouse, elegir cierra. Las flechas del teclado también eligen, pero siguen dentro.
barra.addEventListener('click', e => {
  const abierto = e.target.closest('.filtro.abierto');
  if (!abierto || !e.target.matches('input') || !e.detail) return;
  desplegar(null);
  abierto.firstElementChild.focus({ preventScroll: true });
});

// En el panel no se ve "Cualquiera": tocar de nuevo lo elegido lo quita.
let marcado = null;
barra.addEventListener('pointerdown', e => { marcado = e.target.closest('label')?.querySelector('input:checked') || null; });
barra.addEventListener('click', e => {
  if (ANCHA.matches || e.target !== marcado || !e.target.value) return;
  marcado = null;
  ponerFiltros({ [e.target.name]: '' });
  barra.dispatchEvent(new Event('input', { bubbles: true }));
});

// Búsquedas que se hacen en un toque, cada una con la foto de un animal que la cumple. Son para empezar:
// con algún filtro puesto se retiran, porque la barra ya dice qué está elegido.
// contar y ejemplo reciben (campo, valor).
let ATAJOS = [];
export function ponerAtajos(ciudades, accion) {
  const [primera, ...otras] = ciudades.map(c => ['ciudad', c, `En ${c}`]);
  ATAJOS = [...(primera ? [primera] : []), ['edad', 'menos-1', 'Cachorros'], ['edad', '8-mas', 'Mayores'], ['tamano', 'pequeño', 'Pequeños'], ['tamano', 'grande', 'Grandes'],
    ...otras];
  $('atajos').replaceChildren(...ATAJOS.map(([campo, valor, texto]) => {
    const li = nodo('li'), boton = botonNuevo('', 'atajo', () => {
      ponerFiltros({ [campo]: valor });
      accion();
      $('cuenta').focus({ preventScroll: true });
    }), letrero = nodo('span');
    letrero.append(nodo('b', texto), nodo('small'));
    boton.append(nodo('span', '', 'cara'), letrero);
    li.append(boton);
    return li;
  }));
}
function mostrarAtajos(ver, contar, ejemplo) {
  $('atajos').hidden = !ver;
  if (!ver) return;
  for (const [i, [campo, valor]] of ATAJOS.entries()) {
    const boton = $('atajos').children[i].firstElementChild, [cara, letrero] = boton.children;
    const n = contar(campo, valor), animal = ejemplo(campo, valor);
    boton.disabled = !n;
    letrero.lastChild.textContent = cuantos(n);
    if (cara.dataset.animal === animal?.id) continue;
    cara.dataset.animal = animal?.id || '';
    const dibujo = animal ? foto(animal) : icono(DIBUJOS.perro);
    dibujo.fetchPriority = 'low'; // primero, las fotos del listado
    cara.replaceChildren(dibujo);
  }
}

export function alFiltrar(accion) {
  $('contenido').addEventListener('input', accion);
  form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  // Al cambiar de vista, los resultados suben para que la carta quepa entera.
  $('vistas').addEventListener('change', () => $('resultados').scrollIntoView());
  const poner = valores => { ponerFiltros(valores); accion(); $('cuenta').focus({ preventScroll: true }); };
  // Dentro del panel no se cierra ni se mueve nada: se puede seguir eligiendo.
  $('limpiar').addEventListener('click', () => {
    ponerFiltros(LIMPIO);
    accion();
    barra.querySelector('input').focus();
  });
  $('quitar-todos').addEventListener('click', () => poner(LIMPIO));
  for (const zona of [$('vacio'), $('elegidos'), $('notas')]) {
    zona.addEventListener('click', e => {
      const boton = e.target.closest('button');
      if (boton) poner(JSON.parse(boton.dataset.poner));
    });
  }
}

export function alPedirMas(accion) {
  $('mas').querySelector('button').addEventListener('click', accion);
}

// En pantallas chicas los filtros son un panel. alAbrir y alCerrar dejan que el botón Atrás del celular lo cierre.
export const cerrarPanel = () => { if (form.matches(':popover-open')) form.hidePopover(); };
export const panelAbierto = () => form.matches(':popover-open');
export function seguirPanel(alAbrir, alCerrar) {
  form.addEventListener('beforetoggle', e => (e.newState === 'open' ? alAbrir : alCerrar)());
}

// Quien llega a "Uno a uno" en el celular ve la carta entera, sin tener que bajar.
export function irALaCarta() {
  if (!ANCHA.matches) $('resultados').scrollIntoView({ behavior: 'instant' });
}

// Al filtrar con la lista ya avanzada, vuelve al primer resultado.
export function volverAlInicio() {
  const tope = document.querySelector('.barra').offsetHeight;
  if ($('resultados').getBoundingClientRect().top < tope - 1) $('resultados').scrollIntoView({ behavior: 'instant' });
}

export function mostrarRetirado(si) {
  $('retirado').hidden = !si;
}

export function mostrarFallo(reintentar) {
  document.body.classList.add('sin-datos');
  $('cuenta').textContent = '';
  $('lista').replaceChildren();
  $('lista').removeAttribute('aria-busy');
  $('vacio').replaceChildren(nodo('h3', 'No pudimos cargar los animales'),
    nodo('p', 'Revisa tu conexión a internet y vuelve a intentarlo.'), botonNuevo('Intentar de nuevo', 'boton primario', reintentar));
  $('vacio').hidden = false;
  $('vacio').setAttribute('role', 'alert');
}

// valores: los filtros que cambia ese botón.
function botonDeFiltro(texto, valores, clase) {
  const boton = botonNuevo(texto, clase);
  boton.dataset.poner = JSON.stringify(valores);
  return boton;
}

const o = new Intl.ListFormat('es', { type: 'disjunction' });
const CALENDARIO = 'M4 6.500h16V20H4zM4 11h16M8.500 4v4M15.500 4v4';
const avisos = n => n === 1 ? '1 aviso de más de seis meses' : `${n} avisos de más de seis meses`;
const callan = (n, campos) => `${n === 1 ? 'no indica' : 'no indican'} su ${o.format(campos.map(c => DATOS[c]))}`;

function separador(clase, titulo, texto) {
  const li = nodo('li', '', `separador ${clase}`);
  if (clase === 'viejos') li.append(icono(CALENDARIO));
  li.append(nodo('h3', titulo), nodo('p', texto));
  return li;
}

// Lo que se está viendo, dicho en una frase: "12 perras pequeñas de menos de 1 año en Lima".
function frase(n, f) {
  const uno = n === 1, ella = f.sexo === 'Hembra', numero = t => t + (uno ? '' : 's'), genero = t => numero(ella ? t.replace(/o$/, 'a') : t);
  const especie = { perro: genero('perro'), gato: genero('gato') }[f.especie];
  const partes = [n, especie || (ella ? numero('hembra') : f.sexo === 'Macho' ? numero('macho') : uno ? 'animal' : 'animales')];
  if (especie && f.sexo === 'Macho') partes.push(numero('macho'));
  if (f.tamano && f.tamano !== 'sin-dato') partes.push(genero(f.tamano));
  if (f.guardados) partes.push(genero('guardado'));
  partes.push({ 'menos-1': 'de menos de 1 año', '1-7': 'de 1 a 7 años', '8-mas': 'de 8 años o más' }[f.edad]);
  if (f.ciudad && f.ciudad !== 'sin-dato') partes.push(`en ${f.ciudad}`);
  if (f.fuente) partes.push(`de ${f.fuente}`);
  if (f.q) partes.push(`con “${f.q}”`);
  const callan = Object.keys(DATOS).filter(c => f[c] === 'sin-dato').map(c => DATOS[c]);
  if (callan.length) partes.push(`que no ${uno ? 'indica' : 'indican'} ${new Intl.ListFormat('es').format(callan)}`);
  return partes.filter(Boolean).join(' ');
}

// Las tarjetas de una tanda a otra, con un letrero donde empiezan los que no indican lo pedido y los más antiguos.
// exactos: si se incluyó a quienes no lo indican, los que sí cumplen.
function tarjetas(animales, desde, hasta, exactos) {
  const viejos = animales.findIndex(a => a.antiguo), dudosos = exactos ? animales.findIndex(a => !a.antiguo && !exactos.has(a)) : -1;
  return animales.slice(desde, hasta).flatMap((a, i) => {
    if (desde + i === viejos) {
      return [separador('viejos', avisos(animales.length - viejos),
        'Siguen publicados, pero algunos animales quizá ya encontraron hogar. Pregunta primero si siguen disponibles.'), tarjeta(a)];
    }
    if (desde + i === dudosos) {
      const n = animales.filter(x => !x.antiguo && !exactos.has(x)).length;
      return [separador('dudosos', n === 1 ? '1 animal que podría encajar' : `${n} animales que podrían encajar`, 'Quien los publicó no indica todo lo que buscas. Pregúntale antes de decidir.'), tarjeta(a)];
    }
    return tarjeta(a);
  });
}

// Debajo del título: cuántos avisos son antiguos y cuántos quedan fuera por falta de datos, con su botón al lado.
function mostrarNotas(animales, f, { exactos, sinIndicar, ocultos }) {
  const viejos = animales.filter(a => a.antiguo).length, sinFecha = animales.filter(a => !a.antiguo && !a.publicado).length, n = animales.length, notas = [];
  const nota = (texto, boton, valores, clase = '') => {
    const p = nodo('p', `${texto} `, clase);
    if (boton) p.append(botonDeFiltro(boton, valores, 'enlace'));
    notas.push(p);
  };
  if (ocultos) nota(`No se ${ocultos === 1 ? 'muestra' : 'muestran'} ${avisos(ocultos)}.`, ocultos === 1 ? 'Mostrarlo' : 'Mostrarlos', { recientes: '' });
  else if (viejos && viejos === n) nota(n === 1 ? 'Su aviso tiene más de seis meses.' : 'Todos sus avisos tienen más de seis meses.');
  else if (viejos) {
    nota(`${viejos} de ${n} ${viejos === 1 ? 'tiene un aviso' : 'tienen avisos'} de más de seis meses${sinFecha ? ` y ${sinFecha} sin fecha` : ''}.`,
      viejos === 1 ? 'Ocultar el antiguo' : 'Ocultar los antiguos', { recientes: 'si' });
  } else if (sinFecha) nota(`${sinFecha === n ? n === 1 ? 'Su aviso no tiene' : 'Sus avisos no tienen' : `${sinFecha} de ${n} avisos no tienen`} fecha: pregunta si ${n === 1 ? 'sigue' : 'siguen'} disponible${n === 1 ? '' : 's'}.`);
  const { cuantos: faltan, campos } = sinIndicar;
  if (faltan && exactos) nota(`Se ${faltan === 1 ? 'suma 1 que' : `suman ${faltan} que`} ${callan(faltan, campos)}.`, faltan === 1 ? 'Quitarlo' : 'Quitarlos', { incluir: '' });
  else if (faltan) nota(`${faltan === 1 ? '1 animal más' : `${faltan} animales más`} ${callan(faltan, campos)}.`, faltan === 1 ? 'Incluirlo' : 'Incluirlos', { incluir: 'si' });
  $('notas').replaceChildren(...notas);
}

function mostrarAvance(total, tandas) {
  const vistos = Math.min(total, tandas * porTanda), faltan = total - vistos;
  $('mas').hidden = total <= porTanda;
  $('van').textContent = faltan ? `Estás viendo ${vistos} de ${total}` : `Ya viste los ${total}`;
  Object.assign($('avance'), { max: total, value: vistos });
  const boton = $('mas').querySelector('button');
  boton.hidden = !faltan;
  boton.firstElementChild.textContent = `Ver ${Math.min(porTanda, faltan)} más`;
}

export function sumarTanda(animales, tandas, exactos) {
  const nuevas = tarjetas(animales, (tandas - 1) * porTanda, tandas * porTanda, exactos);
  $('lista').append(...nuevas);
  mostrarAvance(animales.length, tandas);
  $('cuenta-voz').textContent = $('van').textContent;
  // Quien usa el teclado sigue desde el primero que se agregó.
  nuevas.find(li => li.classList.contains('animal')).firstElementChild.focus({ preventScroll: true });
}

// Guardados que su fuente ya retiró: es lo que más interesa saber al volver.
export function mostrarIdos(idos, quitar) {
  $('idos').hidden = !idos.length;
  if (!idos.length) return;
  const nombres = new Intl.ListFormat('es').format(idos.map(i => i.nombre)), uno = idos.length === 1;
  const boton = botonNuevo(uno ? 'Quitar de guardados' : 'Quitarlos de guardados', 'enlace', () => {
    quitar(idos.map(i => i.id));
    $('idos').hidden = true;
    $('cuenta').focus({ preventScroll: true });
  });
  $('idos').replaceChildren(`${nombres} ya no ${uno ? 'está publicado' : 'están publicados'}. Puede que ${uno ? 'haya' : 'hayan'} encontrado hogar. `, boton);
}

// contar(campo, valor) dice cuántos animales quedarían al cambiar solo ese filtro.
// sinIndicar: cuántos quedan fuera porque su fuente no publica lo pedido. ocultos: los avisos antiguos que no se muestran.
export function mostrarLista(animales, { tandas, contar, ejemplo, exactos, sinIndicar, ocultos, sugeridos, ideas }) {
  const f = leerFiltros(), n = animales.length;
  const activos = FILTROS.filter(c => f[c]);
  const nombre = c => c === 'q' ? `“${f.q}”` : f[c] === 'sin-dato' ? `${GRUPOS[c].titulo} sin indicar` : GRUPOS[c].opciones[f[c]];
  for (const radio of radios()) {
    const c = contar(radio.name, radio.value);
    if (radio.value || radio.name === 'especie') radio.nextElementSibling.lastChild.textContent = c;
    radio.disabled = !!radio.value && !c && !radio.checked;
  }
  // Cada filtro de la barra dice qué tiene elegido.
  for (const filtro of barra.children) {
    const c = filtro.dataset.campo, boton = filtro.firstElementChild;
    boton.classList.toggle('puesto', !!f[c]);
    boton.firstElementChild.textContent = f[c] ? nombre(c) : GRUPOS[c].titulo;
    boton.ariaLabel = f[c] ? `${GRUPOS[c].titulo}: ${nombre(c)}` : GRUPOS[c].titulo;
  }
  const filtrada = !!activos.length || !!f.guardados;
  mostrarAtajos(!filtrada, contar, ejemplo);
  $('activos').textContent = activos.filter(c => c !== 'q' && c !== 'especie').length || '';
  $('cuenta').textContent = !n ? f.guardados && !activos.length ? 'Tus guardados' : 'Sin resultados'
    : filtrada ? frase(exactos ? exactos.size : n, f) : cuantos(n);
  mostrarNotas(animales, f, { exactos, sinIndicar, ocultos });
  $('cuenta-voz').textContent = n ? $('cuenta').textContent : 'Ningún animal coincide'; // el título no puede ser a la vez aviso para lectores de pantalla
  $('limpiar').hidden = !activos.length;
  $('quitar-todos').hidden = !activos.length;
  // Sin nadie guardado todavía, los filtros no tienen qué filtrar.
  const sinGuardados = !n && !!f.guardados && !activos.length;
  document.body.classList.toggle('sin-guardados', sinGuardados);
  $('sugeridos').hidden = !sinGuardados;
  $('sugeridos').lastElementChild.replaceChildren(...sinGuardados ? sugeridos().map(a => tarjeta(a)) : []);
  $('enviar-guardados').hidden = !f.guardados || !n;
  if (f.guardados && n) $('enviar-guardados').href = listaPorWhatsApp(animales);
  $('salir-guardados').hidden = !f.guardados || !n && !activos.length;
  const uno = f.ver === 'uno' && n > 0;
  orden.hidden = $('vistas').hidden = n < 2;
  $('lista').hidden = uno;
  $('baraja').hidden = !uno;
  $('ver-panel').textContent = n ? `Ver ${cuantos(n)}` : 'Ningún animal coincide';
  // Lo elegido se ve, y se quita, justo encima de la lista.
  $('elegidos').replaceChildren(...activos.filter(c => c !== 'especie').map(c => {
    const b = botonDeFiltro(nombre(c), { [c]: '' }, 'elegido');
    b.dataset.campo = c;
    b.ariaLabel = `Quitar ${nombre(c)}`;
    return b;
  }));
  $('lista').removeAttribute('aria-busy');
  $('lista').replaceChildren(...tarjetas(animales, 0, tandas * porTanda, exactos));
  mostrarAvance(n, tandas);
  if (uno) $('mas').hidden = true;

  $('vacio').hidden = !!n;
  if (n) return;
  if (sinGuardados) {
    $('vacio').replaceChildren(nodo('h3', 'Aquí estarán los que te gusten'),
      nodo('p', 'Toca el corazón de un animal para guardarlo y compararlo después. Se guarda solo en este navegador.'),
      enlace('Ver todos los animales', 'boton primario', 'animales.html'));
    return;
  }
  const salidas = activos.map(c => [c, contar(c, '')]).filter(([, quedan]) => quedan)
    .map(([c, quedan]) => botonDeFiltro(`Quitar ${nombre(c)} (${cuantos(quedan)})`, { [c]: '' }, 'boton claro'));
  // Una sola palabra sin resultados: no hay filtros que quitar, así que se ofrece por dónde seguir.
  if (activos.length === 1 && f.q && !f.guardados) {
    const caja = nodo('div', '', 'ideas');
    caja.append(...ideas().map(({ texto, filtros }) => botonDeFiltro(texto, { ...LIMPIO, ...filtros }, 'boton claro')));
    $('vacio').replaceChildren(nodo('h3', `No encontramos “${f.q}”`),
      nodo('p', 'Puedes buscar por nombre, ciudad o carácter. Hoy sí hay animales en estas búsquedas:'), caja,
      botonDeFiltro('Ver todos los animales', LIMPIO, 'boton primario'));
    return;
  }
  const ofrecer = activos.length > 1 && salidas.length > 0; // con un solo filtro, quitarlo es quitar todos
  $('vacio').replaceChildren(nodo('h3', 'Ningún animal cumple todo a la vez'),
    nodo('p', ofrecer ? 'Quita uno de estos filtros para volver a ver animales.' : 'Prueba con otra palabra o quita los filtros.'),
    ...(ofrecer ? salidas : []), botonDeFiltro('Quitar todos los filtros', LIMPIO, 'boton primario'));
}

// Con el panel de filtros abierto, el tabulador da la vuelta dentro de él.
form.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !form.matches(':popover-open')) return;
  const paradas = [...form.querySelectorAll('button, select, input:checked')].filter(p => p.checkVisibility());
  const orilla = paradas.at(e.shiftKey ? 0 : -1);
  if (document.activeElement !== orilla) return;
  e.preventDefault();
  paradas.at(e.shiftKey ? -1 : 0).focus();
});
// Si la ventana se agranda con el panel abierto, los filtros vuelven a su lugar.
ANCHA.addEventListener('change', () => { ubicarOrden(); desplegar(null); if (ANCHA.matches && form.matches(':popover-open')) form.hidePopover(); });
