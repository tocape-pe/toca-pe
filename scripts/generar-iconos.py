"""Genera favicon-v2.ico, favicon.ico, icon-v2-*.png, apple-touch-icon-v2.png y img/og-v2.png
desde originales/img/toca-pe-icono-1024.png y toca-pe-logo.png (fondo sólido, sin transparencia).
Uso: python3 scripts/generar-iconos.py [ruta-a-una-fuente.ttf]
Si cambias el logo, sube la versión (-v3) en los nombres y en el <head> de todas las páginas."""
from PIL import Image
import sys
from pathlib import Path
RAIZ=Path(__file__).resolve().parent.parent
web=str(RAIZ/'web'); orig=str(RAIZ/'originales'/'img')
src=Image.open(f'{orig}/toca-pe-icono-1024.png').convert('RGBA')
bg=Image.new('RGBA',src.size,(0x1C,0x25,0x33,255))
bg.alpha_composite(src)
sq=bg.convert('RGB')  # fondo sólido azul marino, sin transparencia
for n in (48,96,192,512):
    sq.resize((n,n),Image.LANCZOS).save(f'{web}/icon-v2-{n}.png',optimize=True)
sq.resize((180,180),Image.LANCZOS).save(f'{web}/apple-touch-icon-v2.png',optimize=True)
for name in ('favicon-v2.ico','favicon.ico'):
    sq.save(f'{web}/{name}',sizes=[(16,16),(32,32),(48,48)])
# OG 1200x630 con el logo nuevo
logo=Image.open(f'{orig}/toca-pe-logo.png').convert('RGBA')
og=Image.new('RGBA',(1200,630),(0xFF,0xF1,0xE6,255))
w=820;h=round(logo.height*w/logo.width)
logo=logo.resize((w,h),Image.LANCZOS)
og.alpha_composite(logo,((1200-w)//2,(630-h)//2-40))
from PIL import ImageDraw,ImageFont
d=ImageDraw.Draw(og)
try: f=ImageFont.truetype(sys.argv[1] if len(sys.argv)>1 else 'DejaVuSans.ttf',38)
except Exception: f=ImageFont.load_default()
t='Páginas web, tiendas online y marketing digital en Perú'
tw=d.textlength(t,font=f)
d.text(((1200-tw)/2,(630+h)//2+10),t,font=f,fill=(0x1C,0x25,0x33))
og.convert('RGB').save(f'{web}/img/og-v2.png',optimize=True)
