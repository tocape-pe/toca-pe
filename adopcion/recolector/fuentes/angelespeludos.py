"""Fuente Ángeles Peludos (angelespeludos.org, Lima): tarjetas del listado, página por página.

El sitio tiene perros y gatos, pero no dice en cada ficha cuál es: la especie queda vacía.
"""
import re

from bs4 import BeautifulSoup

from ..modelo import nuevo_animal, sin_tildes

NOMBRE = "Ángeles Peludos"
BASE = "https://angelespeludos.org"


def leer_tarjeta(tarjeta):
    enlace = tarjeta.select_one('a[href*="/peludos/"]')["href"]
    detalles = [t for li in tarjeta.select("li") if not li.select("li")
                for t in [li.get_text(" ", strip=True)] if t]
    datos = dict(re.split(r":\s*", t, maxsplit=1) for t in detalles if ":" in t)
    notas = [t for t in detalles if ":" not in t]
    texto = sin_tildes(" ".join([datos.get("Género", ""), *notas]))
    edad = datos.get("Edad") or None
    if edad and edad.isdigit():
        edad += " año" if edad == "1" else " años"
    return nuevo_animal(
        id=f"angelespeludos:{enlace.rstrip('/').split('/')[-1]}",
        nombre=tarjeta.select_one("h5").get_text(strip=True),
        sexo="Hembra" if re.search("hem[bd]r|esterilizada", texto) else "Macho" if "mach" in texto else None,
        edad_publicada=edad,
        vacunas=None if "vacunad" not in texto else "No" if "no vacunad" in texto else "Sí",
        esterilizacion="Sí" if re.search("castrad|esterilizad", texto) else None,
        ciudad="Lima",
        descripcion=". ".join(notas),
        fotos=[i["src"] for i in tarjeta.select("img[src]")[:1]],
        url=enlace,
        fuente=NOMBRE,
    )


def leer(cliente, anteriores, limite=None):
    animales, url = [], BASE + "/peludos/"
    vistas = set()
    while url and url not in vistas:
        vistas.add(url)
        pagina = BeautifulSoup(cliente.texto(url), "html.parser")
        animales += [leer_tarjeta(t) for t in pagina.select(".adopt-card")]
        siguiente = pagina.select_one(f'a[href="{BASE}/peludos/page/{len(vistas) + 1}/"]')
        url = siguiente and siguiente["href"]
    if not animales:
        raise RuntimeError("no encontré animales; quizá cambió la página")
    print(f"{NOMBRE}: {len(animales)} disponibles")
    return animales[:limite], []


def miniatura(url):
    return url
