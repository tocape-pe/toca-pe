"""Modelo: cómo son los datos y cómo se guardan (un JSON y una carpeta de fotos)."""
import hashlib
import io
import json
import os
import re
import unicodedata
from datetime import datetime, timezone

from PIL import Image, ImageOps

LADO_FOTO = 480  # para el listado
LADO_GRANDE = 960  # para la ficha


def sin_tildes(texto):
    texto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn").strip()


def normalizar_tamano(texto):
    """'Mediana', 'Chico', 'Mediano/Grande'... -> lista con pequeño, mediano y/o grande."""
    t = sin_tildes(texto or "")
    grupos = {"pequeño": "pequen|chic", "mediano": "median", "grande": "grande"}
    return [nombre for nombre, patron in grupos.items() if re.search(patron, t)]


def nuevo_animal(**datos):
    """Un animal con todos sus campos; los que la fuente no publica quedan en None."""
    animal = dict.fromkeys((
        "id", "nombre", "especie", "sexo", "tamano", "peso", "edad_publicada", "nacimiento",
        "llegada_albergue", "actividad", "salud", "vacunas", "esterilizacion", "personalidad",
        "compatibilidad", "ciudad", "publicado", "leido", "descripcion", "fotos", "url", "fuente"))
    desconocidos = datos.keys() - animal.keys()
    if desconocidos:
        raise TypeError(f"campos desconocidos: {desconocidos}")
    animal.update(datos)
    animal["descripcion"] = quitar_contactos(animal["descripcion"] or "")
    animal["fotos"] = animal["fotos"] or []
    animal["tamanos"] = normalizar_tamano(animal["tamano"])
    return animal


def quitar_contactos(texto):
    """Los teléfonos y correos de personas se consultan en la ficha original, no se copian."""
    texto = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "(ver ficha original)", texto)
    return re.sub(r"(?:\+?51[\s-]?)?\b9\d{2}[\s-]?\d{3}[\s-]?\d{3}\b", "(ver ficha original)", texto)


def reducir_foto(contenido):
    """Devuelve la foto en dos WebP, para el listado y para la ficha, sin los metadatos del original."""
    try:
        foto = ImageOps.exif_transpose(Image.open(io.BytesIO(contenido))).convert("RGB")
    except (OSError, Image.DecompressionBombError) as e:
        raise ValueError(f"no se pudo leer la foto: {e}") from e
    tamanos = []
    for lado in (LADO_GRANDE, LADO_FOTO):
        foto.thumbnail((lado, lado))
        salida = io.BytesIO()
        foto.save(salida, "WEBP", quality=75, method=6)
        tamanos.insert(0, salida.getvalue())
    return tamanos


def clave_de(animal):
    """La dirección de su foto sin la extensión: es la misma aunque cambie el formato."""
    return os.path.splitext(animal.get("foto") or "")[0]


