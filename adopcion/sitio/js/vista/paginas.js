// Vista: lo que cambia cada día en Inicio, Albergues, Cómo adoptar y Ayudar.
import { quienEs, comoEscribir } from './fuentes.js';
import { $, cuantos, nodo, botonNuevo, enlace, icono, flecha, foto, retrato, tarjeta, protagonista, silueta, figura, abrir, copiar, porWhatsApp, mensajePara, preguntaDeSalud, edadDe, textosDeGrupo, enTexto, cuidarFoto, LUGAR, HUELLA } from './piezas.js';

// Los grupos que se pueden mirar en Inicio: el filtro que usan, su nombre y qué incluyen. El primero empieza elegido.
const GRUPOS = [
  ['edad=menos-1', 'Cachorros', 'Menos de 1 año'],
  ['edad=1-7', 'Adultos', 'De 1 a 7 años'],
  ['edad=8-mas', 'Mayores', '8 años o más'],
  ['especie=gato', 'Gatos', 'De toda edad'],
  ['ciudad=Lima', 'En Lima', 'Perros y gatos'],
];

const juntar = new Intl.ListFormat('es');

export function mostrarPie(fecha, fuentes) {
  const callan = fuentes.filter(f => f.sinRespuesta).map(f => f.fuente);
  $('sin-respuesta').hidden = !callan.length;
  $('sin-respuesta').textContent = `Hoy no ${callan.length === 1 ? 'respondió' : 'respondieron'} ${juntar.format(callan)}: sus avisos son de una lectura anterior.`;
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

// Inicio: la portada y cuántos hay publicados hoy. Todas las cifras del sitio cuentan lo mismo: lo publicado, tenga la fecha que tenga.
export function mostrarPortada(animales, total, porConfirmar, fuentes) {
  mostrarSiluetas(animales);
  $('resumen').textContent = `${cuantos(total)} de ${fuentes} albergues y sitios del Perú.${porConfirmar ? ' Hay avisos antiguos o sin fecha: pregunta si siguen disponibles.' : ''}`;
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
// datos(filtro) da cuántos hay y algunos de ellos; cara(filtro), quién pone la foto de ese grupo.
export function mostrarGrupos(datos, cara) {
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
  caja.append(...GRUPOS.map(([filtro, titulo, detalle], i) => {
    const label = nodo('label'), radio = nodo('input'), opcion = nodo('span', '', 'grupo-foto'), marco = nodo('span', '', 'cara');
    const quien = cara(...filtro.split('=')), { total } = datos(Object.fromEntries(new URLSearchParams(filtro)));
    Object.assign(radio, { type: 'radio', name: 'grupo', value: filtro, checked: !i });
    radio.addEventListener('change', () => elegir(filtro, titulo));
    marco.append(quien ? foto(quien) : icono(LUGAR));
    opcion.append(marco, nodo('b', titulo), nodo('small', `${detalle}: ${total}`));
    label.append(radio, opcion);
    return label;
  }));
  elegir(...GRUPOS[0]);
}

// Las páginas de perros, gatos, cachorros y Lima. datos(filtro, ids) da cuántos hay y los que se muestran;
// ids son los que ya vienen escritos en la página.
export function mostrarGrupo(datos) {
  const lista = $('grupo'), { total, antiguos, animales } = datos(Object.fromEntries(new URLSearchParams(lista.dataset.filtro)), [...lista.children].map(li => li.dataset.id));
  lista.replaceChildren(...animales.map(tarjeta));
  for (const [id, texto] of Object.entries(textosDeGrupo(total, antiguos))) $(id).textContent = texto;
}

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

// Albergues: solo lo que se puede contar en los datos del día. Los avisos de personas van después de los albergues.
export function mostrarAlbergues(fuentes) {
  const enOrden = [...fuentes].sort((a, b) => a.particular - b.particular);
  $('albergues').replaceChildren(...enOrden.map(({ fuente, cuantos: n, perros, gatos, ciudades, sinRespuesta, sitio, muestra }, i) => {
    const li = nodo('li', '', 'albergue'), quien = nodo('div', '', 'quien'), fotos = nodo('ul', '', 'muestra'), acciones = nodo('p', '', 'acciones');
    const callan = n - perros - gatos;
    quien.append(nodo('h2', fuente), nodo('p', callan === n ? `${cuantos(n)}, sin indicar la especie`
      : juntar.format([varios(perros, 'perro', 'perros'), varios(gatos, 'gato', 'gatos'), callan && `${callan} sin especie indicada`].filter(Boolean)), 'cuenta'));
    if (ciudades.length) {
      const lugar = nodo('p', juntar.format(ciudades), 'ciudad');
      lugar.prepend(icono(LUGAR));
      quien.append(lugar);
    }
    if (quienEs(fuente)) quien.append(nodo('p', quienEs(fuente), 'nota'));
    if (sinRespuesta) quien.append(nodo('p', 'Hoy su sitio no respondió: esto es de una lectura anterior.', 'nota'));
    fotos.append(...muestra.map(a => retrato(a, i < 3)));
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
let elegido = null, mensaje;
const marcarHecho = (paso, hecho = true) => document.querySelector(`.g-pasos [href="#paso-${paso}"]`).classList.toggle('hecho', hecho);

function escribirMensaje() {
  const lista = nodo('ul', '', 'preguntar');
  mensaje = mensajePara(elegido, new FormData($('armar')).getAll('pregunta'));
  lista.append(...mensaje.preguntas.map(p => nodo('li', p)));
  $('mensaje').replaceChildren(nodo('p', mensaje.saludo), ...(mensaje.preguntas.length ? [lista] : []),
    ...(mensaje.enlace ? [nodo('p', `Aquí se ve: ${mensaje.enlace}`, 'm-enlace')] : []));
}

export function prepararGuia() {
  if (!$('armar')) return;
  $('armar').addEventListener('input', escribirMensaje);
  $('copiar').addEventListener('click', e => {
    copiar(enTexto(mensaje), e.currentTarget);
    marcarHecho(3);
    // Ya copiado, lo que sigue es ir a su publicación: ese pasa a ser el botón principal.
    resaltar($('publicacion').hidden ? 'copiar' : 'publicacion');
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

function resaltar(id) {
  for (const boton of [$('copiar'), $('publicacion')]) {
    boton.classList.toggle('primario', boton.id === id);
    boton.classList.toggle('claro', boton.id !== id);
  }
}

// El animal elegido acompaña toda la guía: al costado, en el mensaje y en el enlace a su publicación.
function acompanar(animal) {
  elegido = animal;
  const nueva = figura(animal, animal.nombre, true);
  nueva.append(nodo('small', 'Ver su ficha'));
  $('g-animal').replaceChildren(nodo('span', '', 'sol'), nueva);
  const para = nodo('span');
  para.append('Para ', nodo('b', animal.fuente), `, sobre ${animal.nombre}`);
  $('para').replaceChildren(...(animal.afiche ? [] : [foto(animal, { pronto: true })]), para);
  $('publicacion').hidden = false;
  $('publicacion').href = animal.url;
  $('publicacion').firstElementChild.textContent = animal.enLista ? 'Ver su lista' : 'Ver publicación';
  $('g-como').textContent = comoEscribir(animal);
  resaltar('copiar');
  // Lo que su aviso ya cuenta no se pregunta, y la pregunta concuerda con su sexo.
  const salud = $('armar').querySelector('[data-salud]'), pregunta = preguntaDeSalud(animal);
  salud.closest('label').hidden = salud.disabled = !pregunta;
  salud.value = pregunta;
  salud.nextElementSibling.textContent = !pregunta || /vacun.* y /.test(pregunta) ? 'Vacunas y esterilización' : /vacun/.test(pregunta) ? 'Si tiene sus vacunas' : 'Si está esterilizad' + (animal.sexo === 'Hembra' ? 'a' : 'o');
  escribirMensaje();
}

// buscar(filtros, vuelta) da los que se muestran, si hay más y cuántos son en total. Cada vuelta trae a los siguientes.
// traido: a quien la persona ya vio. pedido: llegó con "Cómo adoptar a…", así que el primer paso está hecho.
export function mostrarQuienes(buscar, hayGuardados, traido, pedido) {
  const form = $('elegir'), caja = $('quienes');
  let vuelta = 0;
  if (traido) acompanar(traido);
  if (traido && pedido) {
    marcarHecho(1);
    document.querySelector('.g-titulo p').textContent = `Ya elegiste a ${traido.nombre}. Sigue estos pasos para adoptar.`;
  }
  if (hayGuardados) {
    const label = nodo('label'), radio = nodo('input');
    Object.assign(radio, { type: 'radio', name: 'especie', value: 'guardados' });
    label.append(radio, nodo('span', 'Guardados'));
    form.querySelector('.segmento').append(label);
  }
  const dibujar = () => {
    const { especie, edad } = Object.fromEntries(new FormData(form));
    const filtros = Object.fromEntries(Object.entries(especie === 'guardados' ? { guardados: '1', edad } : { especie, edad }).filter(([, v]) => v));
    const { animales: hallados, total, hayMas } = buscar(filtros, vuelta);
    const animales = traido && !vuelta && !Object.keys(filtros).length
      ? [traido, ...hallados.filter(a => a !== traido)].slice(0, Math.max(1, hallados.length)) : hallados;
    caja.replaceChildren(...animales.map(a => {
      const label = nodo('label'), radio = nodo('input'), marco = nodo('span', '', 'marco'), datos = nodo('span', '', 'g-datos');
      Object.assign(radio, { type: 'radio', name: 'quien', value: a.id });
      radio.addEventListener('change', () => {
        acompanar(a);
        marcarHecho(1);
      });
      marco.append(foto(a, { pronto: true }));
      datos.append(nodo('b', a.nombre), nodo('span', edadDe(a) || 'Edad sin indicar'));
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
    const img = puesta.querySelector('img');
    cuidarFoto(img, animal, ['recorte', 'foto_grande', 'foto']);
    if (img.complete && !img.naturalWidth) img.src = img.getAttribute('src'); // falló antes de llegar aquí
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
