// Rueda del mouse con inercia: cada muesca suma distancia y la página la recorre frenando.
// El panel táctil, el dedo, el teclado y la barra ya se mueven suaves, así que no se tocan.
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const RITMO = 8; // qué tan rápido alcanza su destino: más alto, más seco
const LINEA = 34; // Firefox mide la rueda en líneas

let zona = null, donde = 0, meta = 0, puesto = 0, antes = 0, pedido = 0, ultimoTactil = -Infinity;

// La rueda gira por muescas (múltiplos de 120). El panel táctil manda pasos chicos y seguidos.
function esMouse(e) {
  const muesca = e.deltaMode === 1 || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0);
  if (!muesca) ultimoTactil = e.timeStamp;
  return muesca && e.timeStamp - ultimoTactil > 400;
}

// Lo que se movería de forma normal: el panel bajo el cursor si le queda recorrido, o la página.
function buscarZona(e) {
  const pagina = document.scrollingElement;
  for (const caja of e.composedPath()) {
    if (!(caja instanceof Element) || caja === pagina || caja === document.body) continue;
    const { overflowY, overscrollBehaviorY } = getComputedStyle(caja), tope = caja.scrollHeight - caja.clientHeight;
    if (!/auto|scroll/.test(overflowY) || tope < 1) continue;
    if (e.deltaY < 0 ? caja.scrollTop > 0 : caja.scrollTop < tope - 1) return caja;
    if (overscrollBehaviorY !== 'auto') return null;
  }
  return getComputedStyle(pagina).overflowY === 'hidden' ? null : pagina;
}

function mover(y) {
  zona.scrollTo({ top: y, behavior: 'instant' });
  puesto = zona.scrollTop;
}

function cuadro(ahora) {
  pedido = 0;
  // Si algo más la movió (la barra, el teclado, un enlace), se le deja el control.
  if (Math.abs(zona.scrollTop - puesto) > 2) return;
  const pasaron = antes ? Math.min(ahora - antes, 50) : 16;
  antes = ahora;
  donde += (meta - donde) * (1 - Math.exp(-RITMO * pasaron / 1000));
  if (Math.abs(meta - donde) < 0.5) return mover(meta);
  mover(donde);
  pedido = requestAnimationFrame(cuadro);
}

function girar(e) {
  if (quieto.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (!esMouse(e)) return parar();
  const nueva = buscarZona(e);
  if (!nueva) return;
  e.preventDefault();
  if (nueva !== zona || !pedido) {
    parar();
    zona = nueva;
    donde = meta = puesto = zona.scrollTop;
  }
  const distancia = e.deltaMode === 1 ? e.deltaY * LINEA : e.deltaY;
  meta = Math.max(0, Math.min(meta + distancia, zona.scrollHeight - zona.clientHeight));
  pedido ||= requestAnimationFrame(cuadro);
}

function parar() {
  cancelAnimationFrame(pedido);
  pedido = antes = 0;
}

export function suavizarRueda() {
  addEventListener('wheel', girar, { passive: false });
  addEventListener('pointerdown', parar);
}
