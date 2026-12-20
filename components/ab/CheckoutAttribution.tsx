import { headers, cookies } from "next/headers";
import type { ReactNode } from "react";
import { attribution } from "@/lib/ab/attribution";
import { AB_EXPERIMENTS, getExperimentPercent } from "@/lib/ab/experiments";
import { AbProvider } from "./AbProvider";

// Rutas de compra ya dinámicas. Solo contexto para conversiones, sin slots,
// asignación, escrituras de cookies, exposición ni cambios en el checkout.
export default async function CheckoutAttribution({ children }: { children: ReactNode }) {
  if (!AB_EXPERIMENTS.some(getExperimentPercent)) return children;
  const request = await headers();
  const fields = attribution(await cookies(), request.get("user-agent"));
  if (!fields) return children;
  return (
    <AbProvider checkout assignments={{
      [fields.ab_experiment]: { variant: fields.ab_variant, isPreview: false, inExperiment: true },
    }}>{children}</AbProvider>
  );
}
