"use client";

import type { SwitchProps } from "./ExperimentSwitch";
import { useExperimentVariant } from "./AbProvider";

export function ExperimentSwitchClient({ experiment, a, b }: SwitchProps) {
  const { variant } = useExperimentVariant(experiment);
  return variant === "B" && b !== undefined ? b : a;
}
