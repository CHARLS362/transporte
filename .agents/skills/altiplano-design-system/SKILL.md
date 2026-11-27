---
name: altiplano-design-system
description: Sistema de diseño de la interfaz de AltiplanoFlow AI - tokens de color "sala de control nocturna", tipografía Archivo, hitos kilométricos, íconos de incidente propios, vistas por rol (municipal, pasajero, conductor, turista), mapa 3D con flota simulada y reglas de movimiento estilo Emil Kowalski. Usar al crear o modificar cualquier pantalla, componente, ícono o animación en apps/web.
---

# Sistema de diseño Altiplano

## 1. Principio rector
**Una pantalla, una verdad, cuatro preguntas.** Todos los roles ven el mismo `EventoVial`; cada rol responde una sola pregunta y solo muestra las acciones que necesita. Si un elemento no ayuda a responder la pregunta del rol, se quita.

| Rol | Pregunta | Acciones permitidas |
| :--- | :--- | :--- |
| Municipalidad | ¿Qué está pasando y qué atiendo primero? | Reportar, escuchar, marcar resuelto |
| Pasajero | ¿Hay problemas en mi camino? | Reportar, escuchar |
| Conductor | ¿Qué debo saber antes de salir? | Un botón grande "Escuchar alertas graves" (manos libres) |
| Turista | ¿Llego a tiempo al aeropuerto? | Veredicto ES/EN de la ruta PE-3S; escuchar |

## 2. Tokens (`apps/web/app/globals.css`)
| Token | Valor | Uso |
| :--- | :--- | :--- |
| `--noche` | `#07182A` | Fondo base (lago de noche) |
| `--panel` | `#0B2238` | Riel lateral |
| `--ocre` | `#E0A43A` | Acento único: acción primaria, hitos, contador |
| `--nieve` | `#EEF4FA` | Texto y botones secundarios claros |
| `--niebla` | `#9FB3C8` | Texto secundario |
| `--linea` | `#1D3B58` | Separadores (no sombras) |
| Severidad | baja `#15803D` · media `#B45309` · alta `#C2410C` · crítica `#B91C1C` | Único color fuerte en datos |

- Tipografía: **Archivo** (una sola familia), 400/500/700/800. Sin mayúsculas sostenidas en etiquetas.
- Estructura: el riel derecho es **un panel continuo dividido por líneas**, no tarjetas apiladas con sombra.
- Elemento memorable único: los **hitos kilométricos** del encabezado (resumen). No repetir ese recurso en otro lugar.

## 3. Íconos
- `components/IconoIncidente.tsx`: rejilla 24×24, trazo 2 px, extremos redondeados, `currentColor`, `aria-hidden`.
- Un ícono por `TipoEvento` + `voz`. Prohibido usar emojis como íconos o mezclar librerías.

## 4. Mapa
- MapLibre con teselas OSM en **modo noche por filtro raster** (sin API keys).
- Vista 3D por defecto (pitch 52°, bearing −18°) con conmutador "Vista 3D / Vista plana".
- Un solo momento orquestado: vuelo de cámara inicial al cargar.
- Flota **simulada** sobre los corredores reales (`lib/flota.ts`), siempre rotulada como simulación. En producción se reemplaza por GPS con el mismo GeoJSON.
- Actualizaciones con `source.setData()`; nunca recrear capas.

## 5. Movimiento (principios de Emil Kowalski)
- Curva por defecto `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; duraciones 150–250 ms.
- Animar solo `transform` y `opacity`. Al presionar: `scale(0.97)`.
- Animar solo lo que informa un cambio (evento nuevo, mensaje, veredicto). Nada de animaciones decorativas en cada tarjeta.
- Hover solo en dispositivos con hover (`@media (hover: hover)`).
- `prefers-reduced-motion`: sin bucle de flota, sin vuelo de cámara, transiciones ~0.

## 6. Texto
- Escribir desde el usuario: "Publicar reporte" → mensaje "Reporte publicado". Mismo verbo en todo el flujo.
- Errores que dicen qué pasó y qué hacer; vacíos que invitan a actuar.
- "Datos de demostración" visible siempre que haya seeds o flota simulada.

## 7. Calidad mínima
- Contraste ≥ 4.5:1, objetivos táctiles ≥ 44 px, foco visible (`--foco`), responsive hasta 375 px.
- Componentes pequeños con una responsabilidad (`Encabezado`, `FormularioReporte`, `ListaEventos`, `PanelesRol`, `MapaEventos`) y lógica en hooks (`lib/hooks.ts`).
