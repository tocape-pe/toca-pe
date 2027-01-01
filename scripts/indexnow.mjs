// Envía todas las URLs de web/sitemap.xml y web/cartelera/sitemap.xml a IndexNow (Bing, Yandex, Seznam, Naver...).
// Uso: npm run indexnow   (requiere Node 18 o superior, sin dependencias)
// La clave es el nombre del archivo web/<clave>.txt, que se publica en https://toca.pe/<clave>.txt
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const HOST = 'toca.pe';

const archivoClave = readdirSync(WEB).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!archivoClave) throw new Error('No encontré web/<clave>.txt');
const key = archivoClave.replace('.txt', '');

// El de la cartelera lo escribe su propio repositorio y puede no estar
const mapas = ['sitemap.xml', 'cartelera/sitemap.xml'].map((f) => join(WEB, f)).filter(existsSync);
const sitemap = mapas.map((f) => readFileSync(f, 'utf8')).join('\n');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${archivoClave}`, urlList })
});
console.log(`IndexNow: ${r.status} ${r.statusText} (${urlList.length} URLs)`);
// 200 = recibido, 202 = recibido y pendiente de validar la clave
if (![200, 202].includes(r.status)) {
  console.log(await r.text());
  process.exit(1);
}
