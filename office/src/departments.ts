import raw from "../data/departments.json";

export interface Department {
  n: number;
  slug: string;
  name: string;
  short: string;
  color: string;
  x: number;
  z: number;
  agents: string[];
  live?: boolean;
}

export interface FloorConfig {
  width: number;
  depth: number;
  cell: number;
}

export const FLOOR: FloorConfig = raw.floor;
export const CENTER = raw.center;
export const DEPARTMENTS: Department[] = raw.departments;

/** Agentes únicos desplegables (Moga manda y no se sienta en ninguna estación). */
export const UNIQUE_AGENTS = [...new Set(DEPARTMENTS.flatMap((d) => d.agents))];
