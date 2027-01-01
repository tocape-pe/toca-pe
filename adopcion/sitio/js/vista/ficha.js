// Vista: la ficha de un animal, que se abre encima de cualquier página.
import { comoEscribir } from './fuentes.js';
import { $, mayus, nodo, icono, retrato, antiguedad, edadDe, mesDe, abrir, ponerGuardar, copiar, porWhatsApp, mensajePara, enTexto, cuidarFoto } from './piezas.js';

const CAMPOS = {
  peso: 'Peso', nacimiento: 'Nacimiento', actividad: 'Actividad', salud: 'Salud', vacunas: 'Vacunas',
  esterilizacion: 'Esterilización', personalidad: 'Personalidad', compatibilidad: 'Compatibilidad',
  llegada_albergue: 'Llegó al albergue', aviso: 'Fecha del aviso', mesFoto: 'Fecha de la foto',
};
// Lo primero que se mira en la ficha: título, dato y dibujo de su icono.
const CLAVES = [
  ['Edad', a => a.deCachorro ? 'Por confirmar' : edadDe(a), () => 'M4 6.500h16V20H4zM4 11h16M8.500 4v4M15.500 4v4'],
  ['Tamaño', a => mayus(a.tamano), () => 'M2.500 8h19v8h-19zM7 8v3.500M12 8v4.500M17 8v3.500'],
  ['Sexo', a => a.sexo, a => a.sexo === 'Macho'
    ? 'M4 14.500a5.500 5.500 0 1 0 11 0 5.500 5.500 0 1 0-11 0M13.500 10.500 20 4M15 4h5v5'
    : 'M6.500 9a5.500 5.500 0 1 0 11 0 5.500 5.500 0 1 0-11 0M12 14.500V21M9 18h6'],
  ['Ciudad', a => a.ciudad, () => 'M12 21s-7-5.800-7-11.200a7 7 0 0 1 14 0C19 15.200 12 21 12 21ZM9.500 9.800a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0'],
];
const ficha = $('ficha');
const enLista = new Intl.ListFormat('es', { type: 'disjunction' });
let abierto = null, vecinos = [];

// Primero la foto chica, que ya suele estar cargada, y luego la grande. La ventana toma la forma de
// la foto para mostrarla entera, con la firma de quien la tomó; si sobra espacio, lo llena ella misma.
function ponerFoto(animal) {
  const imagen = $('d-foto'), fondo = $('d-fondo');
  for (const e of [imagen, fondo]) {
    cuidarFoto(e, animal, ['foto', 'foto_grande']);
    e.removeAttribute('src');
    e.hidden = !animal.foto;
  }
  $('d-sinfoto').hidden = !!animal.foto;
  ficha.style.setProperty('--p', animal.proporcion || .8);
  imagen.alt = `Foto de ${animal.nombre}`;
  if (!animal.foto) return;
  imagen.src = fondo.src = animal.foto;
  if (!animal.foto_grande) return;
  const grande = new Image();
  grande.src = animal.foto_grande;
  grande.decode().then(() => { if (abierto === animal) imagen.src = grande.src; }).catch(() => {});
}

function llenarFicha(animal, parecidos) {
  abierto = animal;
  ponerFoto(animal);
  ponerGuardar($('d-guardar'), animal);
  $('d-nombre').textContent = $('d-corto').textContent = animal.nombre;
  // Los nombres largos van en letra más chica, para no partir palabras.
  $('d-nombre').style.setProperty('--largo', Math.max(...animal.nombre.split(/\s+/).map(p => p.length), animal.nombre.length / 2, 5));
  $('d-origen').textContent = `${mayus(animal.especie) || 'Especie sin indicar'}, publicado por ${animal.fuente}`;
  // Quien publica por su cuenta a veces olvida retirar el aviso: mejor decir de cuándo es.
  const { deCachorro } = animal;
  $('d-aviso').hidden = !animal.antiguo && !!animal.publicado;
  $('d-aviso').classList.toggle('sin-fecha', !animal.antiguo);
  $('d-aviso').lastElementChild.textContent = deCachorro
    ? `El aviso parece antiguo: dice que tiene ${deCachorro.meses} meses, pero ${animal.fuente} anota que nació en ${deCachorro.anio}. Pregunta si sigue disponible.`
    : animal.antiguo ? `${antiguedad(animal)}. Tiene más de seis meses: quizá ya encontró hogar.`
      : 'Su aviso no tiene fecha. Pregunta primero si sigue disponible.';
  $('d-claves').replaceChildren(...CLAVES.filter(([, dato]) => dato(animal)).map(([titulo, dato, dibujo]) => {
    const fila = nodo('div');
    const termino = nodo('dt', titulo);
    termino.prepend(icono(dibujo(animal)));
    fila.append(termino, nodo('dd', dato(animal)));
    return fila;
  }));
  const faltan = CLAVES.filter(([, dato]) => !dato(animal)).map(([titulo]) => titulo.toLowerCase());
  $('d-falta').hidden = !faltan.length;
  $('d-falta').textContent = `${animal.fuente} no indica su ${enLista.format(faltan)}.`;
  $('d-texto').textContent = animal.descripcion ||
    `${faltan.length ? 'Tampoco' : `${animal.fuente} no`} publicó una descripción. Pregúntale por su carácter y sus cuidados.`;
  // La fecha de los avisos antiguos ya está arriba, en grande.
  const datos = { ...animal };
  if (animal.publicado && !animal.antiguo) datos[animal.publicado.length === 7 ? 'mesFoto' : 'aviso'] = mesDe(animal.publicado);
  $('d-datos').replaceChildren(...Object.entries(CAMPOS)
    .filter(([campo]) => datos[campo])
    .map(([campo, titulo]) => {
      const fila = nodo('div');
      fila.append(nodo('dt', titulo), nodo('dd', mayus(datos[campo])));
      return fila;
    }));
  $('d-mas').hidden = !$('d-datos').children.length;
  $('d-url').firstElementChild.textContent = animal.enLista ? `Ir a la lista de ${animal.fuente}`
    : `Ver ${animal.particular ? 'aviso' : `a ${animal.nombre}`} en ${animal.fuente}`;
  $('d-salida').textContent = animal.enLista ? `Se abre su lista completa. Busca a ${animal.nombre} allí.` : animal.particular
    ? 'Se abre su aviso. Allí contactas a quien publicó.'
    : 'Se abre su sitio. Allí coordinas la adopción.';
  const original = animal.url.startsWith('https://') ? animal.url : '#', otras = (animal.fotos?.length ?? animal.cuantas_fotos ?? 0) - 1;
  $('d-url').href = $('d-fotos').href = original;
  $('d-fotos').hidden = otras < 1;
  $('d-fotos').textContent = `${otras} ${otras === 1 ? 'foto' : 'fotos'} más en ${animal.fuente}`;
  $('d-como').textContent = comoEscribir(animal);
  $('d-compartir').href = porWhatsApp(animal);
  $('d-guia').href = `como-adoptar.html?${new URLSearchParams({ animal: animal.id })}`;
  $('d-guia').textContent = `Cómo adoptar a ${animal.nombre}`;
  $('d-otros').hidden = !parecidos.length;
  $('parecidos').replaceChildren(...parecidos.map(a => retrato(a)));
  const i = vecinos.indexOf(animal);
  $('d-puesto').textContent = i < 0 ? '' : `${i + 1} de ${vecinos.length}`;
  $('anterior').hidden = $('siguiente').hidden = i < 0;
  $('anterior').disabled = i <= 0;
  $('siguiente').disabled = i >= vecinos.length - 1;
  ficha.classList.remove('baja');
  ficha.scrollTop = $('d-nombre').parentElement.scrollTop = 0;
}

