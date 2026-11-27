from datetime import UTC, datetime

import pytest

from src.modules.eventos.domain.entities import (
    Estado,
    EventoVial,
    Fuente,
    FueraDeRegionError,
    Lugar,
    Origen,
    Severidad,
    TipoEvento,
)
from src.modules.eventos.domain.services import calcular_confianza, clasificar_reporte, resolver_lugar

LUGARES = [
    Lugar("puente-maravillas-juliaca", "Puente Maravillas, Juliaca", -15.5137, -70.117, "corredor-pe3s", ("puente", "maravillas")),
    Lugar("caracoto", "Caracoto", -15.5664, -70.1021, "corredor-pe3s", ("caracoto",)),
]


@pytest.mark.parametrize(
    ("texto", "tipo"),
    [
        ("Bloqueo en la vía", TipoEvento.BLOQUEO),
        ("Granizada en la pista", TipoEvento.GRANIZO),
        ("Mucha neblina", TipoEvento.NEBLINA),
        ("Choque de dos autos", TipoEvento.ACCIDENTE),
        ("Hay un perro cruzando", TipoEvento.OTRO),
    ],
)
def test_clasifica_tipo(texto, tipo):
    assert clasificar_reporte(texto)[0] is tipo


def test_escala_severidad_con_palabras_de_gravedad():
    assert clasificar_reporte("bloqueo en el puente")[1] is Severidad.ALTA
    assert clasificar_reporte("BLOQUEO TOTAL en el puente")[1] is Severidad.CRITICA


def test_resolver_lugar_por_alias_sin_tildes():
    assert resolver_lugar("Granizo en CARACOTO", LUGARES).id == "caracoto"


def test_resolver_lugar_prioriza_id_explicito():
    assert resolver_lugar("puente", LUGARES, lugar_id="caracoto").id == "caracoto"


def test_resolver_lugar_sin_coincidencia():
    assert resolver_lugar("en algún lugar", LUGARES) is None


def test_confianza_operador_mayor_y_crece_con_corroboracion():
    assert calcular_confianza(Fuente.OPERADOR) > calcular_confianza(Fuente.CIUDADANO)
    assert calcular_confianza(Fuente.CIUDADANO, 2) > calcular_confianza(Fuente.CIUDADANO, 0)
    assert calcular_confianza(Fuente.OPERADOR, 50) <= 0.99


def test_evento_rechaza_coordenadas_fuera_de_puno():
    with pytest.raises(FueraDeRegionError):
        EventoVial("x", TipoEvento.OTRO, Severidad.BAJA, "texto", "Lima", -12.04, -77.03, Fuente.CIUDADANO,
                   0.5, Estado.ACTIVO, Origen.REAL, datetime.now(UTC))


def test_dominio_no_importa_frameworks():
    import pathlib

    dominio = pathlib.Path(__file__).resolve().parents[1] / "src" / "modules"
    for archivo in dominio.glob("*/domain/*.py"):
        contenido = archivo.read_text(encoding="utf-8")
        for prohibido in ("fastapi", "pydantic", "httpx", "sqlalchemy", "starlette"):
            assert f"import {prohibido}" not in contenido and f"from {prohibido}" not in contenido, archivo
