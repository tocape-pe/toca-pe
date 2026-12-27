"""Fuente Wukta (wukta.com): usa la API abierta de WordPress del sitio.

Ahí publican personas particulares. Por eso solo se toman avisos marcados "en adopción"
del último año, y no se copia el nombre ni el teléfono de quien publica (algunas fotos
son afiches que sí muestran un teléfono).
"""
from datetime import date, timedelta

from bs4 import BeautifulSoup

from ..modelo import nuevo_animal

NOMBRE = "Wukta"
BASE = "https://wukta.com"
API = BASE + "/wp-json/wp/v2/adopta?per_page=100&_embed=wp:term,wp:featuredmedia&page={}"
DIAS_VIGENTE = 365
MESES = ("Enero Febrero Marzo Abril Mayo Junio Julio Agosto "
         "Septiembre Octubre Noviembre Diciembre").split()
ESPECIES = {"perros": "perro", "gatos": "gato"}


def leer_aviso(aviso):
    """Devuelve el animal, o None si no corresponde mostrarlo."""
    incluido = aviso.get("_embedded", {})
    terminos = {}
    for t in (t for grupo in incluido.get("wp:term", []) for t in grupo):
        terminos.setdefault(t["taxonomy"], {})[t["slug"]] = t["name"]
    lugares = terminos.get("wkt_ubicacion", {})
    especie = next((ESPECIES[s] for s in terminos.get("wkt_especie", {}) if s in ESPECIES), None)
    if (aviso["meta"].get("estado_adopcion") != "en adopción" or "peru" not in lugares or not especie
            or date.fromisoformat(aviso["modified"][:10]) < date.today() - timedelta(DIAS_VIGENTE)):
        return None

    nacimiento = aviso["meta"].get("fecha_nacimiento") or ""
    try:
        d = date.fromisoformat(nacimiento)
        nacimiento = f"{MESES[d.month - 1]} {d.year}"
    except ValueError:
        nacimiento = None
    fotos = []
    for medio in incluido.get("wp:featuredmedia", []):
        tamanos = medio.get("media_details", {}).get("sizes", {})
        fotos.append((tamanos.get("th_overview") or tamanos.get("full") or medio)["source_url"])
    return nuevo_animal(
        id=f"wukta:{aviso['slug']}",
        nombre=BeautifulSoup(aviso["title"]["rendered"], "html.parser").get_text().strip(),
        especie=especie,
        sexo=next((n.capitalize() for n in terminos.get("wkt_genero", {}).values()), None),
        tamano=next(iter(terminos.get("wkt_tamano", {}).values()), None),
        nacimiento=nacimiento,
        ciudad=next((n for s, n in lugares.items() if s != "peru"), None),
        publicado=aviso["date"][:10],
        descripcion=BeautifulSoup(aviso["content"]["rendered"], "html.parser").get_text("\n", strip=True),
        fotos=fotos,
        url=aviso["link"],
        fuente=NOMBRE,
    )


def leer(cliente, anteriores, limite=None):
    avisos, pagina = [], 1
    while True:
        tanda = cliente.json(API.format(pagina))
        avisos += tanda
        if len(tanda) < 100:
            break
        pagina += 1
    if not avisos:
        raise RuntimeError("la API no devolvió avisos")
    animales = [a for a in map(leer_aviso, avisos) if a]
    print(f"{NOMBRE}: {len(avisos)} avisos, {len(animales)} vigentes en Perú")
    return animales[:limite], []


def miniatura(url):
    return url
