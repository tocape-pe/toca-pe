"""Fuente Voz Animal Perú (www.vozanimalperu.com): todo sale de su listado."""
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from ..modelo import nuevo_animal, sin_tildes

NOMBRE = "Voz Animal"
BASE = "https://www.vozanimalperu.com"


def buscar(patron, texto):
    encontrado = re.search(patron, texto, re.IGNORECASE)
    return encontrado.group(0).strip() if encontrado else None


def leer_tarjeta(enlace):
    textos = [s.get_text(" ", strip=True) for s in enlace.select("span")]
    nombre, resumen = textos[0], textos[-1]
    simple = sin_tildes(resumen)
    imagen = re.search(r"""url\((['"]?)(.+)\1\)""", enlace.select_one(".list_thumb_img").get("style", ""))
    slug = enlace["href"].rstrip("/").split("/")[-1]
    return nuevo_animal(
        id=f"vozanimal:{slug}",
        nombre=nombre,
        especie="gato" if re.search(r"\bgat(o|a|it)", simple.split(",")[0]) else "perro",
        sexo="Hembra" if "hembra" in simple else "Macho" if "macho" in simple else None,
        tamano=(buscar(r"\b(pequeñ|median|grande)\w*", resumen) or "").capitalize() or None,
        peso=buscar(r"\d+ ?(kilos|kg)", resumen),
        edad_publicada=buscar(r"\d+ (años?|mes(es)?)", resumen),
        vacunas="Sí" if "vacunad" in simple else None,
        esterilizacion="Sí" if re.search("castrad|esterilizad", simple) else None,
        descripcion=resumen,
        fotos=[urljoin(BASE, imagen.group(2))] if imagen else [],
        url=urljoin(BASE, enlace["href"]),
        fuente=NOMBRE,
    )


def leer(cliente, anteriores, limite=None):
    pagina = BeautifulSoup(cliente.texto(BASE + "/adopta"), "html.parser")
    enlaces = [a for a in pagina.select('a[href^="/adopta/"]') if a.select_one(".list_thumb_img")]
    if not enlaces:
        raise RuntimeError("no encontré animales; quizá cambió la página")
    print(f"{NOMBRE}: {len(enlaces)} disponibles")
    return [leer_tarjeta(a) for a in enlaces[:limite]], []


def miniatura(url):
    return url
