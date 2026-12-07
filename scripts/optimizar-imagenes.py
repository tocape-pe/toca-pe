"""Convierte las fotos de originales/img/ a WebP en web/img/ (el sitio solo usa los .webp).

Uso: npm run imagenes   (o: python3 scripts/optimizar-imagenes.py)
Requiere Pillow: pip install pillow

Para cambiar una foto: reemplaza el .jpg/.png en originales/img/ con el MISMO nombre y
corre este script. Si cambias el tamaño (ancho x alto), actualiza width/height en el HTML.
"""
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ORIG, DEST = RAIZ / 'originales' / 'img', RAIZ / 'web' / 'img'
# Imágenes que se muestran pequeñas: se reducen al ancho indicado
ANCHOS = {'toca-pe-logo': 480, 'toca-pe-logo-oscuro': 480, 'perfi': 160}

for f in sorted(ORIG.iterdir()):
    if f.suffix.lower() not in {'.jpg', '.jpeg', '.png'} or f.stem == 'toca-pe-icono-1024':
        continue
    im = Image.open(f)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') and f.suffix.lower() == '.png' else 'RGB')
    if f.stem in ANCHOS:
        w = ANCHOS[f.stem]
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    salida = DEST / f'{f.stem}.webp'
    im.save(salida, 'WEBP', quality=90 if f.stem in ANCHOS else 80, method=6)
    print(f'{f.name} -> web/img/{salida.name} {im.size[0]}x{im.size[1]}')
