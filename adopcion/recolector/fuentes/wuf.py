"""Fuente WUF (www.wuf.pe): sabe leer sus listados y fichas."""
import json
import math
import re
from datetime import date
from urllib.parse import quote

import requests
from bs4 import BeautifulSoup

from ..cliente import Saturado
from ..modelo import normalizar_tamano, nuevo_animal, sin_tildes

NOMBRE = "WUF"
BASE = "https://www.wuf.pe"
FOTO = "https://static.wixstatic.com/media/{}/v1/fit/w_500,h_500,q_90/file.{}"
LISTADOS = {"perro": "/adoptawuf", "gato": "/adoptamiau"}
POR_PAGINA = 15
FICHAS_POR_VEZ = 40  # WUF limita los pedidos: no se leen todas las fichas cada día

# Nombre que usa WUF en la ficha (sin tildes ni mayúsculas) -> campo del JSON
CAMPOS = [
    (r"^sexo", "sexo"),
    (r"^tamano|^talla", "tamano"),
    (r"^edad", "edad_publicada"),
    (r"nacimiento", "nacimiento"),
    (r"llegada", "llegada_albergue"),
    (r"actividad|^energia", "actividad"),
    (r"salud", "salud"),
    (r"vacuna", "vacunas"),
    (r"castra|esteriliza", "esterilizacion"),
    (r"personalidad", "personalidad"),
    (r"compatib|sociab", "compatibilidad"),
]


def leer_listado(html):
    """Devuelve (total anunciado, [{slug, nombre, disponible, fotos}])."""
    total = re.search(r'"totalCount":(\d+)', html)
    animales = []
    for tarjeta in BeautifulSoup(html, "html.parser").select('[data-hook="product-item-root"]'):
        texto = tarjeta.get_text(" ", strip=True)
        etiqueta = re.sub(r"^Galería de ", "", tarjeta.get("aria-label", ""))
        foto = re.search(r"static\.wixstatic\.com/media/([^/\"]+?\.(\w+))/", str(tarjeta))
        animales.append({
            "slug": tarjeta["data-slug"],
            "nombre": re.sub(r"\. Adoptado$", "", etiqueta).strip(),
            "disponible": "No disponible" not in texto and "Adoptado" not in texto,
            "fotos": [FOTO.format(foto[1], foto[2].replace("jpeg", "jpg"))] if foto else [],
        })
    return int(total.group(1)) if total else None, animales


def leer_ficha(html):
    """Extrae los datos estructurados (schema.org) que publica cada ficha."""
    for etiqueta in BeautifulSoup(html, "html.parser").select('script[type="application/ld+json"]'):
        datos = json.loads(etiqueta.string or "{}")
        if isinstance(datos, dict) and datos.get("@type") == "Product":
            break
    else:
        raise ValueError("la ficha no trae datos de producto")

    ficha = {campo: None for _, campo in CAMPOS}
    descripcion = []
    for linea in (datos.get("description") or "").splitlines():
        linea = linea.replace("\xa0", " ").strip()
        clave, dos_puntos, valor = linea.partition(":")
        campo = None
        if dos_puntos and valor.strip() and len(clave) <= 45:
            campo = next((c for patron, c in CAMPOS if re.search(patron, sin_tildes(clave))), None)
        if campo and ficha[campo] is None:
            ficha[campo] = valor.strip()
        elif linea:
            descripcion.append(linea)
    ficha["descripcion"] = "\n".join(descripcion)
    imagenes = datos.get("image") or []
    if isinstance(imagenes, dict):
        imagenes = [imagenes]
    ficha["fotos"] = [i["contentUrl"] for i in imagenes if i.get("contentUrl")]
    return separar_pegados(ficha)


