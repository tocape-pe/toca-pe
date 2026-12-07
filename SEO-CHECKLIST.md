# SEO-CHECKLIST de toca.pe

Estado al 7 de diciembre de 2026. El sitio es HTML, CSS y JS puros (sin framework ni compilación):
GitHub Pages publica la carpeta `web/` en cada push a `main`.

## Lo que ya quedó hecho en el código

- **Favicon v2** (desde `originales/img/toca-pe-icono-1024.png`, fondo azul marino sólido, sin transparencia):
  `/favicon-v2.ico` (16/32/48), `/icon-v2-48.png`, `/icon-v2-96.png`, `/icon-v2-192.png`, `/icon-v2-512.png`,
  `/apple-touch-icon-v2.png` (180x180). `/favicon.ico` de la raíz también es el ícono nuevo.
  Se borraron los íconos antiguos (`favicon.svg`, `img/favicon-*`, `img/apple-touch-icon.png`, `site.webmanifest`).
- **Head de las 10 páginas**: íconos v2 con rutas absolutas, `manifest.webmanifest`, title ≤ 60 caracteres,
  description de 140 a 155 caracteres (salvo privacidad), canonical absoluto `https://toca.pe/...`,
  `lang="es-PE"`, Open Graph y Twitter completos con `img/og-v2.png` (1200x630).
- **Inicio**: title "Diseño de Páginas Web y Tiendas Online en Perú | toca.pe". El diseño y los textos
  visibles (H1, párrafos, botones) NO se tocaron, a pedido de zandro: todo el SEO está en el <head>.
- **JSON-LD**: inicio con Organization/ProfessionalService (logo PNG 512x512), WebSite y FAQPage (las preguntas
  están visibles). Cada servicio tiene Service + BreadcrumbList + FAQPage. Todo validado como JSON.
- **Rastreo**: `robots.txt` permite todo y declara el sitemap; `sitemap.xml` con lastmod 2026-12-07 y solo
  URLs indexables (privacidad tiene `noindex` a propósito y salió del sitemap).
- **IndexNow**: clave publicada en `web/6f0492538bad661797ecf62678addccb.txt`. `npm run indexnow` envía el
  sitemap, y el workflow de GitHub Pages lo hace solo después de cada publicación.
- **Rendimiento**: todas las fotos en WebP con width/height, `loading="lazy"` bajo el primer pantallazo,
  preload de la imagen principal en cada página, fuentes con `display=swap` y preconnect, scripts al final del body.
- **Compartir por WhatsApp**: el código está listo en sitio.js (atributo `data-compartir`), pero no se
  agregó ningún botón para no cambiar la vista.
- **Analítica**: GoatCounter (sin cookies) con eventos `whatsapp-cotizar`, `compartir`, `correo`, `llamada`
  y `formulario-enviado`, por página (invisible para el visitante). Se activa con tu código (ver abajo).

## Pasos manuales que te quedan

### 1. Publicar
- [ ] Revisar la rama `seo-favicon-v2` y pasarla a `main` (eso publica el sitio).

### 2. GitHub Pages y DNS (redirecciones 301)
GitHub Pages no permite redirecciones en código; se hacen con su configuración:
- [ ] Repo > Settings > Pages > Custom domain: `toca.pe` (sin www).
- [ ] Marcar **Enforce HTTPS** (hace la 301 de http a https).
- [ ] DNS del dominio: registros A de `toca.pe` a 185.199.108.153, 185.199.109.153, 185.199.110.153 y
      185.199.111.153, y un CNAME de `www` a `tocape-pe.github.io`. Con eso GitHub redirige www a toca.pe con 301.
- [ ] Probar: `http://toca.pe`, `http://www.toca.pe` y `https://www.toca.pe` deben terminar en `https://toca.pe/`
      con un solo salto.

### 3. Google Search Console (https://search.google.com/search-console)
- [ ] Propiedad de dominio `toca.pe` verificada por DNS.
- [ ] Sitemaps > enviar `https://toca.pe/sitemap.xml`.
- [ ] Inspección de URLs > `https://toca.pe/` > **Solicitar indexación** (esto acelera el nuevo título,
      descripción y favicon). Repetir con cada página de servicio.
- [ ] Probar `https://toca.pe/favicon-v2.ico` en la inspección de URL para confirmar que Google puede leerlo.
- [ ] El favicon en los resultados de Google puede tardar de días a algunas semanas; no cambies los nombres mientras tanto.
- [ ] Si Google sigue mostrando "Chamba al Toque…": Retirada de URLs > **Contenido obsoleto**
      (https://search.google.com/search-console/remove-outdated-content) con la URL de inicio.
- [ ] Validar datos estructurados en https://search.google.com/test/rich-results con la home y un servicio.

### 4. Bing Webmaster Tools (https://www.bing.com/webmasters)
- [ ] Importar el sitio desde Search Console (es lo más rápido) o verificar `toca.pe`.
- [ ] Enviar `https://toca.pe/sitemap.xml`.
- [ ] Revisar en el apartado IndexNow que lleguen los envíos después de publicar.

### 5. Datos que faltan (no se inventaron)
- [ ] Redes sociales reales en `web/assets/js/config.js` (`redes`) y en el `sameAs` del JSON-LD de `web/index.html`
      (ahora están vacías o con enlaces genéricos).
- [ ] Código de GoatCounter en `config.js` (`goatcounter: 'tucodigo'`), después de crear la cuenta gratis
      en https://www.goatcounter.com. Agrega una línea en la página de privacidad si quieres mencionarlo.
- [ ] Nombre del responsable, foto y firma en "Sobre nosotros" (hoy dice "Toca.pe" y "Tu firma"), y si
      aplica RUC o razón social en contacto y privacidad. Esto suma confianza (E-E-A-T).
- [ ] Proyectos reales en el portafolio (hoy los 6 dicen "Indupro").

### 6. Medir
- [ ] PageSpeed Insights (https://pagespeed.web.dev) en móvil para `/` y un servicio: meta LCP < 2.5 s,
      CLS < 0.1, INP < 200 ms. Si el LCP sale alto, lo primero a revisar es el cargador con el logo
      (mínimo 700 ms en la primera visita), que tapa la imagen principal.

## Cómo mantenerlo
- **Cambiar una foto**: reemplaza el archivo en `originales/img/` con el mismo nombre y corre `npm run imagenes`.
- **Cambiar el logo o el favicon**: reemplaza `originales/img/toca-pe-icono-1024.png` / `toca-pe-logo.png`,
  corre `python3 scripts/generar-iconos.py` y sube la versión (v3) en los nombres y en el `<head>`.
- **Al editar una página**: actualiza su `<lastmod>` en `web/sitemap.xml`.
