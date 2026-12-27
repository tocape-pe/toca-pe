// Vista: lo que cambia cada día en Inicio, Albergues, Cómo adoptar y Ayudar.
import { $, mayus, cuantos, nodo, botonNuevo, enlace, icono, flecha, foto, retrato, tarjeta, protagonista, silueta, figura, abrir, copiar, porWhatsApp, LUGAR } from './piezas.js';

// Los grupos que se pueden mirar en Inicio: el filtro que usan y su nombre. El primero empieza elegido.
const GRUPOS = [
  ['edad=menos-1', 'Menos de 1 año'],
  ['edad=1-7', 'De 1 a 7 años'],
  ['edad=8-mas', '8 años o más'],
  ['especie=gato', 'Gatos'],
  ['ciudad=Lima', 'En Lima'],
];

export function mostrarPie(fecha, fuentes) {
  $('fecha').textContent = `Actualizado el ${fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' })}`;
  $('origenes').replaceChildren(...fuentes.map(({ fuente, cuantos: n }) => {
    const li = nodo('li'), a = enlace(fuente, '', deFuente(fuente));
    const total = nodo('small', n);
    total.append(nodo('span', cuantos(n).replace(/^\d+/, ''), 'oculto'));
    a.append(' ', total);
    li.append(a);
    return li;
  }));
}

// Tres siluetas delante de la palabra; la más grande, al centro.
export function mostrarSiluetas(animales) {
  $('siluetas').replaceChildren(...animales.map(a => {
    const li = nodo('li');
    li.append(figura(a, a.nombre, true));
    return li;
  }));
}

// Inicio: la portada y lo que hay hoy, en cifras.
export function mostrarPortada(animales, total, fuentes, mayores) {
  mostrarSiluetas(animales);
  $('resumen').textContent = `${cuantos(total)} de ${fuentes} albergues y sitios de adopción del Perú, en un solo lugar.`;
  $('cifras').replaceChildren(...[[total, 'animales buscan casa'], [fuentes, 'albergues y sitios reunidos'], [mayores, 'tienen 8 años o más'], [1, 'vez al día se actualiza']].map(([n, texto]) => {
    const li = nodo('li');
    li.append(nodo('b', n), nodo('span', texto));
    return li;
  }));
}

// contar(filtros) dice cuántos animales hay con lo elegido, antes de cambiar de página.
export function prepararBusqueda(ciudades, contar) {
  const form = $('busqueda');
  form.elements.ciudad.append(...ciudades.map(c => new Option(c, c)));
  const mirar = () => {
    const n = contar(Object.fromEntries(new FormData(form)));
    $('b-cuantos').textContent = n ? `Ver ${cuantos(n)}` : 'Ninguno por ahora';
  };
  form.addEventListener('input', mirar);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const elegido = new URLSearchParams([...new FormData(form)].filter(([, v]) => v));
    location.href = `animales.html${elegido.size ? `?${elegido}` : ''}`;
  });
  mirar();
}

// Inicio: se elige un grupo y debajo cambian sus animales: uno en grande y los demás en las tarjetas del listado.
// datos(filtro) da cuántos hay y algunos de ellos.
export function mostrarGrupos(datos) {
  const caja = $('grupos-inicio');
  const elegir = (filtro, titulo) => {
    const { total, animales } = datos(Object.fromEntries(new URLSearchParams(filtro)));
    // En grande va uno con silueta; si en el grupo no hay, el primero con su foto. Se evita a los que ya
    // crecieron y cuya descripción sigue diciendo "tengo 6 meses", porque se lee junto a su edad de hoy.
    const alDia = a => !(a.edad?.anios >= 1 && /\d\s*mes/i.test(a.descripcion));
    const grande = animales.find(a => a.recorte && alDia(a)) || animales.find(alDia) || animales[0];
    $('conoce').replaceChildren(...(grande ? [protagonista(grande)] : []), ...animales.filter(a => a !== grande).map(tarjeta));
    $('ver-grupo').href = `animales.html?${filtro}`;
    $('ver-grupo').firstElementChild.textContent = `Ver los ${total}`;
    $('ver-grupo').ariaLabel = `Ver los ${total}: ${titulo}`;
  };
  caja.append(...GRUPOS.map(([filtro, titulo], i) => {
    const label = nodo('label'), radio = nodo('input');
    Object.assign(radio, { type: 'radio', name: 'grupo', value: filtro, checked: !i });
    radio.addEventListener('change', () => elegir(filtro, titulo));
    label.append(radio, nodo('span', titulo));
    return label;
  }));
  elegir(...GRUPOS[0]);
}

const HUELLA = 'M12 12.500c-2.800 0-5.200 2.600-5.200 4.900 0 1.600 1.200 2.600 2.700 2.600 1 0 1.600-.4 2.500-.4s1.500.4 2.500.4c1.500 0 2.700-1 2.700-2.600 0-2.300-2.400-4.900-5.200-4.900ZM3 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0M7.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M13.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M17.600 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0';
const deFuente = fuente => `animales.html?${new URLSearchParams({ fuente })}`;

