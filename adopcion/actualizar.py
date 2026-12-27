"""Actualiza la lista de animales en adopción.

    python actualizar.py                              # todo, en sitio/
    python actualizar.py --limite 5 --carpeta prueba  # prueba rápida
"""
import argparse

from recolector.controlador import actualizar

if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Actualiza la lista de animales en adopción")
    p.add_argument("--carpeta", default="sitio", help="dónde guardar animales.json y fotos/")
    p.add_argument("--limite", type=int, help="máximo de animales por fuente, para pruebas")
    p.add_argument("--pausa", type=float, default=1.0, help="segundos entre pedidos")
    a = p.parse_args()
    for titulo, valor in actualizar(a.carpeta, a.limite, a.pausa).items():
        print(f"{titulo}: {valor}")
