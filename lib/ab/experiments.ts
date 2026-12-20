export type AbVariant = "A" | "B";
export type Device = "mobile" | "desktop";
export type AbExperiment = {
  id: string;
  cookieName: string;
  requestHeader: string;
  envPercentVar: string;
  variants: readonly ["A", "B"];
  routes: readonly string[] | "*";
  enabled: boolean;
  ga4UserProperty: string;
};

export const AB_EXPERIMENTS: readonly AbExperiment[] = [{
  id: "redesign_2026",
  cookieName: "pbi_ab_redesign_2026",
  requestHeader: "x-pbi-ab-redesign-2026",
  envPercentVar: "AB_REDESIGN_2026_PERCENT",
  variants: ["A", "B"],
  routes: "*",
  enabled: true,
  ga4UserProperty: "ab_redesign_2026",
}];

export const PREVIEW = "pbi_ab_preview";
export const VISITOR = "pbi_ab_visitor";
export const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
export const PREVIEW_HEADER = "x-pbi-ab-preview";
export const INTERNAL_PATH = "/pbi-render";
export type Assignment = { variant: AbVariant; inExperiment: boolean; isPreview: boolean };
export type Assignments = Record<string, Assignment>;
export const CONTROL: Assignment = { variant: "A", inExperiment: false, isPreview: false };

export function isVariant(value: unknown): value is AbVariant {
  return value === "A" || value === "B";
}

// Solo se invoca desde servidor y proxy. Nunca se publica el porcentaje.
export function getExperimentPercent(exp: AbExperiment): number {
  const raw = process.env[exp.envPercentVar]?.trim() ?? "";
  return exp.enabled && /^\d+$/.test(raw) && Number(raw) <= 100 ? Number(raw) : 0;
}

export function parsePreview(raw?: string) {
  const experiment = AB_EXPERIMENTS.find(exp => exp.enabled && raw?.startsWith(exp.id + ":"));
  const variant = raw?.slice((experiment?.id.length ?? 0) + 1);
  return experiment && isVariant(variant) ? { experiment, variant } : null;
}
