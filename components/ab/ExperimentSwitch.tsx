import type { ReactNode } from "react";
import { getExperimentVariant } from "@/lib/ab/server";

export type SwitchProps = { experiment: string; a: ReactNode; b?: ReactNode };

export async function ExperimentSwitch({ experiment, a, b }: SwitchProps) {
  if (b === undefined) return a;
  return (await getExperimentVariant(experiment)).variant === "B" ? b : a;
}
