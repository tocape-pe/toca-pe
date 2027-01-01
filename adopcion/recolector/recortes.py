"""Recorta la silueta de algunos animales para la portada, solo cuando el recorte queda limpio.

Necesita rembg (ver requirements-recortes.txt). Si no está instalado, la página funciona
igual y muestra las fotos sin recortar.
"""
import io

import numpy as np
from PIL import Image

ALTO = 900
MODELO = "isnet-general-use"


def disponible():
    try:
        import rembg  # noqa: F401
    except ImportError:
        return False
    return True


class Recortador:
    def __init__(self):
        from rembg import new_session
        self.sesion = new_session(MODELO)

    def recortar(self, ruta):
        """Devuelve (webp, medidas), o None si la silueta no sirve para la portada."""
        from rembg import remove
        from scipy import ndimage

        foto = Image.open(ruta).convert("RGB")
        recorte = remove(foto, session=self.sesion, post_process_mask=False)
        alfa = np.asarray(recorte)[:, :, 3]
        firme = alfa > 128
        if not 0.12 < firme.mean() < 0.8:
            return None
        partes, cuantas = ndimage.label(firme)
        tamanos = np.bincount(partes.ravel())[1:]
        principal = partes == tamanos.argmax() + 1
        filas, columnas = np.where(principal.any(1))[0], np.where(principal.any(0))[0]
        arriba, abajo, izq, der = filas[0], filas[-1], columnas[0], columnas[-1]
        alto, ancho = firme.shape
        dudosos = ((alfa > 25) & (alfa < 230)).sum() / firme.sum()
        sirve = (
            tamanos.max() / tamanos.sum() > 0.97       # una sola figura
            and arriba > alto * 0.01                   # la cabeza está completa
            and principal[:, :3].any(1).mean() < 0.02  # no lo corta el borde izquierdo
            and principal[:, -3:].any(1).mean() < 0.02
            and (abajo - arriba) > alto * 0.5          # se ve grande
            and dudosos < 0.06                         # el contorno es nítido
        )
        if not sirve:
            return None
        cerca = ndimage.binary_dilation(principal, iterations=6)
        limpio = np.asarray(recorte).copy()
        # El borde trae el color del fondo original: se encoge un poco y toma el color de adentro.
        limpio[:, :, 3] = np.where(cerca, np.clip((alfa.astype(int) - 110) * 255 // 135, 0, 255), 0)
        adentro = ndimage.binary_erosion(principal, iterations=4, border_value=1)
        filas_cerca, columnas_cerca = ndimage.distance_transform_edt(~adentro, return_distances=False, return_indices=True)
        limpio[:, :, :3] = limpio[filas_cerca, columnas_cerca, :3]
        final = Image.fromarray(limpio).crop((izq, arriba, der + 1, abajo + 1))
        final.thumbnail((ALTO, ALTO))
        salida = io.BytesIO()
        final.save(salida, "WEBP", quality=82, method=6)
        return salida.getvalue(), {
            "proporcion": round(final.width / final.height, 3),
            "cortado_abajo": bool(abajo >= alto - 4),
            # De 0 (negro) a 255: los muy oscuros se pierden delante de las letras negras.
            "claridad": round(float(np.asarray(foto.convert("L"))[principal].mean())),
        }
