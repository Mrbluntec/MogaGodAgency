// Contrato de estado de la estación de Producción Multimedia.
// Un solo evento por motor activo; `idle` cuando no se está generando nada.

export type Engine = "fish-audio" | "flow-web" | "higgsfield" | "heygen" | "idle";

export interface ProductionStatus {
  engine: Engine;
  /** Texto corto que se muestra en el badge: "Renderizando Escena 03…" */
  text: string;
  /** Escena o toma en curso, si aplica */
  scene?: string | null;
  /** epoch ms del último evento */
  at: number;
}

export const IDLE: ProductionStatus = { engine: "idle", text: "", scene: null, at: 0 };

/** Etiqueta legible por motor, para el badge. */
export const ENGINE_LABEL: Record<Engine, string> = {
  "fish-audio": "Fish Audio",
  "flow-web": "Flow Web",
  higgsfield: "Higgsfield",
  heygen: "HeyGen",
  idle: "En espera",
};

/** Color de acento por motor: el magenta identifica al departamento; los demás matizan. */
export const ENGINE_COLOR: Record<Engine, string> = {
  "fish-audio": "#22d3ee",
  "flow-web": "#a855f7",
  higgsfield: "#f59e0b",
  heygen: "#34d399",
  idle: "#6b7280",
};

export const STATION_HEX = "#a855f7";
