"""Fuente Fundación Vako (www.fundacionvako.com, Trujillo): todo sale de su listado."""
from urllib.parse import parse_qs, quote, urlparse

from bs4 import BeautifulSoup

from ..modelo import nuevo_animal

NOMBRE = "Fundación Vako"
BASE = "https://www.fundacionvako.com"


def leer_tarjeta(enlace):
    # nombre, [edad], "Tamaño · Sexo", descripción
    nombre, *resto = enlace.stripped_strings
    rasgos = next((t for t in resto if " · " in t), "")
    tamano, _, sexo = rasgos.partition(" · ")
    antes = resto[:resto.index(rasgos)] if rasgos else []
    original = parse_qs(urlparse(enlace.img["src"]).query).get("url", []) if enlace.img else []
    return nuevo_animal(
        id=f"vako:{enlace['href'].split('/')[-1]}",
        nombre=nombre,
        especie="perro",  # el albergue solo publica perros
        sexo=sexo if sexo in ("Macho", "Hembra") else None,
        tamano=tamano or None,
        edad_publicada=antes[0] if antes else None,
        ciudad="Trujillo",
        descripcion=max(resto, key=len, default=""),
        fotos=original,
        url=BASE + enlace["href"],
        fuente=NOMBRE,
    )


def leer(cliente, anteriores, limite=None):
    pagina = BeautifulSoup(cliente.texto(BASE + "/adopciones"), "html.parser")
    enlaces = pagina.select('a[href^="/adopciones/"]')
    if not enlaces:
        raise RuntimeError("no encontré animales; quizá cambió la página")
    print(f"{NOMBRE}: {len(enlaces)} disponibles")
    return [leer_tarjeta(a) for a in enlaces[:limite]], []


def miniatura(url):
    return f"{BASE}/_next/image?url={quote(url, safe='')}&w=1080&q=75"
