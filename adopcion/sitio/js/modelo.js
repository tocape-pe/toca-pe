// Modelo: carga los animales y los filtra. No toca la página.
const plano = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Palabras del buscador que piden un dato de la ficha: "gato" son los gatos,
// no los perros cuya descripción habla de gatos.
const TERMINOS = {
  especie: {
    perro: 'perro perros perra perras perrito perritos perrita perritas can canes',
    gato: 'gato gatos gata gatas gatito gatitos gatita gatitas michi michis',
  },
  edad: { 'menos-1': 'cachorro cachorros cachorra cachorras cachorrito cachorritos cachorrita cachorritas' },
  sexo: { Hembra: 'hembra hembras', Macho: 'macho machos' },
  tamano: {
    pequeño: 'pequeno pequenos pequena pequenas chico chicos chica chicas',
    mediano: 'mediano medianos mediana medianas',
    grande: 'grande grandes',
  },
};
const SIGNIFICADO = new Map(Object.entries(TERMINOS).flatMap(([campo, valores]) =>
  Object.entries(valores).flatMap(([valor, palabras]) => palabras.split(' ').map(p => [p, { campo, valor }]))));
const CAMPOS = ['especie', 'edad', 'tamano', 'sexo', 'ciudad', 'fuente'];
const SIN_PESO = new Set('a al con de del el en la las lo los o para por que tamano un una y'.split(' '));
const palabras = t => plano(t).split(/[^a-z0-9]+/).filter(Boolean);
// Con un espacio delante de cada palabra, " ana" encuentra "Ana" y no "mañana".
const indice = textos => ` ${palabras(textos.flat().join(' ')).join(' ')}`;

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'se', 'oct', 'nov', 'dic'];
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Edad en años, para filtrar, y como se le muestra a la persona. Si la fuente solo da el
// nacimiento, se calcula y se escribe "unos 3 años"; null si no publica ninguno de los dos.
function calcularEdad({ edad_publicada, nacimiento }, hoy) {
  const [, numero, unidad] = plano(edad_publicada).match(/(\d+)\s*(ano|mes)/) || [];
  // "3 meses" deja de ser cierto al mes siguiente: si también se sabe cuándo nació, manda la fecha.
  if (numero && !(unidad === 'mes' && /20\d\d/.test(nacimiento))) {
    const aprox = /aprox/i.test(edad_publicada);
    return {
      anios: unidad === 'mes' ? numero / 12 : +numero,
      texto: aprox ? `unos ${plural(+numero, unidad === 'mes' ? 'mes' : 'año', unidad === 'mes' ? 'meses' : 'años')}` : edad_publicada,
    };
  }
  const fecha = plano(nacimiento), anio = +fecha.match(/20\d\d/)?.[0];
  if (!anio) return null;
  const mes = MESES.findIndex(m => new RegExp(`(^|[^a-z])${m}[a-z]*`).test(fecha));
  const meses = Math.max(0, (hoy.getFullYear() - anio) * 12 + hoy.getMonth() - (mes < 0 ? 5 : mes));
  if (meses < 12) {
    return { anios: meses / 12, texto: mes < 0 ? 'menos de 1 año' : meses < 2 ? 'cerca de 1 mes' : `unos ${meses} meses` };
  }
  const anios = Math.floor(meses / 12);
  return { anios, texto: anios === 1 ? 'cerca de 1 año' : `unos ${anios} años` };
}

// Hay avisos que siguen diciendo "un gatito de 6 meses" aunque su fuente anota que nació en 2019: se escribieron
// entonces y la foto también es de entonces. Devuelve lo que dice el texto y el año en que parece escrito, si entre
// una edad y otra hay más de un año. Solo mira meses: la foto de un adulto cambia poco.
function avisoDeCachorro({ descripcion, nacimiento }, edad) {
  const meses = +plano(descripcion).match(/\b(?:tengo|tiene|gatit[oa]|perrit[oa]|cachorr(?:o|a|ito|ita))\b(?: (?:de|solo|aproximadamente|alrededor|casi|unos|ya)\b)* (\d+) mes/)?.[1];
  if (!meses || !edad || !/20\d\d/.test(nacimiento) || edad.anios - meses / 12 <= 1) return null;
  return { meses, anio: +nacimiento.match(/20\d\d/)[0] + Math.floor(meses / 12) };
}

