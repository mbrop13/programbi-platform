"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, Inbox } from "lucide-react";
import { useReferralData } from "@/components/referrals/app/use-referral-data";
import { KpiGrid } from "@/components/referrals/app/kpi-grid";
import { LinkStudio } from "@/components/referrals/app/link-studio";
import { ReferralTable } from "@/components/referrals/app/referral-table";
import { EmptyState } from "@/components/referrals/empty-state";
import { formatClp } from "@/lib/referrals/format";

export default function ReferrerDashboardPage() {
  const { loading, error, referrer, stats, referrals } = useReferralData();
  const recent = referrals.slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {referrer ? `Hola, ${referrer.name.split(" ")[0]}` : "Panel"}
        </h1>
        <p className="mt-1 text-sm text-mute">
          Comparte tu link corto. Nadie necesita registrarse para comprar: si compran o cotizan
          dentro de 90 días, tu 15% queda registrado aquí.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink">{error}</p>
      ) : null}

      {referrer && !referrer.has_bank ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {stats && stats.commissionPayableClp > 0
                  ? `Tienes ${formatClp(stats.commissionPayableClp)} por cobrar`
                  : "Agrega tu cuenta bancaria para recibir tus comisiones"}
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                Solo pedimos banco, tipo, número de cuenta y RUT para transferirte tu 15%.
              </p>
            </div>
          </div>
          <Link
            href="/referidos/app/perfil"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-canvas no-underline"
          >
            Completar datos <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      {referrer ? <LinkStudio code={referrer.referral_code} /> : null}

      <KpiGrid stats={stats} loading={loading} />

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Actividad reciente</h2>
          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/referidos/app/nueva"
              className="text-mute no-underline hover:text-ink hover:underline"
            >
              Referir una empresa
            </Link>
            <Link
              href="/referidos/app/referidos"
              className="text-mute no-underline hover:text-ink hover:underline"
            >
              Ver todos
            </Link>
          </div>
        </div>
        {!loading && referrals.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Todavía no hay actividad"
            description="Copia tu link de arriba y compártelo por WhatsApp o LinkedIn. Cuando alguien compre un curso o deje sus datos, aparecerá acá."
          />
        ) : loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-wash" />
        ) : (
          <ReferralTable data={recent} />
        )}
      </div>
    </div>
  );
}