export function mostrarFuentes(fuentes) {
  $('fuentes').replaceChildren(...fuentes.map(({ fuente, cuantos: n, particular, cara }) => {
    const li = nodo('li'), a = enlace('', '', deFuente(fuente)), rostro = nodo('span', '', 'rostro');
    // Las fotos de particulares no van en Inicio: debajo se dice qué son.
    rostro.append(particular || !cara ? icono(HUELLA) : foto(cara));
    a.append(rostro, nodo('b', fuente), nodo('small', particular ? `${cuantos(n)}, avisos de personas` : cuantos(n)), flecha());
    li.append(a);
    return li;
  }));
}

const varios = (n, uno, muchos) => n && `${n} ${n === 1 ? uno : muchos}`;
const juntar = new Intl.ListFormat('es');

// Albergues: solo lo que se puede contar en los datos del día.
export function mostrarAlbergues(fuentes) {
  $('albergues').replaceChildren(...fuentes.map(({ fuente, cuantos: n, perros, gatos, ciudades, particular, sitio, muestra }) => {
    const li = nodo('li', '', 'albergue'), quien = nodo('div', '', 'quien'), fotos = nodo('ul', '', 'muestra'), acciones = nodo('p', '', 'acciones');
    const callan = n - perros - gatos;
    quien.append(nodo('h2', fuente), nodo('p', callan === n ? `${cuantos(n)}, sin indicar la especie`
      : juntar.format([varios(perros, 'perro', 'perros'), varios(gatos, 'gato', 'gatos'), callan && `${callan} sin especie indicada`].filter(Boolean)), 'cuenta'));
    if (ciudades.length) {
      const lugar = nodo('p', juntar.format(ciudades), 'ciudad');
      lugar.prepend(icono(LUGAR));
      quien.append(lugar);
    }
    if (particular) quien.append(nodo('p', 'Aquí publican personas, no un albergue.', 'nota'));
    fotos.append(...muestra.map(retrato));
    const ver = enlace('', '', deFuente(fuente)), fuera = enlace('Su sitio', '', sitio);
    ver.append(nodo('span', `Ver ${cuantos(n)}`), flecha());
    fuera.append(icono('M8 16 17 7M9.500 7H17v7.500'));
    Object.assign(fuera, { target: '_blank', rel: 'noopener', ariaLabel: `Su sitio: ${fuente}` });
    acciones.append(ver, fuera);
    quien.append(acciones);
    li.append(fotos, quien);
    return li;
  }));
}

// Cómo adoptar: una guía que se sigue con un animal elegido. Lo que no depende de los datos funciona desde el inicio.
let elegido = null;
const marcarHecho = (paso, hecho = true) => document.querySelector(`.g-pasos [href="#paso-${paso}"]`).classList.toggle('hecho', hecho);

function escribirMensaje() {
  const preguntas = new FormData($('armar')).getAll('pregunta'), lista = nodo('ul', '', 'preguntar');
  lista.append(...preguntas.map(p => nodo('li', p)));
  $('mensaje').replaceChildren(nodo('p', `Hola${elegido ? `, vi a ${elegido.nombre} y` : ','} me interesa adoptar.${preguntas.length ? ' Quisiera saber:' : ''}`),
    ...(preguntas.length ? [lista] : []));
}

