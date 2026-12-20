import { headers } from "next/headers";
import { AB_EXPERIMENTS, CONTROL, isVariant, PREVIEW_HEADER, type Assignment, type Assignments } from "./experiments";

export async function getAssignments(): Promise<Assignments> {
  const request = await headers();
  const assignments: Assignments = {};
  for (const exp of AB_EXPERIMENTS) {
    const variant = request.get(exp.requestHeader);
    if (isVariant(variant)) {
      assignments[exp.id] = { variant, isPreview: request.get(PREVIEW_HEADER) === "1", inExperiment: true };
    }
  }
  return assignments;
}

export async function getExperimentVariant(id: string): Promise<Assignment> {
  return (await getAssignments())[id] ?? CONTROL;
}
