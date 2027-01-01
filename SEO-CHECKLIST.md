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

## Para que entren visitas (revisión del 11 dic 2026)

Los 6 puntos básicos para que una web nueva reciba visitas, y cómo está toca.pe en cada uno:

| Punto | Estado |
|---|---|
| 1. Analítica instalada | Lista en el código: GoatCounter (`goatcounter`) o Google Analytics 4 (`ga4`) en `config.js`. **Falta pegar tu código.** |
| 2. Perfil de Empresa en Google (antes Google My Business) | **Falta crearlo** (pasos abajo). |
| 3. Search Console e indexación del inicio | **Falta verificar** y pedir indexación (sección 3). |
| 4. Servicios y nombre del negocio en el título de cada página | Hecho: las 10 páginas tienen `<title>` con el servicio + "toca.pe". |
| 5. robots.txt sin bloquear bots | Hecho: `Allow: /` y declara el sitemap. |
| 6. Textos con las palabras que la gente busca | Hecho: títulos, descripciones y H1 con "páginas web" y "diseño web en Lima" (inicio, contacto y nosotros, 11 dic). |

### Google Analytics 4 (si prefieres GA en vez de GoatCounter, o ambos)
- [ ] Crea una propiedad en https://analytics.google.com > Administrar > Crear > Propiedad > Flujo de datos web `https://toca.pe`.
- [ ] Copia el ID de medición (`G-XXXXXXXXXX`) en `ga4` de `web/assets/js/config.js`.
- [ ] En Administrar > Eventos, marca como **evento clave**: `whatsapp_cotizar`, `llamada` y `formulario_enviado`
      (así ves cuántos clientes te escriben, no solo cuántas visitas tienes).
- [ ] Vincula GA4 con Search Console (Administrar > Vinculaciones de productos).
- [ ] GA4 usa cookies: al activarlo, añade una línea en `/privacidad/`.

### Perfil de Empresa en Google (Google Maps)
Es lo que más clientes trae al inicio a un negocio local, porque sale en Maps y en "diseño web cerca de mí".
- [ ] Entra a https://business.google.com con el correo del negocio y crea el perfil "toca.pe".
- [ ] Categoría principal: **Diseñador de sitios web**. Secundarias: Agencia de marketing, Servicio de desarrollo de software.
- [ ] Si no atiendes en local, marca "negocio de servicio en el área" y elige Lima y las ciudades donde trabajas
      (así tu dirección no se muestra).
- [ ] Sitio web `https://toca.pe/`, teléfono `+51 967 542 776`, horario Lun a Sáb 9:00 a 19:00 (iguales a la web).
- [ ] Servicios: Diseño de páginas web, Landing pages, Tiendas online, Marketing digital, CRM a medida.
- [ ] Sube logo, portada y 5 o más fotos de proyectos (las capturas del portafolio sirven).
- [ ] Verifica el perfil (Google te pide video o código).
- [ ] Pide reseñas a tus clientes (Indupro, Lilo Baby, etc.) con el enlace "Pedir reseñas" del perfil.
- [ ] Cuando esté verificado, pásanos el enlace del perfil: se añade al JSON-LD (`sameAs` / `hasMap`).

### Palabras que la gente busca en Perú
Usa estas frases en textos, publicaciones y en el Perfil de Empresa: "diseño de páginas web en Lima",
"páginas web para negocios", "crear tienda online en Perú", "tienda virtual con Yape", "landing page precio",
"agencia de marketing digital Lima", "CRM para pymes". Revisa cuáles te traen visitas en Search Console > Rendimiento.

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
- **Si cambias el WhatsApp, el correo o las redes** en `config.js`: la web se actualiza sola, pero cambia también
  los enlaces escritos en los HTML (`wa.me/51967542776`, `+51 967 542 776`), que son los que se leen sin JavaScript.
- **Cambiar una foto**: reemplaza el archivo en `originales/img/` con el mismo nombre y corre `npm run imagenes`.
- **Cambiar el logo o el favicon**: reemplaza `originales/img/toca-pe-icono-1024.png` / `toca-pe-logo.png`,
  corre `python3 scripts/generar-iconos.py` y sube la versión (v3) en los nombres y en el `<head>`.
- **Al editar una página**: actualiza su `<lastmod>` en `web/sitemap.xml`.
