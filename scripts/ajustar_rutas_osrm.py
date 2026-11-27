"""Ajusta los trazos de rutas viales a la red vial real de OpenStreetMap usando OSRM.

Los corredores de referencia son polilíneas de pocos puntos (rectas entre hitos). Este script
enruta por las vías entre esos mismos hitos y guarda la geometría resultante, para que el mapa
dibuje el tráfico sobre calles y carreteras reales.

Uso (una vez, con internet; el resultado queda versionado y la app funciona sin red):
    python scripts/ajustar_rutas_osrm.py

Solo se envían coordenadas públicas de hitos viales; ningún dato personal.
"""

from __future__ import annotations

import json
import math
import sys
import time
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
BASE = REPO / ".agents" / "skills" / "puno-geo-domain" / "references" / "corredores_puno.geojson"
JULIACA = REPO / "data" / "seeds" / "rutas_urbanas_juliaca.geojson"
SALIDA = REPO / "data" / "seeds" / "rutas_viales.geojson"
OSRM = "https://router.project-osrm.org/route/v1/driving/"
SIN_VIA = {"lacustre"}  # rutas por agua: se dejan como están
MAX_DESVIO = 1.9  # si la ruta por vías es > 1.9× la polilínea original, se marca para revisión


def _dist_km(a: list[float], b: list[float]) -> float:
    la1, la2 = math.radians(a[1]), math.radians(b[1])
    dla, dlo = la2 - la1, math.radians(b[0] - a[0])
    h = math.sin(dla / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin(dlo / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def _largo(coords: list[list[float]]) -> float:
    return sum(_dist_km(coords[i], coords[i + 1]) for i in range(len(coords) - 1))


def quitar_retrocesos(coords: list[list[float]], max_km: float = 0.8) -> list[list[float]]:
    """Elimina idas y vueltas cortas (el enrutador entra a una calle para tocar un hito y regresa)."""
    salida: list[list[float]] = []
    indice: dict[tuple[float, float], int] = {}
    for p in coords:
        k = (round(p[0], 5), round(p[1], 5))
        j = indice.get(k)
        if j is not None and _largo(salida[j:] + [p]) <= max_km:
            for q in salida[j + 1:]:
                indice.pop((round(q[0], 5), round(q[1], 5)), None)
            del salida[j + 1:]
            continue
        indice[k] = len(salida)
        salida.append(p)
    return salida


def enrutar(coords: list[list[float]]) -> tuple[list[list[float]], float]:
    puntos = ";".join(f"{lon:.5f},{lat:.5f}" for lon, lat in coords)
    url = f"{OSRM}{puntos}?overview=full&geometries=geojson&continue_straight=true"
    req = urllib.request.Request(url, headers={"User-Agent": "altiplanoflow-route-snapper/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        datos = json.load(r)
    if datos.get("code") != "Ok":
        raise RuntimeError(datos.get("message", datos.get("code")))
    coords_via = quitar_retrocesos([[round(x, 6), round(y, 6)] for x, y in datos["routes"][0]["geometry"]["coordinates"]])
    return coords_via, _largo(coords_via)


def hitos_de_control(coords: list[list[float]], categoria: str) -> list[list[float]]:
    """Inicio, fin y (en rutas urbanas) el hito central: el enrutador elige las vías principales
    entre ellos. Forzar cada hito intermedio de referencia genera zigzags por calles secundarias."""
    if categoria == "interprovincial" or len(coords) <= 3:
        return [coords[0], coords[-1]] if categoria == "interprovincial" else coords
    return [coords[0], coords[len(coords) // 2], coords[-1]]


def ajustar(feature: dict) -> dict:
    p = feature["properties"]
    # "hitos" (si existe) son los puntos de control originales: el script es repetible sobre su propia salida.
    original = p.get("hitos") or feature["geometry"]["coordinates"]
    via, km = enrutar(hitos_de_control(original, p.get("category", "")))
    ratio = km / max(_largo(original), 0.01)
    estado = "ajustada" if ratio <= MAX_DESVIO else "revisar"
    print(f"  {p['id']:<28} {len(original):>2} hitos -> {len(via):>4} vértices, {km:6.1f} km, x{ratio:.2f} {estado}")
    if estado == "revisar":
        return feature  # no se arriesga un desvío sin criterio: se conserva el trazo de referencia
    nuevo = json.loads(json.dumps(feature))
    nuevo["geometry"]["coordinates"] = via
    nuevo["properties"]["geometria"] = "ajustada a vías OSM (OSRM)"
    nuevo["properties"]["hitos"] = original
    nuevo["properties"]["distancia_km"] = round(km, 1)
    return nuevo


def main() -> int:
    base = json.loads(BASE.read_text(encoding="utf-8"))
    print("Corredores regionales y urbanos de Puno:")
    viales = []
    for f in base["features"]:
        if f["geometry"]["type"] != "LineString" or f["properties"].get("category") in SIN_VIA:
            continue
        viales.append(ajustar(f))
        time.sleep(1)  # cortesía con el servidor público de OSRM
    SALIDA.write_text(json.dumps({"type": "FeatureCollection", "name": "rutas_viales_ajustadas",
                                  "features": viales}, ensure_ascii=False, indent=1), encoding="utf-8")

    print("Rutas urbanas de Juliaca:")
    jul = json.loads(JULIACA.read_text(encoding="utf-8"))
    jul["features"] = [ajustar(f) for f in jul["features"]]
    JULIACA.write_text(json.dumps(jul, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Listo: {SALIDA.relative_to(REPO)} y {JULIACA.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
