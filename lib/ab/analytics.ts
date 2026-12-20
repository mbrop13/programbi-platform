import { AB_EXPERIMENTS, type Assignments } from "./experiments";

let current: Assignments = {};
const seen = new Set<string>();

export function registerAssignments(assignments: Assignments) {
  current = assignments;
  return () => { if (current === assignments) current = {}; };
}

export function measurable(assignments: Assignments) {
  if (Object.values(assignments).some(a => a.isPreview)) return [];
  return AB_EXPERIMENTS.filter(exp => assignments[exp.id]?.inExperiment);
}

export function conversionParams(name: string) {
  if (!/^(?:(?:generate_lead|click_whatsapp|begin_checkout|purchase)$|datos_|herramienta_)/.test(name)) return {};
  const first = measurable(current)[0];
  return first ? { ab_experiment: first.id, ab_variant: current[first.id].variant } : {};
}

export function firstExposure(id: string) {
  const key = "pbi_ab_exposure_" + id;
  if (seen.has(key)) return false;
  seen.add(key);
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch { /* Navegación privada: deduplicar en memoria. */ }
  return true;
}