def separar_pegados(ficha):
    """Algunas fichas traen varios datos en una sola línea: "2019Sexo: MachoTamaño: Pequeño...". Cada uno va a su campo."""
    titulos = r"(Sexo|Tamaño(?: estimado)?|Estado de salud(?: actual)?|Llegada al albergue)\s*:"
    for origen in [campo for _, campo in CAMPOS]:
        partes = re.split(titulos, ficha.get(origen) or "")
        if len(partes) == 1:
            continue
        ficha[origen] = partes[0].strip() or None
        for titulo, valor in zip(partes[1::2], partes[2::2]):
            campo = next(c for patron, c in CAMPOS if re.search(patron, sin_tildes(titulo)))
            if valor.strip() and not ficha.get(campo):
                ficha[campo] = valor.strip()
    return ficha


def miniatura(url):
    """Dirección de la misma foto en el tamaño que se usa en la ficha."""
    return re.sub(r"/v1/fit/[^/]+/", "/v1/fit/w_960,h_960,q_75/", url)


def direccion(slug):
    return f"{BASE}/product-page/{quote(slug)}"


def elegir_fichas(animales, anteriores):
    """Las fichas que toca leer: primero las nuevas y luego las leídas hace más tiempo."""
    def ultima_lectura(slug):
        return anteriores.get(f"wuf:{slug}", {}).get("leido") or ""
    pendientes = [s for s in animales if ultima_lectura(s) < date.today().isoformat()]
    return sorted(pendientes, key=ultima_lectura)[:FICHAS_POR_VEZ]


def leer(cliente, anteriores, limite=None):
    """Lee el listado completo y parte de las fichas; del resto conserva lo que ya sabía."""
    animales, fallas = {}, []
    for especie, ruta in LISTADOS.items():
        total, tarjetas = leer_listado(cliente.texto(BASE + ruta))
        if not total or not tarjetas:
            raise RuntimeError(f"No encontré animales en {ruta}; quizá WUF cambió su página")
        for pagina in range(2, math.ceil(total / POR_PAGINA) + 1):
            tarjetas += leer_listado(cliente.texto(f"{BASE}{ruta}?page={pagina}"))[1]
        unicos = {t["slug"]: t for t in tarjetas}
        print(f"{ruta}: {len(unicos)} de {total} anunciados, "
              f"{sum(t['disponible'] for t in unicos.values())} disponibles")
        if len(unicos) < total * 0.9:
            raise RuntimeError(f"Listado incompleto en {ruta}: {len(unicos)} de {total}")
        if len(unicos) < total:
            fallas.append(f"{ruta}: se leyeron {len(unicos)} de {total}")
        for slug, t in unicos.items():
            if t["disponible"]:
                animales[slug] = {"especie": especie, **t}

    completos = {}
    for slug in elegir_fichas(animales, anteriores)[:limite]:
        url = direccion(slug)
        try:
            completos[slug] = leer_ficha(cliente.texto(url))
        except Saturado as e:
            print(f"{NOMBRE}: {e}; las fichas que faltan se leerán en la próxima actualización")
            break
        except (requests.RequestException, ValueError) as e:
            fallas.append(f"{url}: {e}")

    resultado = []
    for slug, t in list(animales.items())[:limite]:
        nombre = t["nombre"].title() if t["nombre"].isupper() and len(t["nombre"]) > 3 else t["nombre"]
        ficha = completos.get(slug)
        if ficha:
            ficha["leido"] = date.today().isoformat()
        elif f"wuf:{slug}" in anteriores:
            anterior = separar_pegados(anteriores[f"wuf:{slug}"])
            anterior["tamanos"] = normalizar_tamano(anterior["tamano"])
            resultado.append(anterior)
            continue
        else:
            ficha = {"fotos": t["fotos"]}  # aún sin ficha: se muestra con lo que trae el listado
        resultado.append(nuevo_animal(id=f"wuf:{slug}", nombre=nombre, especie=t["especie"],
                                      url=direccion(slug), fuente=NOMBRE, **ficha))
    print(f"{NOMBRE}: {len(completos)} fichas leídas hoy, "
          f"{sum(not a.get('leido') for a in resultado)} pendientes")
    return resultado, fallas
