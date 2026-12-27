"""Pone la versión en cada enlace a los estilos y los programas, justo antes de publicar.

GitHub Pages deja que el navegador guarde cada archivo diez minutos. Sin esto, quien vuelve
después de una publicación puede recibir la página nueva con los estilos viejos, y se ve rota.
Con la versión en el enlace ("estilos.css?v=1a2b3c4d5e"), un cambio siempre trae los archivos que le tocan.

Todos llevan la misma versión: si dos enlaces a un mismo módulo fueran distintos, el navegador lo cargaría dos veces.
"""
import hashlib
import re
import sys
from pathlib import Path

ENLACE = re.compile(r"""(["'])((?:\.{1,2}/|css/|js/)[\w./-]+\.(?:css|js))(?:\?v=\w+)?\1""")


def versionar(sitio: Path) -> str:
    archivos = sorted([*sitio.glob("css/*.css"), *sitio.glob("js/**/*.js")])
    huella = hashlib.sha256()
    for archivo in archivos:
        huella.update(archivo.read_bytes())
    version = huella.hexdigest()[:10]
    for archivo in [*sitio.glob("*.html"), *sitio.glob("js/**/*.js")]:
        texto = archivo.read_text(encoding="utf-8")
        archivo.write_text(ENLACE.sub(rf"\1\2?v={version}\1", texto), encoding="utf-8")
    return version


if __name__ == "__main__":
    print("Versión", versionar(Path(sys.argv[1])))
