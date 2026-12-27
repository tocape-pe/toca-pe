// Vista: "Uno a uno". Se conoce a un animal por vez y se pasa al siguiente con los botones,
// las flechas del teclado o deslizando la tarjeta con el dedo o el mouse.
import { $, mayus, nodo, botonNuevo, foto, icono, flecha, extracto, antiguedad, rasgosDe, corazonDe, abrir } from './piezas.js';

const caja = $('baraja'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
const SUAVE = 'cubic-bezier(.16,1,.3,1)';
let animales = [], puesto = 0;

const mazo = nodo('div', '', 'mazo'), cuenta = nodo('p', '', 'b-cuenta');
cuenta.setAttribute('role', 'status');
const paso = (clase, dibujo, texto, cuanto) => {
  const b = botonNuevo('', `icono ${clase}`, () => pasar(cuanto));
  b.append(icono(dibujo).firstChild);
  b.ariaLabel = texto;
  return b;
};
const antes = paso('b-antes', 'm14.5 5-7 7 7 7', 'Animal anterior', -1), luego = paso('b-luego', 'm9.5 5 7 7-7 7', 'Animal siguiente', 1);
const mandos = nodo('div', '', 'mandos');
mandos.append(antes, cuenta, luego);
caja.append(mazo, mandos);

function carta(animal) {
  const e = nodo('article', '', 'carta'), marco = nodo('div', '', 'c-foto'), texto = nodo('div', '', 'c-texto'), rasgos = nodo('p', '', 'rasgos');
  const imagen = foto(animal, { grande: true, pronto: true });
  imagen.draggable = false;
  if (animal.foto) imagen.alt = `Foto de ${animal.nombre}`;
  marco.append(imagen);
  rasgos.append(...[animal.edad?.texto, ...rasgosDe(animal).split(', '), animal.ciudad].filter(Boolean).map(r => nodo('span', mayus(r))));
  const ver = botonNuevo('', 'boton primario', () => abrir(animal, e));
  ver.append(nodo('span', 'Ver su ficha'), flecha());
  texto.append(nodo('h3', animal.nombre), rasgos);
  if (animal.antiguo) texto.append(nodo('p', `${antiguedad(animal)}. Quizá ya encontró hogar.`, 'c-aviso'));
  texto.append(nodo('p', extracto(animal.descripcion || `${animal.fuente} no publicó una descripción.`, 280), 'c-historia'), nodo('p', `Publicado por ${animal.fuente}`, 'c-fuente'), ver);
  e.append(marco, texto, corazonDe(animal));
  return e;
}

// El texto termina en una línea entera, con puntos suspensivos, sea cual sea el alto de la carta.
const medida = new ResizeObserver(([{ target }]) => {
  const historia = target.querySelector('.c-historia');
  historia.style.webkitLineClamp = '';
  const renglones = Math.floor(historia.clientHeight / parseFloat(getComputedStyle(historia).lineHeight) + .05);
  if (historia.scrollHeight > historia.clientHeight + 2) historia.style.webkitLineClamp = Math.max(1, renglones);
});

function dibujar() {
  const actual = carta(animales[puesto]);
  // Detrás asoman los dos que siguen, para que se note que hay más.
  const detras = [2, 1].map(n => {
    const e = nodo('div', '', `detras d${n}`);
    if (animales[puesto + n]) e.append(foto(animales[puesto + n], { pronto: true }));
    else e.hidden = true;
    return e;
  });
  mazo.replaceChildren(...detras, actual);
  medida.disconnect();
  medida.observe(actual);
  cuenta.textContent = `${puesto + 1} de ${animales.length}`;
  antes.disabled = !puesto;
  luego.disabled = puesto >= animales.length - 1;
  // La foto grande del que sigue se trae antes, para no esperar al pasar.
  const sigue = animales[puesto + 1];
  if (sigue?.foto_grande) new Image().src = sigue.foto_grande;
  return actual;
}

// La carta sale hacia un lado y la nueva sube desde atrás; al volver, entra desde donde se fue.
function pasar(cuanto, desde = 'none') {
  if (!animales[puesto + cuanto]) return;
  const vieja = mazo.querySelector('.carta'), foco = vieja.contains(document.activeElement);
  puesto += cuanto;
  const nueva = dibujar();
  if (foco) nueva.querySelector('.boton').focus({ preventScroll: true });
  if (quieto.matches) return;
  if (cuanto > 0) {
    vieja.inert = true;
    vieja.ariaHidden = 'true';
    vieja.classList.add('se-va');
    mazo.append(vieja);
    vieja.animate([{ transform: desde, opacity: 1 }, { transform: 'translateX(-115%) rotate(-7deg)', opacity: 0 }], { duration: 620, easing: SUAVE, fill: 'forwards' })
      .finished.finally(() => vieja.remove());
    nueva.animate([{ transform: 'translateY(16px) scale(.96)' }, { transform: 'none' }], { duration: 620, easing: SUAVE });
  } else {
    nueva.animate([{ transform: 'translateX(-115%) rotate(-7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: SUAVE });
  }
}

caja.addEventListener('keydown', e => {
  const cuanto = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!cuanto) return;
  e.preventDefault();
  pasar(cuanto);
});

// Arrastrar: la carta sigue al dedo y, si se la lleva lejos, pasa.
let agarre = null;
const quedo = x => `translateX(${x}px) rotate(${x / 40}deg)`;
mazo.addEventListener('pointerdown', e => {
  const actual = e.target.closest('.carta:not(.se-va)');
  if (!actual || e.button || e.target.closest('button')) return;
  agarre = { actual, x: e.clientX, id: e.pointerId, va: 0 };
});
mazo.addEventListener('pointermove', e => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const va = e.clientX - agarre.x;
  if (!agarre.va && Math.abs(va) < 8) return;
  if (!agarre.va) agarre.actual.setPointerCapture(e.pointerId);
  // En los extremos cede poco: no hay a dónde ir.
  agarre.va = animales[puesto + (va < 0 ? 1 : -1)] ? va : va / 5;
  agarre.actual.style.transform = quedo(agarre.va);
});
function soltar(e) {
  if (!agarre || e.pointerId !== agarre.id) return;
  const { actual, va } = agarre;
  agarre = null;
  actual.style.transform = '';
  if (e.type === 'pointerup' && Math.abs(va) > 80 && animales[puesto + (va < 0 ? 1 : -1)]) pasar(va < 0 ? 1 : -1, quedo(va));
  else if (va && !quieto.matches) actual.animate([{ transform: quedo(va) }, { transform: 'none' }], { duration: 420, easing: SUAVE });
}
mazo.addEventListener('pointerup', soltar);
mazo.addEventListener('pointercancel', soltar);

// Al cambiar los filtros empieza de nuevo; si la lista es la misma, se queda donde estaba.
export function mostrarBaraja(lista) {
  const igual = lista.length === animales.length && lista.every((a, i) => a === animales[i]);
  animales = lista;
  if (!lista.length) mazo.replaceChildren();
  if (!lista.length || igual && mazo.firstChild) return;
  puesto = 0;
  dibujar();
}
