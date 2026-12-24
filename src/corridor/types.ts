/** Shared types for the 3D wireframe corridor portfolio. */

export type CorridorSurface = "left" | "right" | "ceiling" | "floor";

export interface CorridorPlacement {
  surface: CorridorSurface;
  z: number;
  /** -1 = floor edge … +1 = upper wall edge for walls; lateral offset for ceiling/floor. */
  centerAlong: number;
  /** Panel size along the corridor Z axis. */
  width: number;
  /** Panel size along the surface cross-section. */
  height: number;
  /** Float distance off the wireframe surface. */
  offset: number;
}

export type RGB = [number, number, number];

export interface CorridorPalette {
  c0: RGB;
  c1: RGB;
  c2: RGB;
  c3: RGB;
}

export interface CorridorSpec {
  label: string;
  value: string;
}

export type CorridorKind = "project" | "repo" | "profile" | "contact";

export type CorridorFilter = "PROJECTS" | "PROFILE" | "CONTACT";

export interface CorridorPiece {
  id: string;
  index: string;
  title: string;
  category: string;
  client: string;
  year: string;
  accent: string;
  format: string;
  summary: string;
  description: string;
  highlights?: string[];
  specs: CorridorSpec[];
  placement: CorridorPlacement;
  palette: CorridorPalette;
  /** Selects one of the six animated GLSL artwork shaders (0–5). */
  shaderMode: number;
  /** CSS background used for the index thumbnail. */
  thumbCss: string;
  filter: CorridorFilter;
  kind: CorridorKind;
  repoUrl?: string;
}