export function prepararGuia() {
  if (!$('armar')) return;
  $('armar').addEventListener('input', escribirMensaje);
  $('copiar').addEventListener('click', e => {
    copiar([$('mensaje').firstChild.textContent, ...[...document.querySelectorAll('#mensaje li')].map(li => `- ${li.textContent}`)].join('\n'), e.currentTarget);
    marcarHecho(3);
  });
  const casillas = [...$('listos').elements];
  const revisar = () => {
    const n = casillas.filter(c => c.checked).length, todo = n === casillas.length;
    $('estado').textContent = todo ? 'Están listos. Ya pueden escribir.' : n ? `${n} de ${casillas.length}. Conversen lo que falta antes de escribir.` : 'Nada marcado todavía.';
    $('estado').classList.toggle('listo', todo);
    marcarHecho(2, todo);
  };
  $('listos').addEventListener('input', revisar);
  escribirMensaje();
  // El paso que se está leyendo: el último que ya pasó por el tercio de arriba de la pantalla.
  const pasos = [...document.querySelectorAll('.g-paso')];
  const seguir = () => {
    const actual = pasos.findLast(p => p.getBoundingClientRect().top < innerHeight * 0.4) || pasos[0];
    for (const p of pasos) {
      const a = document.querySelector(`.g-pasos [href="#${p.id}"]`);
      if (p === actual) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', seguir, { passive: true });
  addEventListener('resize', seguir);
  seguir();
}

// El animal elegido acompaña toda la guía: al costado, en el mensaje y en el enlace a su publicación.
function acompanar(animal) {
  elegido = animal;
  const nueva = figura(animal, animal.nombre, true);
  nueva.append(nodo('small', 'Ver su ficha'));
  $('g-animal').replaceChildren(nodo('span', '', 'sol'), nueva);
  const para = nodo('span');
  para.append('Para ', nodo('b', animal.fuente), `, sobre ${animal.nombre}`);
  $('para').replaceChildren(foto(animal, { pronto: true }), para);
  $('publicacion').hidden = false;
  $('publicacion').href = animal.url;
  $('publicacion').firstElementChild.textContent = 'Ver publicación';
  escribirMensaje();
}

// buscar(filtros, vuelta) da los que se muestran, si hay más y cuántos son en total. Cada vuelta trae a los siguientes.
export function mostrarQuienes(buscar, hayGuardados) {
  const form = $('elegir'), caja = $('quienes');
  let vuelta = 0;
  if (hayGuardados) {
    const label = nodo('label'), radio = nodo('input');
    Object.assign(radio, { type: 'radio', name: 'especie', value: 'guardados' });
    label.append(radio, nodo('span', 'Guardados'));
    form.querySelector('.segmento').append(label);
  }
  const dibujar = () => {
    const { especie, edad } = Object.fromEntries(new FormData(form));
    const filtros = Object.fromEntries(Object.entries(especie === 'guardados' ? { guardados: '1', edad } : { especie, edad }).filter(([, v]) => v));
    const { animales, total, hayMas } = buscar(filtros, vuelta);
    caja.replaceChildren(...animales.map(a => {
      const label = nodo('label'), radio = nodo('input'), marco = nodo('span', '', 'marco'), datos = nodo('span', '', 'g-datos');
      Object.assign(radio, { type: 'radio', name: 'quien', value: a.id });
      radio.addEventListener('change', () => {
        acompanar(a);
        marcarHecho(1);
      });
      marco.append(foto(a, { pronto: true }));
      datos.append(nodo('b', a.nombre), nodo('span', mayus(a.edad?.texto) || 'Edad sin indicar'));
      label.append(radio, marco, datos);
      return label;
    }));
    if (!animales.length) caja.append(nodo('p', 'No hay nadie así por ahora. Prueba con otra edad.'));
    $('otros').hidden = !hayMas;
    $('ver-lista').href = `animales.html${Object.keys(filtros).length ? `?${new URLSearchParams(filtros)}` : ''}`;
    $('ver-lista').firstElementChild.textContent = total ? `Ver ${total === 1 ? 'la lista' : `los ${total} en la lista`}` : 'Ver la lista completa';
    // Quien ya estaba elegido sigue marcado; si es la primera vez, empieza uno con silueta.
    if (!elegido && animales.length) acompanar(animales.find(a => a.recorte) || animales[0]);
    const puesto = [...caja.querySelectorAll('input')].find(r => r.value === elegido?.id);
    if (puesto) puesto.checked = true;
  };
  form.addEventListener('change', e => {
    if (e.target.name === 'quien') return;
    vuelta = 0;
    dibujar();
  });
  form.addEventListener('submit', e => e.preventDefault());
  $('otros').addEventListener('click', () => {
    vuelta++;
    dibujar();
  });
  dibujar();
}

// Ayudar: animales del listado, cada uno con su botón para enviarlo por WhatsApp.
export function mostrarDifundir(animales) {
  $('difundir').replaceChildren(...animales.map(a => {
    const li = tarjeta(a), enviar = enlace('', 'boton claro', porWhatsApp(a));
    Object.assign(enviar, { target: '_blank', rel: 'noopener', ariaLabel: `Enviar a ${a.nombre} por WhatsApp` });
    enviar.append(nodo('span', 'Enviar'), icono('M21 4 10.500 14.500M21 4l-6.500 17-4-6.500L4 10.500 21 4Z'));
    li.append(enviar);
    return li;
  }));
}

export function mostrarFormas(animales) {
  for (const [i, caja] of document.querySelectorAll('.f-foto').entries()) if (animales[i]) caja.append(foto(animales[i], { grande: true }));
}

// La silueta que acompaña el encabezado de una página. Si partes.js ya la puso, solo falta que abra la ficha.
export function mostrarCompania(animal) {
  const caja = $('compania'), puesta = caja.firstElementChild;
  if (puesta?.dataset.animal === animal.id) {
    puesta.addEventListener('click', () => abrir(animal, puesta));
    return;
  }
  const nueva = figura(animal, `Conoce a ${animal.nombre}`, true), img = nueva.querySelector('img');
  // El nombre espera a la foto, para que lleguen juntos.
  if (!img.complete) {
    nueva.classList.add('espera');
    for (const fin of ['load', 'error']) img.addEventListener(fin, () => nueva.classList.remove('espera'));
  }
  caja.replaceChildren(nueva);
}

export function mostrarFallo(reintentar) {
  document.body.classList.add('sin-datos');
  const aviso = $('fallo');
  if (!aviso) return;
  aviso.hidden = false;
  aviso.append(nodo('h2', 'No pudimos cargar los animales'), nodo('p', 'Revisa tu conexión a internet.'),
    botonNuevo('Intentar de nuevo', 'boton primario', reintentar));
}
