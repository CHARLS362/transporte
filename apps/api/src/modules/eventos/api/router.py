"""Capa HTTP del módulo eventos: esquemas Pydantic del contrato y endpoints."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field

from ...voz.application.leer_alerta import LeerAlerta
from ..application.estado_rutas import estado_de_rutas, rutas_desde_geojson, simular_cierre
from ..application.use_cases import EventoNoEncontradoError, ServicioEventos
from ..domain.entities import Estado, EventoVial, Fuente, Origen, Severidad, TipoEvento

router = APIRouter(prefix="/api/v1", tags=["eventos"])


class EventoOut(BaseModel):
    id: str
    tipo: str
    severidad: str
    descripcion: str
    lugar: str
    lat: float
    lon: float
    corredor_id: str | None
    fuente: str
    confianza: float
    estado: str
    origen: str
    creado_en: datetime

    @classmethod
    def de(cls, e: EventoVial) -> EventoOut:
        return cls(id=e.id, tipo=e.tipo.value, severidad=e.severidad.value, descripcion=e.descripcion,
                   lugar=e.lugar, lat=e.lat, lon=e.lon, corredor_id=e.corredor_id, fuente=e.fuente.value,
                   confianza=e.confianza, estado=e.estado.value, origen=e.origen.value, creado_en=e.creado_en)


class ReporteIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    texto: str = Field(min_length=5, max_length=500)
    lugar_id: str | None = None
    fuente: Literal["ciudadano", "operador"] = "ciudadano"


class ResumenOut(BaseModel):
    activos: int
    por_severidad: dict[str, int]
    por_tipo: dict[str, int]
    ultimo_evento_en: datetime | None


class AlertaOut(BaseModel):
    texto: str
    idioma: str = "es"


def _servicio(request: Request) -> ServicioEventos:
    return request.app.state.servicio_eventos


def _evento_o_404(servicio: ServicioEventos, evento_id: str) -> EventoVial:
    try:
        return servicio.obtener(evento_id)
    except EventoNoEncontradoError:
        raise HTTPException(status_code=404, detail=f"No existe el evento '{evento_id}'.") from None


@router.get("/eventos", response_model=list[EventoOut])
def listar_eventos(request: Request, estado: Literal["activo", "todos"] = "todos") -> list[EventoOut]:
    return [EventoOut.de(e) for e in _servicio(request).listar(solo_activos=estado == "activo")]


@router.post("/reportes", response_model=EventoOut, status_code=201)
def crear_reporte(request: Request, reporte: ReporteIn) -> EventoOut:
    evento = _servicio(request).reportar(reporte.texto, Fuente(reporte.fuente), reporte.lugar_id)
    return EventoOut.de(evento)


@router.post("/eventos/{evento_id}/resolver", response_model=EventoOut)
def resolver_evento(request: Request, evento_id: str) -> EventoOut:
    servicio = _servicio(request)
    _evento_o_404(servicio, evento_id)
    return EventoOut.de(servicio.resolver(evento_id))


@router.get("/eventos/{evento_id}/alerta", response_model=AlertaOut)
def alerta_texto(request: Request, evento_id: str) -> AlertaOut:
    lector: LeerAlerta = request.app.state.leer_alerta
    return AlertaOut(texto=lector.texto(_evento_o_404(_servicio(request), evento_id)))


@router.get("/eventos/{evento_id}/alerta.mp3", responses={200: {"content": {"audio/mpeg": {}}}, 204: {}})
def alerta_audio(request: Request, evento_id: str) -> Response:
    lector: LeerAlerta = request.app.state.leer_alerta
    audio = lector.audio(_evento_o_404(_servicio(request), evento_id))
    if audio is None:
        return Response(status_code=204, headers={"X-TTS-Fallback": "browser"})
    return Response(content=audio, media_type="audio/mpeg", headers={"Cache-Control": "public, max-age=3600"})


@router.get("/resumen", response_model=ResumenOut)
def resumen(request: Request) -> ResumenOut:
    r = _servicio(request).resumen()
    return ResumenOut(activos=r.activos, por_severidad=r.por_severidad, por_tipo=r.por_tipo,
                      ultimo_evento_en=r.ultimo_evento_en)


@router.get("/lugares")
def lugares(request: Request) -> list[dict]:
    return [{"id": lg.id, "nombre": lg.nombre, "lat": lg.lat, "lon": lg.lon, "corredor_id": lg.corredor_id}
            for lg in request.app.state.lugares.listar()]


@router.get("/corredores")
def corredores(request: Request) -> dict:
    return request.app.state.corredores


class EstadoRutaOut(BaseModel):
    id: str
    codigo: str
    nombre: str
    categoria: str
    estado: Literal["fluida", "lenta", "interrumpida"]
    eventos: list[str]
    velocidad_relativa: float


@router.get("/rutas/estado", response_model=list[EstadoRutaOut])
def estado_rutas(request: Request) -> list[EstadoRutaOut]:
    """Estado de cada ruta según incidentes activos a menos de 120 m (urbano) o 400 m (interurbano)."""
    rutas = rutas_desde_geojson(request.app.state.corredores)
    return [EstadoRutaOut(id=e.ruta.id, codigo=e.ruta.codigo, nombre=e.ruta.nombre, categoria=e.ruta.categoria,
                          estado=e.estado.value, eventos=list(e.eventos), velocidad_relativa=e.velocidad_relativa)
            for e in estado_de_rutas(rutas, _servicio(request).listar(solo_activos=True))]


@router.get("/planificacion/cierre")
def planificar_cierre(request: Request, lugar_id: str) -> dict:
    """Simula cerrar un tramo por mantenimiento: rutas afectadas y rutas alternas cercanas (no modifica datos)."""
    lugar = next((lg for lg in request.app.state.lugares.listar() if lg.id == lugar_id), None)
    if lugar is None:
        raise HTTPException(status_code=404, detail=f"Lugar '{lugar_id}' no existe")
    cierre = EventoVial(id="simulacion-cierre", tipo=TipoEvento.OBRA, severidad=Severidad.CRITICA,
                        descripcion="Cierre por mantenimiento (simulación)", lugar=lugar.nombre, lat=lugar.lat,
                        lon=lugar.lon, corredor_id=lugar.corredor_id, fuente=Fuente.OPERADOR, confianza=1.0,
                        estado=Estado.ACTIVO, origen=Origen.DEMOSTRACION, creado_en=datetime.now())
    resultado = simular_cierre(rutas_desde_geojson(request.app.state.corredores),
                               _servicio(request).listar(solo_activos=True), cierre)
    return {"lugar": {"id": lugar.id, "nombre": lugar.nombre, "lat": lugar.lat, "lon": lugar.lon}, **resultado}