const grupoDeEdad = edad => !edad ? 'sin-dato' : edad.anios < 1 ? 'menos-1' : edad.anios < 8 ? '1-7' : '8-mas';

// Si solo se sabe el mes, se cuenta desde su último día.
function esAntiguo({ publicado }, hoy) {
  if (!publicado) return false;
  const limite = new Date(hoy);
  limite.setMonth(limite.getMonth() - 6);
  return new Date(`${publicado.length === 7 ? `${publicado}-28` : publicado}T12:00:00`) < limite;
}

// Lo que la fuente publicó en un campo que se puede filtrar, siempre como lista.
const datosDe = (a, campo) => [{ edad: a.grupoEdad, tamano: a.tamanos }[campo] ?? a[campo] ?? []].flat();
// La edad que falta ya viene anotada como "sin-dato".
const calla = (a, campo) => !datosDe(a, campo).length || datosDe(a, campo).includes('sin-dato');
const cumple = (a, campo, valor) => valor === 'sin-dato' ? calla(a, campo) : datosDe(a, campo).includes(valor);

// Reparte las fuentes a lo largo de la lista, para que ningún albergue quede siempre al final.
function intercalar(animales) {
  const total = {}, vistos = {};
  for (const a of animales) total[a.fuente] = (total[a.fuente] || 0) + 1;
  return animales
    .map(a => {
      vistos[a.fuente] = (vistos[a.fuente] || 0) + 1;
      return { a, orden: (vistos[a.fuente] - 0.5) / total[a.fuente] };
    })
    .sort((x, y) => x.orden - y.orden)
    .map(x => x.a);
}

// Siluetas que salieron con un pedazo del fondo, una mano o una parte cortada. De ellos se usa la foto completa.
const RECORTES_MALOS = new Set(['wuf:celeste', 'wuf:osita', 'wuf:negrita-2', 'wuf:patona']);

// Quien va siempre al centro de la portada de Inicio, por pedido de zandro: Shaka, de Voz Animal.
// Si deja de publicarse, ocupa su lugar otro animal que sí busca casa, y ese cambia cada día.
const AL_CENTRO = 'vozanimal:shaka';

// Cambia una vez al día, igual que los animales destacados.
export const hoy = () => Math.floor(Date.now() / 864e5);

// Cada fuente escribe el tamaño a su manera ("Chico", "Mediana", "Grande (XL)"): aquí se dice siempre igual.
const tamanoDe = tamanos => tamanos?.length ? tamanos.join(' a ') : null;

// Si la fuente deja de responder a medias, la página avisa en vez de esperar sin fin.
const ESPERA = 15e3;

export class Animales {
  lista = [];
  actualizado = null;
  sinRespuesta = []; // las fuentes que hoy no se pudieron leer: sus datos son de antes

