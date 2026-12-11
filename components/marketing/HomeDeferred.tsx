"use client";

import dynamic from "next/dynamic";

const LeadForm = dynamic(() => import("@/components/marketing/LeadForm"), {
  ssr: false,
  // Reserva el alto aproximado de la sección de cotización para evitar saltos
  // de layout al hidratar el formulario debajo del pliegue.
  loading: () => (
    <section
      aria-busy="true"
      aria-label="Formulario de cotización"
      className="mx-auto w-full max-w-[1200px] px-3 py-8 sm:px-8 lg:py-12"
    >
      <div className="flex min-h-[680px] items-center justify-center rounded-[28px] bg-hc-card px-4 py-16 lg:rounded-[32px]">
        <p className="text-sm text-text-muted">Cargando formulario de cotización...</p>
      </div>
    </section>
  ),
});

/** Below-fold client widgets split out of the home critical JS path. */
export default function HomeDeferred() {
  return <LeadForm />;
}
