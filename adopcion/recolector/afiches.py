"""Reconoce las fotos que son afiches: con texto encima o con el teléfono de una persona.

En los avisos de particulares (Wukta) algunas lo son. En el listado se verían cortadas y con el
teléfono a la vista, así que ahí la página muestra una huella y el afiche queda solo en la ficha.
Necesita rapidocr (ver requirements-recortes.txt). Sin él, las fotos nuevas se muestran como están.
"""
import re

import numpy as np
from PIL import Image

TELEFONO = re.compile(r"9\d{2}[\s.-]?\d{3}[\s.-]?\d{3}")
MUCHO_TEXTO = 0.1  # parte de la foto que ocupan las letras


def disponible():
    try:
        import rapidocr_onnxruntime  # noqa: F401
    except ImportError:
        return False
    return True


class Lector:
    def __init__(self):
        from rapidocr_onnxruntime import RapidOCR
        self.ocr = RapidOCR()

    def es_afiche(self, ruta):
        foto = np.asarray(Image.open(ruta).convert("RGB"))[:, :, ::-1]
        renglones = self.ocr(foto)[0] or []
        ocupado = sum(np.ptp([p[0] for p in caja]) * np.ptp([p[1] for p in caja]) for caja, _, _ in renglones)
        return bool(ocupado > MUCHO_TEXTO * foto.shape[0] * foto.shape[1]
                    or any(TELEFONO.search(texto) for _, texto, _ in renglones))
