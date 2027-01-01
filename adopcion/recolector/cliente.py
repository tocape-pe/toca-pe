"""Acceso a internet: descarga páginas y fotos sin sobrecargar a los sitios."""
import json
import re
import time
from urllib.robotparser import RobotFileParser

import requests

class Saturado(requests.RequestException):
    """El sitio pidió bajar el ritmo (HTTP 429): hay que dejar de insistir."""


AGENTE = "Mozilla/5.0 (compatible; adopcion-bot/0.1)"


class Cliente:
    """Descarga páginas con pausa entre pedidos, reintentos y respeto al robots.txt."""

    def __init__(self, base, pausa):
        self.pausa = pausa
        self.sesion = requests.Session()
        self.sesion.headers["User-Agent"] = AGENTE
        self.robots = None
        robots = RobotFileParser()
        try:
            robots.parse(self.texto(base + "/robots.txt").splitlines())
        except requests.HTTPError:
            robots.parse([])  # sin robots.txt, el sitio no pone restricciones
        self.robots = robots

    def texto(self, url):
        if self.robots and not self.robots.can_fetch(AGENTE, url):
            raise RuntimeError(f"robots.txt no permite leer {url}")
        espera = self.pausa
        for intento in range(3):
            time.sleep(espera)
            espera = self.pausa * (4 + 3 * intento)
            try:
                r = self.sesion.get(url, timeout=60)
                if r.status_code < 500 and r.status_code != 429:
                    r.raise_for_status()
                    r.encoding = "utf-8"
                    return r.text
                error = f"HTTP {r.status_code}"
                if r.status_code == 429:
                    pedido = r.headers.get("Retry-After", "")
                    espera = min(int(pedido), 120) if pedido.isdigit() else 30 * (intento + 1)
            except (requests.ConnectionError, requests.Timeout) as e:
                error = str(e)
        if error == "HTTP 429":
            raise Saturado("el sitio pidió bajar el ritmo")
        raise requests.RequestException(error)

    def json(self, url):
        texto = self.texto(url)
        try:
            return json.loads(texto)
        except ValueError:
            inicio = " ".join(re.sub(r"<(script|style).*?</\1>|<[^>]+>", " ", texto, flags=re.S).split())
            raise ValueError(f"respondió una página en vez de datos: {inicio[:150]!r}") from None

    def foto(self, url):
        time.sleep(min(self.pausa, 0.2))
        r = self.sesion.get(url, timeout=60)
        r.raise_for_status()
        return r.content