  async cargar(url = 'animales.json') {
    const r = await fetch(url, { signal: AbortSignal.timeout(ESPERA) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const datos = await r.json();
    this.actualizado = new Date(datos.actualizado);
    this.sinRespuesta = datos.sin_respuesta ?? [];
    const conEsaDireccion = {};
    for (const { url } of datos.animales) conEsaDireccion[url] = (conEsaDireccion[url] || 0) + 1;
    const lista = intercalar(datos.animales.map(a => {
      // Algunas fichas traen pegado el campo siguiente ("2019Sexo: Macho...").
      const nacimiento = a.nacimiento?.split(/Sexo:|Tamaño:/)[0].trim();
      const calculada = calcularEdad({ ...a, nacimiento }, this.actualizado);
      const deCachorro = avisoDeCachorro({ ...a, nacimiento }, calculada), edad = deCachorro ? null : calculada;
      return {
        // deCachorro: su edad está por confirmar y su aviso cuenta como antiguo.
        ...a, nacimiento, edad, deCachorro, grupoEdad: grupoDeEdad(edad), tamano: tamanoDe(a.tamanos),
        antiguo: !!deCachorro || esAntiguo(a, this.actualizado),
        // Callejeritos no tiene una página por animal: todos llevan a la misma lista.
        enLista: conEsaDireccion[a.url] > 1,
        // En Wukta publican particulares y algunas fotos son afiches con su teléfono.
        particular: a.fuente === 'Wukta',
        recorte: RECORTES_MALOS.has(a.id) ? null : a.recorte,
        buscarNombre: indice([a.nombre]),
        buscar: indice([a.nombre, a.especie, a.sexo, a.tamanos, a.ciudad, a.fuente,
          a.descripcion, a.personalidad, a.compatibilidad, a.salud]),
      };
    }));
    // Los avisos de más de seis meses van siempre al final, también al filtrar.
    this.lista = [...lista.filter(a => !a.antiguo), ...lista.filter(a => a.antiguo)];
  }

  // Las fotos de un animal según los datos publicados ahora. Sirve a una página que quedó abierta, o que
  // el navegador armó con datos guardados. Si fallan varias a la vez, los datos se piden una sola vez.
  async ponerAlDia(animal, url = 'animales.json') {
    if (!this.nuevos || Date.now() - this.pedidos > 6e4) {
      this.pedidos = Date.now();
      this.nuevos = fetch(url, { cache: 'reload' }).then(r => r.ok ? r.json() : null).catch(() => null);
    }
    const nuevo = (await this.nuevos)?.animales.find(a => a.id === animal.id);
    if (!nuevo) return;
    const { foto, foto_grande, proporcion, recorte } = nuevo;
    Object.assign(animal, { foto, foto_grande, proporcion, recorte: RECORTES_MALOS.has(animal.id) ? null : recorte });
  }

  fuentes() {
    return [...new Set(this.lista.map(a => a.fuente))].sort((a, b) => a.localeCompare(b, 'es'));
  }

  // Lo que se sabe de cada fuente, contado en los datos del día.
  porFuente() {
    return this.fuentes().map(fuente => {
      const animales = this.lista.filter(a => a.fuente === fuente), especie = e => animales.filter(a => a.especie === e).length;
      return {
        fuente,
        cuantos: animales.length,
        perros: especie('perro'),
        gatos: especie('gato'),
        ciudades: [...new Set(animales.map(a => a.ciudad).filter(Boolean))],
        particular: animales[0].particular,
        sinRespuesta: this.sinRespuesta.includes(fuente),
        sitio: new URL(animales[0].url).origin,
        // Quien tiene silueta sale entero y centrado en su foto: es la cara del albergue en Inicio.
        cara: animales.findLast(a => a.recorte) || animales.find(a => a.foto),
        muestra: animales.filter(a => a.foto && !a.afiche).slice(0, 3),
      };
    }).sort((a, b) => b.cuantos - a.cuantos);
  }

  ciudades() {
    return [...new Set(this.lista.map(a => a.ciudad).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  }

  // Cuántos animales quedarían con ese valor, sin tocar los demás filtros. Solo los que lo indican.
  contar(filtros, campo, valor) {
    return this.filtrar({ ...filtros, incluir: '', [campo]: valor }).length;
  }

  // Quien representa a un grupo en las búsquedas rápidas: de albergue y, si se puede, con silueta (sale entero en su foto).
  ejemplo(filtros, campo, valor) {
    const deAlbergue = f => this.filtrar({ ...f, [campo]: valor }).filter(a => a.foto && !a.particular);
    const ahora = deAlbergue(filtros), grupo = ahora.length ? ahora : deAlbergue({});
    const conSilueta = grupo.filter(a => a.recorte), lista = conSilueta.length ? conSilueta : grupo;
    // Cada grupo empieza en otro lugar, para que no se repita el mismo animal en todos.
    return lista[[...valor].reduce((t, l) => t + l.charCodeAt(0), 0) % lista.length];
  }

  ciudadesConMas(cantidad) {
    const n = c => this.lista.filter(a => a.ciudad === c).length;
    return this.ciudades().sort((a, b) => n(b) - n(a)).slice(0, cantidad);
  }

  buscarPorId(id) {
    return this.lista.find(a => a.id === id);
  }

  // Animales que se ven fuera del listado: cambian cada día y son solo de albergues.
  // Van primero los que tienen la silueta recortada; si faltan, se completa con fotos.
  destacados(dia = hoy()) {
    const girar = lista => lista.map((_, i) => lista[(dia * 3 + i) % lista.length]);
    const aptos = this.lista.filter(a => a.foto && a.especie && a.edad && a.descripcion.length > 60 && !a.particular && !a.antiguo);
    let quedan = [...girar(aptos.filter(a => a.recorte)), ...girar(aptos.filter(a => !a.recorte))];
    const tomar = (sirve = () => true) => {
      const animal = quedan.find(sirve) || quedan[0];
      quedan = quedan.filter(a => a !== animal);
      return animal;
    };
    // Delante de las letras negras se ven mejor los de pelaje claro; al centro, uno en primer plano.
    const claro = a => a.recorte?.claridad > 95;
    const retrato = a => claro(a) && a.recorte.cortado_abajo && a.recorte.proporcion < 0.8;
    const fijo = quedan.find(a => a.id === AL_CENTRO && a.recorte), centro = tomar(fijo ? a => a === fijo : retrato);
    const deCuerpo = a => claro(a) && !a.recorte.cortado_abajo && a.recorte.proporcion < 0.7;
    const lado = tomar(deCuerpo);
    // Los hermanos de camada son casi iguales: a los lados van dos de distinto pelaje.
    const distinto = a => deCuerpo(a) && Math.abs(a.recorte.claridad - lado.recorte?.claridad) > 25;
    const portada = [lado, centro, tomar(distinto)].filter(Boolean);
    // compania: quienes acompañan los encabezados de las otras páginas. También claros.
    const compania = [tomar(retrato)];
    // Los tres de la portada de Ayudar: siempre con silueta y el de primer plano al centro.
    const angosto = a => a.recorte && a.recorte.proporcion < 0.8;
    const trio = () => {
      const medio = tomar(quedan.some(retrato) ? retrato : a => angosto(a) && a.recorte.cortado_abajo);
      const alLado = () => tomar(quedan.some(deCuerpo) ? deCuerpo : angosto);
      return [alLado(), medio, alLado()].filter(a => a?.recorte);
    };
    return { portada, compania, ayuda: trio() };
  }

  // Algunos de un grupo para mostrar en Inicio: de albergues y sin repetir a los de la portada. Cambian cada día.
  algunos(filtro, cantidad, usados = [], dia = hoy()) {
    const aptos = this.filtrar(filtro).filter(a => a.foto && !a.particular && !a.antiguo && !usados.includes(a));
    const turno = aptos.map((_, i) => aptos[(dia * cantidad + i) % aptos.length]);
    // Los hermanos de camada son casi iguales: si hay otros, no van juntos.
    const parecidos = (a, b) => a.fuente === b.fuente && a.recorte && b.recorte && Math.abs(a.recorte.claridad - b.recorte.claridad) < 12;
    const grupo = [];
    for (const a of turno) if (grupo.length < cantidad && !grupo.some(b => parecidos(a, b))) grupo.push(a);
    return [...grupo, ...turno.filter(a => !grupo.includes(a))].slice(0, cantidad);
  }

  // Los de una página de búsqueda (perros-en-adopcion.html y las demás): de albergues y con foto.
  paraBuscadores(filtro, cantidad) {
    // Si son muy pocos, se completa con los avisos antiguos de albergues, que llevan su letrero.
    const deAlbergue = this.filtrar(filtro).filter(a => a.foto && !a.particular), alDia = deAlbergue.filter(a => !a.antiguo);
    return (alDia.length < 4 ? deAlbergue : alDia).slice(0, cantidad);
  }

  // Los que se ofrecen en Cómo adoptar, de a pocos: primero los que tienen silueta. Cambian cada día y cada vuelta trae a los siguientes.
  paraElegir(filtro, cantidad, vuelta = 0, dia = hoy()) {
    const girar = lista => lista.map((_, i) => lista[(dia * cantidad + i) % lista.length]);
    const todos = this.filtrar(filtro).filter(a => a.foto), deAlbergue = todos.filter(a => !a.particular && !a.antiguo);
    // Los avisos de personas y los de más de seis meses salen al final, cuando ya se vieron los demás.
    const grupo = [...girar(deAlbergue.filter(a => a.recorte)), ...girar(deAlbergue.filter(a => !a.recorte)), ...todos.filter(a => !deAlbergue.includes(a))];
    return { animales: grupo.map((_, i) => grupo[(vuelta * cantidad + i) % grupo.length]).slice(0, cantidad), hayMas: grupo.length > cantidad };
  }

  // De la misma especie y etapa; si no hay, solo de la misma especie.
  parecidos(animal, cantidad = 4) {
    const otros = this.lista.filter(a => a !== animal && a.foto && !a.antiguo && !a.particular && a.especie === animal.especie);
    const cerca = otros.filter(a => a.grupoEdad === animal.grupoEdad), grupo = cerca.length >= 2 ? cerca : otros;
    const desde = grupo.length ? this.lista.indexOf(animal) % grupo.length : 0;
    return [...grupo.slice(desde), ...grupo.slice(0, desde)].slice(0, cantidad);
  }

  // Separa lo escrito en datos de la ficha ("gata", "Lima") y palabras sueltas.
  interpretar(q) {
    const pedidos = {}, sueltas = [], ciudades = this.ciudades().map(plano);
    for (const p of palabras(q).filter(p => !SIN_PESO.has(p))) {
      const { campo, valor } = SIGNIFICADO.get(p) || (ciudades.includes(p) ? { campo: 'ciudad' } : {});
      if (campo) (pedidos[campo] ||= []).push({ palabra: p, valor });
      else sueltas.push(p);
    }
    return { pedidos, sueltas };
  }

  // guardado(id) lo pone el controlador: quién está guardado en este navegador.
  guardado = () => false;

  // recientes: sin los avisos de más de seis meses. incluir: también quienes no indican el dato pedido.
  filtrar({ q = '', guardados = '', recientes = '', incluir = '', ...campos }) {
    const { pedidos, sueltas } = this.interpretar(q);
    const puestos = CAMPOS.filter(c => campos[c]);
    return this.lista.filter(a =>
      (!guardados || this.guardado(a.id)) &&
      (!recientes || !a.antiguo) &&
      puestos.every(c => cumple(a, c, campos[c]) || incluir && calla(a, c)) &&
      sueltas.every(p => a.buscar.includes(` ${p}`)) &&
      // "perro o gato" acepta cualquiera de los dos. También vale el nombre: hay quien se llama Cachorro.
      Object.entries(pedidos).every(([campo, terminos]) => incluir && calla(a, campo) || terminos.some(({ palabra, valor }) =>
        campo === 'ciudad' ? a.buscar.includes(` ${palabra}`)
          : cumple(a, campo, valor) || a.buscarNombre.includes(` ${palabra}`))));
  }

  // Los avisos de más de seis meses siguen siempre al final. Antes de ellos, los que se incluyeron sin indicar
  // el dato pedido: no están en exactos.
  ordenar(animales, orden, exactos) {
    const edad = (a, falta) => a.edad?.anios ?? falta;
    const comparar = {
      jovenes: (a, b) => edad(a, 99) - edad(b, 99),
      mayores: (a, b) => edad(b, -1) - edad(a, -1),
      recientes: (a, b) => (b.publicado || '').localeCompare(a.publicado || ''),
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
    }[orden];
    const grupo = a => 2 * a.antiguo + (exactos ? !exactos.has(a) : 0);
    return comparar || exactos ? [...animales].sort((a, b) => grupo(a) - grupo(b) || (comparar?.(a, b) ?? 0)) : animales;
  }

  // No indicar un dato no es no cumplir: cuántos quedan fuera solo porque su fuente no publica
  // lo que se pidió, en los filtros o al escribir, y qué datos callan.
  sinIndicar(filtros) {
    const vistos = new Set(this.filtrar({ ...filtros, incluir: '' }));
    const otros = this.filtrar({ ...filtros, incluir: 'si' }).filter(a => !vistos.has(a));
    const { pedidos } = this.interpretar(filtros.q || '');
    const pide = c => pedidos[c] || filtros[c] && filtros[c] !== 'sin-dato';
    return { cuantos: otros.length, campos: CAMPOS.filter(c => pide(c) && otros.some(a => calla(a, c))) };
  }

  // A dónde seguir cuando una palabra no da resultados: las ciudades con más animales y caracteres que sí aparecen.
  ideas() {
    return [...this.ciudadesConMas(3).map(ciudad => ({ texto: `En ${ciudad}`, filtros: { ciudad } })),
      ...['tranquilo', 'cariñoso', 'juguetón'].filter(q => this.filtrar({ q }).length).map(q => ({ texto: q[0].toUpperCase() + q.slice(1), filtros: { q } }))];
  }
}
