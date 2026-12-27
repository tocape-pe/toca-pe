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
export const NADA = { ...NINGUNO, guardados: '', orden: '', ver: '' };

const form = $('filtros'), barra = $('grupos');
const ANCHA = matchMedia('(min-width:961px)'); // con los filtros en la barra
const radios = campo => [...form.elements].filter(e => e.type === 'radio' && (campo ? e.name === campo : e.name in GRUPOS));
let omitidos = [];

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
}

// Un filtro abierto a la vez: al abrir uno se cierra el anterior.
function desplegar(filtro) {
  for (const f of barra.children) {
    f.classList.toggle('abierto', f === filtro);
    f.firstElementChild.ariaExpanded = f === filtro;
  }
  filtro?.querySelector('input:checked').focus({ preventScroll: true });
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

// Búsquedas que se hacen en un toque, cada una con la foto de un animal que la cumple. Tocar otra vez la quita.
// contar y ejemplo reciben (campo, valor) y respetan los demás filtros puestos.
let ATAJOS = [];
export function ponerAtajos(ciudades, accion) {
  ATAJOS = [['edad', 'menos-1', 'Cachorros'], ['edad', '8-mas', 'Mayores'], ['tamano', 'pequeño', 'Pequeños'], ['tamano', 'grande', 'Grandes'],
    ...ciudades.map(c => ['ciudad', c, `En ${c}`])];
  $('atajos').replaceChildren(...ATAJOS.map(([campo, valor, texto]) => {
    const li = nodo('li'), boton = botonNuevo('', 'atajo', () => {
      ponerFiltros({ [campo]: boton.ariaPressed === 'true' ? '' : valor });
      accion();
    }), letrero = nodo('span');
    letrero.append(nodo('b', texto), nodo('small'));
    boton.append(nodo('span', '', 'cara'), letrero);
    li.append(boton);
    return li;
  }));
}
function mostrarAtajos(filtros, contar, ejemplo) {
  for (const [i, [campo, valor]] of ATAJOS.entries()) {
    const boton = $('atajos').children[i].firstElementChild, [cara, letrero] = boton.children;
    const n = contar(campo, valor), animal = ejemplo(campo, valor);
    boton.ariaPressed = filtros[campo] === valor;
    boton.disabled = !n && filtros[campo] !== valor;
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
    ponerFiltros(NINGUNO);
    accion();
    barra.querySelector('input').focus();
  });
  $('quitar-todos').addEventListener('click', () => poner(NINGUNO));
  $('sin-datos').addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (boton) poner(omitidos.find(o => o.campo === boton.dataset.campo).filtros);
  });
  for (const zona of [$('vacio'), $('elegidos')]) {
    zona.addEventListener('click', e => {
      const boton = e.target.closest('button');
      if (boton) poner(boton.dataset.campo ? { [boton.dataset.campo]: boton.dataset.valor } : NINGUNO);
    });
  }
}

export function alPedirMas(accion) {
  $('mas').querySelector('button').addEventListener('click', accion);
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

function botonDeFiltro(texto, campo, valor, clase) {
  const boton = botonNuevo(texto, clase);
  Object.assign(boton.dataset, { campo, valor });
  return boton;
}

function separador(n) {
  const li = nodo('li', '', 'separador');
  li.append(nodo('h3', n === 1 ? '1 aviso de más de seis meses' : `${n} avisos de más de seis meses`),
    nodo('p', 'Siguen publicados, pero algunos animales quizá ya encontraron hogar. Pregunta primero si siguen disponibles.'));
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

// Las tarjetas de una tanda a otra, con el aviso donde empiezan los más antiguos.
function tarjetas(animales, desde, hasta) {
  const antiguos = animales.filter(a => a.antiguo).length;
  return animales.slice(desde, hasta)
    .flatMap((a, i) => antiguos && desde + i === animales.length - antiguos ? [separador(antiguos), tarjeta(a)] : tarjeta(a));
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

export function sumarTanda(animales, tandas) {
  const nuevas = tarjetas(animales, (tandas - 1) * porTanda, tandas * porTanda);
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
// sinIndicar: por cada dato pedido, cuántos quedan fuera porque su fuente no lo publica.
export function mostrarLista(animales, total, { tandas, contar, ejemplo, sinIndicar, sugeridos }) {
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
  mostrarAtajos(f, contar, ejemplo);
  $('activos').textContent = activos.filter(c => c !== 'q' && c !== 'especie').length || '';
  $('cuenta').textContent = !n ? f.guardados && !activos.length ? 'Tus guardados' : 'Sin resultados'
    : activos.length || f.guardados ? frase(n, f) : `${cuantos(total)} buscan casa`;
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
  document.querySelector('.orden').hidden = $('vistas').hidden = n < 2;
  $('lista').hidden = uno;
  $('baraja').hidden = !uno;
  $('ver-panel').textContent = n ? `Ver ${cuantos(n)}` : 'Ningún animal coincide';
  // Lo elegido se ve, y se quita, justo encima de la lista.
  $('elegidos').replaceChildren(...activos.filter(c => c !== 'especie').map(c => {
    const b = botonDeFiltro(nombre(c), c, '', 'elegido');
    b.ariaLabel = `Quitar ${nombre(c)}`;
    return b;
  }));
  omitidos = sinIndicar;
  $('sin-datos').replaceChildren(...omitidos.map(({ campo, cuantos: otros }) => {
    const p = nodo('p', `${otros === 1 ? '1 animal más no indica' : `${otros} animales más no indican`} su ${DATOS[campo]} y podría${otros === 1 ? '' : 'n'} encajar contigo. `);
    const b = botonDeFiltro(otros === 1 ? 'Verlo' : 'Verlos', campo, 'sin-dato', 'enlace');
    b.ariaLabel = `${b.textContent}: no ${otros === 1 ? 'indica' : 'indican'} su ${DATOS[campo]}`;
    p.append(b);
    return p;
  }));

  $('lista').removeAttribute('aria-busy');
  $('lista').replaceChildren(...tarjetas(animales, 0, tandas * porTanda));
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
    .map(([c, quedan]) => botonDeFiltro(`Quitar ${nombre(c)} (${cuantos(quedan)})`, c, '', 'boton claro'));
  $('vacio').replaceChildren(nodo('h3', 'Ningún animal cumple todo a la vez'),
    nodo('p', salidas.length > 1 ? 'Quita uno de estos filtros para volver a ver animales.' : 'Prueba con otra palabra o quita los filtros.'),
    ...(salidas.length > 1 ? salidas : []), botonNuevo('Quitar todos los filtros', 'boton primario'));
}

// Con el panel de filtros abierto, el tabulador da la vuelta dentro de él.
form.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !form.matches(':popover-open')) return;
  const paradas = [...form.querySelectorAll('button, input:checked')].filter(p => p.checkVisibility());
  const orilla = paradas.at(e.shiftKey ? 0 : -1);
  if (document.activeElement !== orilla) return;
  e.preventDefault();
  paradas.at(e.shiftKey ? -1 : 0).focus();
});
// Si la ventana se agranda con el panel abierto, los filtros vuelven a su lugar.
ANCHA.addEventListener('change', () => { desplegar(null); if (ANCHA.matches && form.matches(':popover-open')) form.hidePopover(); });
