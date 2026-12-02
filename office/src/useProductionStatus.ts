import { useEffect, useRef, useState } from "react";
import { IDLE, type ProductionStatus } from "./productionStatus";

const URL_WS = (import.meta as any)?.env?.VITE_OFFICE_WS ?? "ws://localhost:8787/ws";
const URL_SSE = (import.meta as any)?.env?.VITE_OFFICE_SSE ?? "http://localhost:8787/events";

/**
 * Estado en vivo de la estación. WebSocket con reintento exponencial; si el navegador o la red
 * bloquean WS, cae a SSE sin cambiar la interfaz. Si el bus no está arriba, la estación muestra
 * `idle` — nunca un estado inventado.
 */
export function useProductionStatus(): ProductionStatus {
  const [status, setStatus] = useState<ProductionStatus>(IDLE);
  const retry = useRef(0);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let es: EventSource | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let closed = false;

    const parse = (raw: string) => {
      try {
        const p = JSON.parse(raw);
        if (p && typeof p.engine === "string") setStatus({ ...IDLE, ...p });
      } catch { /* evento corrupto: se ignora, no se inventa estado */ }
    };

    const openSSE = () => {
      es = new EventSource(URL_SSE);
      es.onmessage = (e) => parse(e.data);
      es.onerror = () => { es?.close(); es = null; };
    };

    const openWS = () => {
      try { ws = new WebSocket(URL_WS); } catch { openSSE(); return; }
      ws.onopen = () => { retry.current = 0; };
      ws.onmessage = (e) => parse(e.data);
      ws.onclose = () => {
        if (closed) return;
        retry.current = Math.min(retry.current + 1, 6);
        if (retry.current >= 3) { openSSE(); return; }
        timer = setTimeout(openWS, 500 * 2 ** retry.current);
      };
      ws.onerror = () => { /* onclose se encarga */ };
    };

    openWS();
    return () => {
      closed = true;
      if (timer) clearTimeout(timer);
      ws?.close(); es?.close();
    };
  }, []);

  return status;
}
