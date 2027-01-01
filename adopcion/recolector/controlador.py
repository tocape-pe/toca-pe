"""Controlador: pide los animales a cada fuente y se los entrega al modelo."""
from .cliente import Cliente
from .fuentes import FUENTES
from .modelo import Repositorio
from . import afiches, recortes

RECORTES_POR_VEZ = 60


def actualizar(carpeta, limite=None, pausa=1.0):
    repositorio = Repositorio(carpeta)
    anteriores = repositorio.cargar()
    animales, fallas, sin_respuesta, descargas, leidas = [], [], [], {}, 0

    for fuente in FUENTES:
        try:
            cliente = Cliente(fuente.BASE, pausa)
            nuevos, avisos = fuente.leer(cliente, anteriores, limite)
        except Exception as e:  # si un sitio falla, los demás se actualizan igual
            fallas.append(f"{fuente.NOMBRE}: {e}; se conservan sus datos anteriores")
            sin_respuesta.append(fuente.NOMBRE)
            animales += [a for a in anteriores.values() if a["fuente"] == fuente.NOMBRE]
            continue
        leidas += 1
        animales += nuevos
        fallas += avisos
        descargas[fuente.NOMBRE] = (cliente, fuente)
    if not leidas or not animales:
        raise RuntimeError("No se pudo leer ninguna fuente; no se tocó el archivo anterior. " + " | ".join(fallas))

    def descargar(animal):
        if animal["fuente"] not in descargas:
            raise ValueError("su fuente no respondió")
        cliente, fuente = descargas[animal["fuente"]]
        return cliente.foto(fuente.miniatura(animal["fotos"][0]))

    nuevas, borradas = repositorio.guardar_fotos(animales, descargar, fallas)
    try:
        repositorio.marcar_afiches(animales, anteriores, afiches.Lector() if afiches.disponible() else None)
    except Exception as e:  # sin esto se publican las fotos como están
        fallas.append(f"afiches: {e}")
    recortador = None
    try:
        recortador = recortes.Recortador() if recortes.disponible() else None
    except Exception as e:  # sin el modelo no hay recortes nuevos, pero se conservan los anteriores
        fallas.append(f"recortes: {e}")
    try:
        repositorio.guardar_recortes(animales, anteriores, recortador, RECORTES_POR_VEZ)
    except Exception as e:  # la portada funciona sin recortes: no debe impedir publicar
        fallas.append(f"recortes: {e}")
    repositorio.guardar(animales, fallas, sin_respuesta)

    ids = {x["id"] for x in animales}
    return {
        "Animales": len(animales),
        "Por fuente": {f.NOMBRE: sum(a["fuente"] == f.NOMBRE for a in animales) for f in FUENTES},
        "Nuevos": [x["nombre"] for x in animales if x["id"] not in anteriores],
        "Ya no están": [x["nombre"] for i, x in anteriores.items() if i not in ids],
        "Con silueta": sum(bool(a.get("recorte")) for a in animales),
        "Afiches": sum(bool(a.get("afiche")) for a in animales),
        "Fotos nuevas": nuevas,
        "Fotos borradas": borradas,
        "Fallas": fallas,
    }
