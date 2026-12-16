import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  CAMPANA_REGALOS_CONFIG,
  DATOS_LEGALES_REGALOS,
  formatFechaChile,
  localSantiagoToUtcIso,
} from "@/lib/campanas/regalos-navidad";
import { textoCuotas } from "@/config/cuotas";
import { tituloSeo } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Bases promoción Regalos de Navidad 2026") },
  description:
    "Bases legales de la promoción Regalos de Navidad ProgramBI 2026: descuento en cursos de regalo y cupón para quien compra.",
  alternates: { canonical: "/regalo/bases" },
  robots: { index: false, follow: false },
};

export default function RegaloBasesPage() {
  const inicioTexto = formatFechaChile(localSantiagoToUtcIso(CAMPANA_REGALOS_CONFIG.inicioLocal));
  const finTexto = formatFechaChile(localSantiagoToUtcIso(CAMPANA_REGALOS_CONFIG.finLocal));
  const cuotas = textoCuotas("cl");

  return (
    <div className="bg-canvas px-4 py-12 text-ink sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-line bg-paper p-6 sm:p-10">
        <Link
          href="/regalo"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-mute no-underline hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden />
          Volver a Regalos
        </Link>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Bases de la promoción «Regalos de Navidad ProgramBI» 2026
        </h1>
        <p className="mt-2 text-xs text-mute">
          Vigencia configurada: desde {inicioTexto} hasta {finTexto}.
        </p>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-mute">
          <section>
            <h2 className="text-base font-bold text-ink">1. Organizador</h2>
            <p className="mt-2">
              La promoción es organizada por <strong className="text-ink">{DATOS_LEGALES_REGALOS.razonSocial}</strong>, RUT{" "}
              <strong className="text-ink">{DATOS_LEGALES_REGALOS.rut}</strong>, con domicilio en{" "}
              <strong className="text-ink">{DATOS_LEGALES_REGALOS.domicilio}</strong>, que opera el sitio web www.programbi.com (en adelante, «ProgramBI»).
            </p>
            <p className="mt-1.5">
              Contacto: <strong className="text-ink">{DATOS_LEGALES_REGALOS.correoContacto}</strong> y el WhatsApp publicado en www.programbi.com.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">2. Aceptación</h2>
            <p className="mt-2">
              Participar en la promoción implica aceptar estas bases. ProgramBI puede modificarlas por razones fundadas, informándolo en esta misma página; los cambios no afectarán descuentos ni cupones ya obtenidos.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">3. Vigencia y territorio</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Vigencia: desde el <strong className="text-ink">{inicioTexto}</strong> hasta el{" "}
                <strong className="text-ink">{finTexto}</strong>.
              </li>
              <li>
                Territorio: la promoción se ofrece a personas en Chile y en los demás países donde ProgramBI vende sus cursos a través de www.programbi.com. {DATOS_LEGALES_REGALOS.confirmarPaises}
              </li>
              <li>
                Pueden participar personas mayores de 18 años. {DATOS_LEGALES_REGALOS.confirmarMayoriaEdad}
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">
              4. Promoción 1: descuento por comprar un curso como regalo
            </h2>
            <p className="mt-2">
              <strong className="text-ink">4.1. Mecánica.</strong> Durante la vigencia, quien compre un curso de ProgramBI usando la opción «Comprar como regalo» obtiene un{" "}
              <strong className="text-ink">{CAMPANA_REGALOS_CONFIG.descuentoRegaloPct} % de descuento</strong> sobre el precio vigente del curso al momento de la compra.
            </p>
            <p className="mt-2">
              <strong className="text-ink">4.2. Acumulación.</strong>{" "}
              {CAMPANA_REGALOS_CONFIG.permitirAcumular
                ? "El descuento de regalo se acumula con las promociones vigentes al momento de la compra."
                : "El descuento de regalo no se acumula con otras promociones ni cupones. Si el curso ya tiene una promoción vigente, se aplica el descuento mayor entre ambos."}
            </p>
            <p className="mt-2">
              <strong className="text-ink">4.3. Forma de pago.</strong> El descuento es válido con los medios de pago disponibles en el sitio
              {cuotas ? `, incluidas las ${cuotas} cuando la pasarela las ofrezca` : ""}.
            </p>
            <div className="mt-2">
              <strong className="text-ink">4.4. Condiciones del regalo.</strong>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                <li>
                  El regalo corresponde al curso elegido por quien compra, para la persona cuyo nombre y correo indicó al comprar.
                </li>
                <li>
                  El regalo es exclusivamente el curso comprado; no se puede cambiar por otro curso. Quien lo recibe puede elegir la cohorte o fecha de inicio de ese mismo curso.
                </li>
                <li>
                  Quien recibe el regalo lo abre en el enlace único del regalo, ingresando el mismo correo que indicó quien lo compró.
                </li>
                <li>
                  El regalo puede activarse hasta <strong className="text-ink">{CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses} meses</strong> después de la fecha de compra.
                </li>
                <li>
                  Si el correo de la persona destinataria se ingresó con error, quien compró puede corregirlo antes de que el regalo sea abierto, desde el enlace incluido en su correo de confirmación, escribiendo a {DATOS_LEGALES_REGALOS.correoContacto} o por WhatsApp.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">
              5. Promoción 2: cupón para quien compra un regalo
            </h2>
            <p className="mt-2">
              <strong className="text-ink">5.1. Mecánica.</strong> Quien compre un curso como regalo durante la vigencia recibe un{" "}
              <strong className="text-ink">cupón del {CAMPANA_REGALOS_CONFIG.cuponCompradorPct} % de descuento</strong> para comprar un curso para sí mismo.
            </p>
            <div className="mt-2">
              <strong className="text-ink">5.2. Condiciones del cupón.</strong>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                <li>Es personal, está asociado al correo de quien compró el regalo y no es transferible ni canjeable por dinero.</li>
                <li>Tiene <strong className="text-ink">un solo uso</strong>.</li>
                <li>Vence a los <strong className="text-ink">{CAMPANA_REGALOS_CONFIG.cuponCompradorVigenciaDias} días corridos</strong> desde su emisión.</li>
                <li>
                  Se aplica en el checkout ingresando el código.{" "}
                  {CAMPANA_REGALOS_CONFIG.cuponCompradorPermiteAcumular
                    ? "Se acumula con promociones vigentes."
                    : "No se acumula con otras promociones vigentes."}
                </li>
                <li>Si la compra del regalo es anulada o reembolsada, el cupón queda sin efecto si aún no fue usado.</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">6. Anulaciones y reembolsos</h2>
            <p className="mt-2">
              Las compras realizadas en el marco de esta promoción se rigen por los{" "}
              <Link href="/terminos" className="font-semibold text-ink underline">
                términos y condiciones
              </Link>{" "}
              de www.programbi.com y por la Ley N.º 19.496 sobre Protección de los Derechos de los Consumidores, en lo que corresponda. {DATOS_LEGALES_REGALOS.confirmarReembolso}
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">7. Datos personales</h2>
            <p className="mt-2">
              Los datos entregados se usan para gestionar la compra del regalo, la entrega, los cupones y la atención de consultas, conforme a la{" "}
              <Link href="/privacidad" className="font-semibold text-ink underline">
                política de privacidad
              </Link>{" "}
              publicada en www.programbi.com/privacidad y a la normativa chilena de protección de datos personales. El envío de comunicaciones de marketing requiere consentimiento y puede revocarse en cualquier momento.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">8. Consultas</h2>
            <p className="mt-2">
              Consultas sobre estas bases: {DATOS_LEGALES_REGALOS.correoContacto} o el WhatsApp publicado en www.programbi.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
