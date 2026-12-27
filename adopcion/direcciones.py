"""Quita el ".html" de las direcciones, justo antes de publicar: /animales.html pasa a ser /animales.

GitHub Pages ya entrega animales.html cuando alguien pide /animales, así que los archivos conservan su nombre
y los enlaces antiguos siguen funcionando. Solo cambia lo que está escrito en los enlaces, las direcciones
para buscadores y el sitemap. En sitio/ se deja el ".html" porque el servidor de Python para probar lo necesita.
"""
import re
import sys
from pathlib import Path


def limpiar(sitio: Path) -> int:
    # El archivo google….html debe quedar igual: Google lo busca con ese nombre.
    paginas = [p.stem for p in sitio.glob("*.html") if p.stem not in ("404", "index") and not p.stem.startswith("google")]
    enlace = re.compile(rf"(?<![\w-])({'|'.join(map(re.escape, paginas))})\.html\b")
    total = 0
    for archivo in [*sitio.glob("*.html"), *sitio.glob("js/**/*.js"), sitio / "sitemap.xml"]:
        texto, cambios = enlace.subn(r"\1", archivo.read_text(encoding="utf-8"))
        if cambios:
            archivo.write_text(texto, encoding="utf-8")
            total += cambios
    return total


if __name__ == "__main__":
    print("Direcciones sin .html:", limpiar(Path(sys.argv[1])))