// La foto elegida crece hasta la ficha, en los navegadores que lo permiten.
function conTransicion(imagen, cambio) {
  if (!imagen || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cambio();
    return;
  }
  imagen.style.viewTransitionName = 'foto';
  const t = document.startViewTransition(() => {
    imagen.style.viewTransitionName = '';
    cambio();
    $('d-foto').style.viewTransitionName = 'foto';
  });
  t.ready.catch(() => {});
  t.finished.finally(() => { $('d-foto').style.viewTransitionName = ''; });
}

// Al pasar de un animal a otro, el nuevo entra desde el lado hacia el que se avanza.
function entrar(lado) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const e of [$('d-foto'), $('d-nombre').parentElement]) {
    e.animate([{ opacity: 0, translate: `${lado * 28}px` }, {}], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
}

function vecino(paso) {
  const siguiente = vecinos[vecinos.indexOf(abierto) + paso];
  if (siguiente) abrir(siguiente);
}

// lista: los animales por los que se pasa con anterior y siguiente. Vacía fuera del buscador.
export const ponerVecinos = lista => { vecinos = lista; };

export function mostrarFicha(animal, parecidos, origen) {
  if (ficha.open) {
    const lado = vecinos.indexOf(animal) < vecinos.indexOf(abierto) ? -1 : 1;
    llenarFicha(animal, parecidos);
    $('d-nombre').focus();
    entrar(lado);
    return;
  }
  conTransicion(animal.foto && origen?.querySelector('img'), () => {
    llenarFicha(animal, parecidos);
    ficha.showModal();
    $('d-nombre').focus();
  });
}

export function cerrarFicha() {
  if (ficha.open) ficha.close();
}

export function alCerrarFicha(accion) {
  ficha.addEventListener('close', () => {
    abierto = null;
    // Quien llegó por un enlace a la ficha no tiene una tarjeta a donde volver: sigue en los resultados.
    if (document.activeElement === document.body) $('cuenta')?.focus({ preventScroll: true });
    accion();
  });
}

$('anterior').addEventListener('click', () => vecino(-1));
$('siguiente').addEventListener('click', () => vecino(1));
$('d-copiar').addEventListener('click', e => copiar(
  enTexto(mensajePara(abierto, [...document.querySelectorAll('.preguntas li')].map(li => li.textContent))), e.currentTarget));
$('cerrar').addEventListener('click', () => ficha.close());
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
// Al bajar, el nombre pasa a la barra de la ficha.
new IntersectionObserver(([e]) => ficha.classList.toggle('baja', !e.isIntersecting && ficha.open), { root: ficha, rootMargin: '-64px 0px 0px' })
  .observe($('d-nombre'));
// En pantallas táctiles, deslizar la foto pasa al animal de al lado.
let toque = null;
$('d-foto').parentElement.addEventListener('touchstart', ({ touches: [t, otro] }) => { toque = otro ? null : [t.clientX, t.clientY]; }, { passive: true });
$('d-foto').parentElement.addEventListener('touchend', ({ changedTouches: [t] }) => {
  const x = toque ? t.clientX - toque[0] : 0, y = toque ? t.clientY - toque[1] : 0;
  if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) vecino(x < 0 ? 1 : -1);
});
ficha.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') vecino(-1);
  if (e.key === 'ArrowRight') vecino(1);
});
