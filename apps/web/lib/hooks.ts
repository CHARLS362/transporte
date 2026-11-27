"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, type EstadoRuta, type EventoVial, type Lugar, type Resumen } from "@/lib/api";

const POLL_MS = 3000;

/** Estado vial en vivo: eventos activos + resumen (polling), lugares y corredores (una vez). */
export function useEstadoVial() {
  const [eventos, setEventos] = useState<EventoVial[]>([]);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [corredores, setCorredores] = useState<GeoJSON.FeatureCollection | null>(null);
  const [estadoRutas, setEstadoRutas] = useState<EstadoRuta[]>([]);
  const [conectado, setConectado] = useState(true);

  const refrescar = useCallback(async () => {
    try {
      const [ev, rs, er] = await Promise.all([api.eventos(), api.resumen(), api.estadoRutas()]);
      setEventos(ev);
      setResumen(rs);
      setEstadoRutas(er);
      setConectado(true);
    } catch {
      setConectado(false);
    }
  }, []);

  // Capas estáticas con reintento: si la API no estaba lista al abrir la página, se cargan en el siguiente ciclo.
  const estaticos = useRef({ lugares: false, corredores: false });
  const cargarEstaticos = useCallback(() => {
    if (!estaticos.current.lugares) api.lugares().then((l) => { setLugares(l); estaticos.current.lugares = true; }).catch(() => undefined);
    if (!estaticos.current.corredores) api.corredores().then((c) => { setCorredores(c); estaticos.current.corredores = true; }).catch(() => undefined);
  }, []);

  useEffect(() => {
    refrescar();
    cargarEstaticos();
    const t = setInterval(() => { refrescar(); cargarEstaticos(); }, POLL_MS);
    return () => clearInterval(t);
  }, [refrescar, cargarEstaticos]);

  return { eventos, resumen, lugares, corredores, estadoRutas, conectado, refrescar };
}

/** Reproduce la alerta: MP3 de ElevenLabs si la API lo entrega (200); si no (204/red), voz del navegador. */
export function useAlertaHablada() {
  const [reproduciendo, setReproduciendo] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const escuchar = useCallback(async (evento: EventoVial) => {
    setReproduciendo(evento.id);
    const terminar = () => setReproduciendo(null);
    try {
      const resp = await fetch(api.alertaAudioUrl(evento.id));
      if (resp.status === 200) {
        const url = URL.createObjectURL(await resp.blob());
        audioRef.current?.pause();
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => { terminar(); URL.revokeObjectURL(url); };
        await audio.play();
        return;
      }
      const { texto } = await api.alertaTexto(evento.id);
      const frase = new SpeechSynthesisUtterance(texto);
      frase.lang = "es-PE";
      frase.onend = terminar;
      speechSynthesis.cancel();
      speechSynthesis.speak(frase);
    } catch {
      terminar();
    }
  }, []);

  /** Varias alertas seguidas (modo conductor): cola de speechSynthesis, que encadena las frases sola. */
  const escucharVarias = useCallback(async (eventos: EventoVial[]) => {
    if (eventos.length === 0) return;
    setReproduciendo("varias");
    try {
      const textos = await Promise.all(eventos.map((e) => api.alertaTexto(e.id).then((r) => r.texto)));
      speechSynthesis.cancel();
      textos.forEach((texto, i) => {
        const frase = new SpeechSynthesisUtterance(texto);
        frase.lang = "es-PE";
        if (i === textos.length - 1) frase.onend = () => setReproduciendo(null);
        speechSynthesis.speak(frase);
      });
    } catch {
      setReproduciendo(null);
    }
  }, []);

  return { reproduciendo, escuchar, escucharVarias };
}
