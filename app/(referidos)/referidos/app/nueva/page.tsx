import { IntroForm } from "@/components/referrals/app/intro-form";

export const metadata = { title: "Referir una empresa" };

export default function NuevaIntroPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Referir una empresa</h1>
        <p className="mt-1 text-sm text-mute">
          Si conoces a un jefe de área, gerente o RRHH que necesita capacitar a su equipo, déjanos
          el contacto y lo atendemos directo. Si prefieres que cotice por su cuenta, comparte tu
          link de Empresas desde el Inicio.
        </p>
      </div>
      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
        <IntroForm />
      </div>
    </div>
  );
}
