// Modelo: los animales que la persona guarda para verlos después.
// Quedan en su navegador: no hay cuentas ni base de datos.
const CLAVE = 'guardados';
const avisar = [];

// { id: nombre }. El nombre sirve para decir quién ya no está publicado.
function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    return new Map(Object.entries(datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : {}));
  } catch {
    return new Map();
  }
}
let lista = leer();

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(Object.fromEntries(lista)));
  } catch { /* sin almacenamiento, duran lo que dura la página */ }
  for (const accion of avisar) accion();
}

export const guardados = {
  tiene: id => lista.has(id),
  cuantos: () => lista.size,
  todos: () => [...lista].map(([id, nombre]) => ({ id, nombre })),
  alternar({ id, nombre }) {
    if (!lista.delete(id)) lista.set(id, nombre);
    guardar();
  },
  quitar(ids) {
    for (const id of ids) lista.delete(id);
    guardar();
  },
  alCambiar: accion => avisar.push(accion),
};

// Si se guarda a alguien en otra pestaña, esta se entera.
addEventListener('storage', e => {
  if (e.key !== CLAVE) return;
  lista = leer();
  for (const accion of avisar) accion();
});
