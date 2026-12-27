import type { Metadata } from "next";
import Link from "next/link";
import { REFERRAL_CLAWBACK_DAYS, REFERRAL_COMMISSION_PERCENT } from "@/lib/referrals/constants";

export const metadata: Metadata = {
  title: "Términos del programa de referidos",
  description:
    "Reglas del 15% en cursos y capacitaciones a empresas: link de referido, pago al cobro, clawback 60 días.",
  alternates: { canonical: "/referidos/terminos" },
};

export default function TerminosReferidosPage() {
  return (
    <div className="bg-canvas">
      <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Programa de referidos
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Términos del programa</h1>
        <p className="mt-3 text-muted-foreground">
          Español Chile. Vigentes para referidos de cursos abiertos y de capacitaciones a empresas en
          www.programbi.com. No aplican a capacitaciones.programbi.cl.
        </p>

        <Section title="1. Qué pagamos">
          <p>
            Comisión del <strong>{REFERRAL_COMMISSION_PERCENT}%</strong> sobre el valor neto cobrado
            de un curso o de una capacitación a empresas atribuida al referidor. Fórmula: entero
            inferior de (monto CLP × 0.15).
          </p>
        </Section>
        <Section title="2. Cuándo pagamos">
          <p>
            Solo al cobro: transferencia u orden de compra liquidada. ProgramBI confirma ese cobro en
            el panel de admin. La confirmación puede demorar hasta 24 horas desde el pago. Después
            transferimos el 15% a la cuenta chilena registrada (banco, tipo, número, RUT).
          </p>
        </Section>
        <Section title="3. Clawback">
          <p>
            Si hay nota de crédito o devolución dentro de {REFERRAL_CLAWBACK_DAYS} días desde el pago
            de la comisión, revertimos el 15%.
          </p>
        </Section>
        <Section title="4. Una venta = una comisión">
          <p>
            La comisión corresponde a la venta atribuida (un curso o una capacitación). Upsells
            posteriores no generan comisión extra en v1, salvo acuerdo escrito distinto.
          </p>
        </Section>
        <Section title="5. Cómo se atribuye">
          <p>
            El referidor comparte un link corto (<code>/r/CODIGO</code>) o su código de referido.
            La persona no necesita crearse cuenta antes: si compra un curso online como invitado,
            deja sus datos en una cotización, o usa el código en <code>/pago</code> dentro de 90 días,
            la venta queda atribuida. ProgramBI puede rechazar spam, auto-referidos o abuso.
          </p>
        </Section>
        <Section title="6. Tracking">
          <p>
            Al entrar por <code>/r/CODIGO</code> o con <code>?ref=CODIGO</code> en /cursos, /pago o
            /empresas se guarda una atribución de 90 días (cookie y almacenamiento local). En compras
            online de cursos la comisión del 15% se registra automáticamente al confirmarse el pago.
            En capacitaciones a empresas se confirma en el panel al liquidar el cobro.
          </p>
        </Section>
        <Section title="7. Cuenta">
          <p>
            Se usa la misma cuenta de ProgramBI (login / registro del sitio). Al entrar al panel se
            activa el perfil de referidor. ProgramBI puede suspender abuso o conflicto de interés.
          </p>
        </Section>
        <Section title="8. Independencia">
          <p>
            El referidor no es trabajador ni agente con poder de cierre. No promete precios ni plazos a
            nombre de ProgramBI. El contrato del curso o de la capacitación es entre ProgramBI y el
            alumno o la empresa.
          </p>
        </Section>
        <Section title="9. Datos">
          <p>
            Tratamos nombre, email, teléfono y datos bancarios para operar el programa. Los datos
            bancarios se cifran en reposo (best effort). Contacto: WhatsApp +56 9 3540 9699.
          </p>
        </Section>

        <div className="mt-12 flex gap-3 text-sm">
          <Link href="/login?next=/referidos/app" className="underline-offset-4 hover:underline">
            Entrar con mi cuenta
          </Link>
          <Link href="/referidos" className="text-muted-foreground underline-offset-4 hover:underline">
            Volver
          </Link>
        </div>
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}
