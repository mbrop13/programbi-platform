"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useReferralData } from "@/components/referrals/app/use-referral-data";
import {
  buildLinkedinTemplate,
  buildWhatsappEnterpriseTemplate,
  buildWhatsappFriendTemplate,
  REFERRAL_FAQS,
} from "@/lib/referrals/copy";
import { referralShortUrl, whatsappShareHref } from "@/lib/referrals/format";
import { CopyBlock } from "@/components/referrals/app/copy-block";

export default function RecursosPage() {
  const { referrer } = useReferralData();
  const code = referrer?.referral_code || "TU-CODIGO";
  const coursesLink = referrer ? referralShortUrl(code) : "[TU LINK DE CURSOS]";
  const enterpriseLink = referrer ? referralShortUrl(code, "/empresas") : "[TU LINK DE EMPRESAS]";

  const waFriend = buildWhatsappFriendTemplate(coursesLink);
  const waEnterprise = buildWhatsappEnterpriseTemplate(enterpriseLink);
  const linkedin = buildLinkedinTemplate(coursesLink);

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Recursos</h1>
        <p className="mt-1 text-sm text-mute">
          Mensajes listos con tu link corto incluido. Quien lo abre no necesita registrarse antes de
          comprar o cotizar.
        </p>
      </div>

      <section className="rounded-2xl border border-line bg-paper p-5">
        <h2 className="font-semibold">Qué puedes recomendar</h2>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-mute">
          <li>Cursos abiertos: Power BI, SQL, Python, Excel, IA y más (compra online directa)</li>
          <li>Cursos de regalo (la compra queda atribuida igual)</li>
          <li>Capacitación corporativa para un equipo o empresa</li>
          <li>15% sobre el neto cobrado de la venta atribuida</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <Link href="/cursos" className="font-medium text-ink underline-offset-4 hover:underline">
            Ver cursos
          </Link>
          <Link href="/empresas" className="font-medium text-ink underline-offset-4 hover:underline">
            Ver empresas
          </Link>
          <Link href="/referidos/app/nueva" className="font-medium text-ink underline-offset-4 hover:underline">
            Referir una empresa
          </Link>
        </div>
      </section>

      <div className="space-y-4">
        <CopyBlock title="WhatsApp (para un amigo o colega)" text={waFriend} />
        {referrer ? (
          <a
            href={whatsappShareHref(waFriend.replace("[Nombre]", ""))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-900 no-underline hover:bg-emerald-100"
          >
            <MessageCircle className="size-3.5" aria-hidden="true" />
            Abrir en WhatsApp
          </a>
        ) : null}
      </div>

      <div className="space-y-4">
        <CopyBlock title="WhatsApp (para una empresa o jefe de área)" text={waEnterprise} />
        {referrer ? (
          <a
            href={whatsappShareHref(waEnterprise.replace("[Nombre]", ""))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-900 no-underline hover:bg-emerald-100"
          >
            <MessageCircle className="size-3.5" aria-hidden="true" />
            Abrir en WhatsApp
          </a>
        ) : null}
      </div>

      <CopyBlock title="LinkedIn" text={linkedin} />

      <section>
        <h2 className="font-semibold">Preguntas frecuentes</h2>
        <div className="mt-4 space-y-4">
          {REFERRAL_FAQS.map((f) => (
            <div key={f.q}>
              <p className="text-sm font-medium">{f.q}</p>
              <p className="mt-1 text-sm text-mute">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