class Repositorio:
    """Guarda los animales en animales.json y sus fotos en fotos/, sin base de datos."""

    def __init__(self, carpeta):
        self.carpeta = carpeta
        self.archivo = os.path.join(carpeta, "animales.json")
        os.makedirs(carpeta, exist_ok=True)

    def cargar(self):
        """Devuelve {id: animal} de la última actualización."""
        if not os.path.exists(self.archivo):
            return {}
        with open(self.archivo, encoding="utf-8") as f:
            return {x["id"]: x for x in json.load(f)["animales"]}

    def guardar(self, animales, fallas, sin_respuesta=()):
        """sin_respuesta: fuentes que hoy no se pudieron leer; la página avisa que sus datos son de antes."""
        salida = {"actualizado": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                  "total": len(animales), "fallas": fallas,
                  "sin_respuesta": list(sin_respuesta), "animales": animales}
        temporal = self.archivo + ".tmp"
        with open(temporal, "w", encoding="utf-8") as f:
            json.dump(salida, f, ensure_ascii=False, indent=2)
        os.replace(temporal, self.archivo)

    def guardar_fotos(self, animales, descargar, fallas):
        """Baja una foto por animal, en dos tamaños; solo las que faltan, y borra las que ya no se usan."""
        carpeta = os.path.join(self.carpeta, "fotos")
        os.makedirs(carpeta, exist_ok=True)
        antes, usadas = set(os.listdir(carpeta)), set()
        for animal in animales:
            animal["foto"] = animal["foto_grande"] = animal["proporcion"] = None
            if not animal["fotos"]:
                continue
            clave = hashlib.sha1(animal["fotos"][0].encode()).hexdigest()[:8]
            chica, grande, anterior = f"{clave}.webp", f"{clave}-g.webp", f"{clave}-g.jpg"
            if not {chica, grande} <= antes | usadas:
                try:
                    if anterior in antes:  # guardada antes en JPEG: se convierte, sin volver a pedirla
                        with open(os.path.join(carpeta, anterior), "rb") as f:
                            contenidos = reducir_foto(f.read())
                    else:
                        contenidos = reducir_foto(descargar(animal))
                except (OSError, ValueError) as e:
                    fallas.append(f"foto de {animal['nombre']}: {e}")
                    if chica not in antes:
                        continue
                    contenidos = []  # se conserva la chica que ya había
                for nombre, contenido in zip((chica, grande), contenidos):
                    with open(os.path.join(carpeta, nombre), "wb") as f:
                        f.write(contenido)
                    usadas.add(nombre)
            usadas |= {chica, grande} & (antes | usadas) | {f"{clave}-r.webp"} & antes
            animal["foto"] = f"fotos/{chica}"
            animal["foto_grande"] = f"fotos/{grande}" if grande in usadas else None
            with Image.open(os.path.join(carpeta, chica)) as foto:
                animal["proporcion"] = round(foto.width / foto.height, 3)
        for nombre in antes - usadas:
            os.remove(os.path.join(carpeta, nombre))
        return sorted(usadas - antes), sorted(antes - usadas)

    def marcar_afiches(self, animales, anteriores, lector):
        """Anota en animal["afiche"] si la foto de un aviso de particulares es un afiche; None si no se revisó."""
        for animal in animales:
            previo = anteriores.get(animal["id"], {})
            animal["afiche"] = previo.get("afiche") if clave_de(previo) == clave_de(animal) else None
            if lector and animal["afiche"] is None and animal["foto"] and animal["fuente"] == "Wukta":
                ruta = os.path.join(self.carpeta, animal["foto_grande"] or animal["foto"])
                animal["afiche"] = lector.es_afiche(ruta)

    def guardar_recortes(self, animales, anteriores, recortador, maximo):
        """Recorta la silueta de animales de albergues para la portada, unos pocos por vez.

        animal["recorte"] queda en None si aún no se intentó y en False si no salió limpio.
        """
        intentos = 0
        for animal in animales:
            previo = anteriores.get(animal["id"], {})
            animal["recorte"] = previo.get("recorte") if clave_de(previo) == clave_de(animal) else None
            if animal["recorte"] and not os.path.exists(os.path.join(self.carpeta, animal["recorte"]["foto"])):
                animal["recorte"] = None
        # En Wukta publican particulares: sus animales no van en la portada.
        aptos = [a for a in animales if a["foto_grande"] and a["especie"] and a["descripcion"]
                 and a["fuente"] != "Wukta" and a["recorte"] is None]
        aptos.sort(key=lambda a: a["fuente"] != "Voz Animal")  # sus fotos de estudio dan los mejores recortes
        for animal in aptos[:maximo if recortador else 0]:
            intentos += 1
            resultado = recortador.recortar(os.path.join(self.carpeta, animal["foto_grande"]))
            if not resultado:
                animal["recorte"] = False
                continue
            contenido, medidas = resultado
            nombre = f"{clave_de(animal)}-r.webp"
            with open(os.path.join(self.carpeta, nombre), "wb") as f:
                f.write(contenido)
            animal["recorte"] = {"foto": nombre, **medidas}
        return intentos
