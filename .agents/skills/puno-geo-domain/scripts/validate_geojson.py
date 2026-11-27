#!/usr/bin/env python3
"""Valida geometrías GeoJSON contra el bounding box oficial de la Región Puno.

Reglas de puno-geo-domain:
- Proyección de intercambio: EPSG:4326 ([lng, lat])
- Bounding box válido: lat [-17.3, -13.0], lng [-71.2, -68.8]
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

LAT_MIN, LAT_MAX = -17.3, -13.0
LNG_MIN, LNG_MAX = -71.2, -68.8


def iter_positions(geometry: dict[str, Any]) -> list[tuple[float, float]]:
    gtype = geometry.get("type")
    coords = geometry.get("coordinates", [])
    points: list[tuple[float, float]] = []

    if gtype == "Point":
        points.append((float(coords[0]), float(coords[1])))
    elif gtype in {"LineString", "MultiPoint"}:
        for pt in coords:
            points.append((float(pt[0]), float(pt[1])))
    elif gtype in {"Polygon", "MultiLineString"}:
        for ring in coords:
            for pt in ring:
                points.append((float(pt[0]), float(pt[1])))
    elif gtype == "MultiPolygon":
        for poly in coords:
            for ring in poly:
                for pt in ring:
                    points.append((float(pt[0]), float(pt[1])))
    else:
        raise ValueError(f"Tipo de geometría no soportado: {gtype}")
    return points


def validate_file(path: Path) -> list[str]:
    errors: list[str] = []
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("type") != "FeatureCollection":
        return [f"{path}: debe ser FeatureCollection"]

    features = data.get("features", [])
    if not features:
        return [f"{path}: no contiene features"]

    for idx, feature in enumerate(features):
        props = feature.get("properties", {})
        fid = props.get("id", f"feature_{idx}")
        geom = feature.get("geometry")
        if not geom:
            errors.append(f"{fid}: geometría vacía")
            continue
        try:
            positions = iter_positions(geom)
        except Exception as exc:
            errors.append(f"{fid}: {exc}")
            continue
        for lng, lat in positions:
            if not (LAT_MIN <= lat <= LAT_MAX and LNG_MIN <= lng <= LNG_MAX):
                errors.append(
                    f"{fid}: coordenada fuera de Región Puno (lat={lat}, lng={lng})"
                )
    return errors


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    default_targets = [
        repo_root
        / ".agents"
        / "skills"
        / "puno-geo-domain"
        / "references"
        / "corredores_puno.geojson",
    ]
    seeds_geojson = repo_root / "data" / "seeds" / "corredores_puno.geojson"
    if seeds_geojson.exists():
        default_targets.append(seeds_geojson)

    targets = [Path(arg) for arg in sys.argv[1:]] if len(sys.argv) > 1 else default_targets

    all_errors: list[str] = []
    validated_count = 0
    for target in targets:
        if not target.exists():
            all_errors.append(f"Archivo no encontrado: {target}")
            continue
        validated_count += 1
        all_errors.extend(validate_file(target))

    if all_errors:
        for err in all_errors:
            print(f"[ERROR] {err}", file=sys.stderr)
        return 1

    print(f"[OK] {validated_count} archivo(s) GeoJSON validado(s) dentro de la Región Puno.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
