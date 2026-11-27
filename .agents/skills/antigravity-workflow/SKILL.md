---
name: antigravity-workflow
description: Cómo trabaja Google Antigravity en AltiplanoFlow AI - carril de frontend (apps/web), uso de su agente de navegador para verificar la interfaz, artefactos de plan y revisión, y límites para no pisar a Claude Code ni a Codex. Usar al abrir el repo en Antigravity, al asignarle tareas de interfaz o al revisar lo que entrega.
---

# Antigravity en el proyecto

## 1. Cómo carga el contexto
- Antigravity lee las skills del workspace desde **`.agents/skills/`** (la misma fuente única del repo) y las reglas de **`AGENTS.md`**. Confirmar en el menú *Customizations* del panel del agente que aparecen las skills.
- Abrir la carpeta raíz del repo como workspace (no `apps/web` sola), para que vea `AGENTS.md` y el contrato.

## 2. Qué le toca (carril C)
Dueño de **`apps/web/`**:
- Página única `/` con: mapa MapLibre centrado en Puno–Juliaca (aprox. −15.6, −70.1, zoom 9), lista de eventos ordenada por hora, formulario "Reportar incidente" (tipo, descripción, lugar de una lista del seed) y botón "Escuchar alerta".
- Polling a `GET {NEXT_PUBLIC_API_URL}/eventos` cada 2 s.
- Rótulo visible "Datos de demostración".
- Alto contraste (skill `maplibre-command-ui`): texto ≥ 4.5:1, botones ≥ 44 px, legible al sol.
- Tipos TypeScript generados o copiados **desde** `packages/contracts/` (no inventar campos).

No le toca: `apps/api/`, `packages/contracts/`, `data/`.

## 3. Ventaja que hay que aprovechar: su navegador
Pedirle que **verifique en el navegador** cada entrega: abrir `http://localhost:3000`, enviar un reporte y comprobar que aparece en el mapa; capturar pantalla para `docs/sprint/capturas/`. Si la API aún no está lista (antes de T=30), usar un mock local en `apps/web/lib/mock-eventos.ts` detrás de `NEXT_PUBLIC_USE_MOCK=1`.

## 4. Encargo inicial sugerido (pegar en Antigravity en T=5)
```
Lee AGENTS.md y las skills hackathon-1h-sprint, antigravity-workflow y maplibre-command-ui.
Crea apps/web con Next.js + TypeScript + maplibre-gl según el carril C.
Solo escribe en apps/web/. Usa NEXT_PUBLIC_USE_MOCK=1 hasta que la API exista.
Terminado cuando: npm run build pasa y en el navegador se ve el mapa con los eventos mock.
Al terminar, actualiza tu fila en docs/sprint/BOARD.md con la plantilla de traspaso.
```

## 5. Revisión
- Modo de revisión de Antigravity: pedir el plan (artefacto) antes de ejecutar si la tarea toca más de 5 archivos.
- Claude Code revisa la entrega con `run` + navegador integrado y `design:accessibility-review` si sobra tiempo.
