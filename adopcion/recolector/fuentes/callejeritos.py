"""Fuente Callejeritos sin hogar (callejeritossinhogar.com): solo publica nombre y foto.

La página no dice la especie ni el sexo, así que quedan vacíos. Algunos nombres traen una edad
de cuando se subió la foto; no se copia porque ya no es la actual.
"""
import re

from bs4 import BeautifulSoup

from ..modelo import nuevo_animal, sin_tildes

NOMBRE = "Callejeritos sin hogar"
BASE = "https://callejeritossinhogar.com"


def leer(cliente, anteriores, limite=None):
    pagina = BeautifulSoup(cliente.texto(BASE + "/adopta/"), "html.parser")
    animales, nombre, foto = {}, None, None
    # Cada animal es un título, una foto y el botón de su formulario, en ese orden.
    for e in pagina.select("h1, h2, h3, img, a[href*='docs.google.com/forms']"):
        if e.name == "img":
            foto = e.get("src") if "/uploads/" in e.get("src", "") else foto
        elif e.name != "a":
            nombre = re.sub(r"\s*\(.*?\)", "", e.get_text(" ", strip=True)).strip()
        elif nombre and foto:
            slug = re.sub(r"\W+", "-", sin_tildes(nombre))
            fecha = re.search(r"/uploads/(\d{4})/(\d\d)/", foto)
            animales[slug] = nuevo_animal(
                id=f"callejeritos:{slug}", nombre=nombre, fotos=[foto],
                publicado="-".join(fecha.groups()) if fecha else None,
                url=BASE + "/adopta/", fuente=NOMBRE)
            nombre = foto = None
    if not animales:
        raise RuntimeError("no encontré animales; quizá cambió la página")
    print(f"{NOMBRE}: {len(animales)} disponibles")
    return list(animales.values())[:limite], []


def miniatura(url):
    return url
