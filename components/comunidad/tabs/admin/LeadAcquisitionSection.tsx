"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { Download, Loader2 } from "lucide-react";
import {
  adminExportGuideEmails,
  type DailyLeadPoint,
  type LeadAcquisitionStats,
  type LeadRangeKey,
} from "@/lib/supabase/comunidad-ai";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChannelFilter = "all" | "guideEmails" | "formLeads" | "abandonedCarts" | "signups";

const SHORT_DATE_FMT = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const FULL_DATE_FMT = new Intl.DateTimeFormat("es-CL", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const CHILE_DATETIME_FMT = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Santiago",
});

const CHANNEL_META: Array<{
  key: Exclude<ChannelFilter, "all">;
  label: string;
  shortLabel: string;
  color: string;
}> = [
  { key: "guideEmails", label: "Emails de guías", shortLabel: "Guías", color: "var(--brand-cobalt)" },
  { key: "formLeads", label: "Formularios", shortLabel: "Formularios", color: "var(--text)" },
  { key: "abandonedCarts", label: "Carritos iniciados", shortLabel: "Carritos", color: "var(--warn)" },
  { key: "signups", label: "Registros nuevos", shortLabel: "Registros", color: "var(--ok)" },
];

const CHART_CONFIG: ChartConfig = {
  guideEmails: { label: "Emails de guías", color: "var(--brand-cobalt)" },
  formLeads: { label: "Formularios", color: "var(--text)" },
  abandonedCarts: { label: "Carritos iniciados", color: "var(--warn)" },
  signups: { label: "Registros nuevos", color: "var(--ok)" },
};

const WORD_REPLACEMENTS: Record<string, string> = {
  mexico: "México",
  peru: "Perú",
  colombia: "Colombia",
  chile: "Chile",
  argentina: "Argentina",
  f29: "F29",
  iva: "IVA",
  ppm: "PPM",
  isr: "ISR",
  cts: "CTS",
  ptu: "PTU",
  sac: "SAC",
  bi: "BI",
  powerbi: "Power BI",
  sql: "SQL",
  dax: "DAX",
  excel: "Excel",
  de: "de",
  del: "del",
  y: "y",
  en: "en",
};

function formatRecursoLabel(slug: string): string {
  const words = slug.split("-").filter(Boolean);
  if (words.length === 0) return slug;
  return words
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (lower in WORD_REPLACEMENTS) {
        const mapped = WORD_REPLACEMENTS[lower];
        if (idx === 0 && (mapped === "de" || mapped === "del" || mapped === "en")) {
          return mapped.charAt(0).toUpperCase() + mapped.slice(1);
        }
        return mapped;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatShortDate(dateKey: string): string {
  return SHORT_DATE_FMT.format(parseDateKey(dateKey)).replace(/\./g, "");
}

function formatFullDate(dateKey: string): string {
  const raw = FULL_DATE_FMT.format(parseDateKey(dateKey)).replace(/\./g, "");
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function formatChileDateTime(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return CHILE_DATETIME_FMT.format(d).replace(/\./g, "");
}

function csvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

function LeadsTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: DailyLeadPoint }>;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-md">
      <div className="mb-1.5 font-semibold text-foreground">{formatFullDate(point.date)}</div>
      <dl className="space-y-1">
        {CHANNEL_META.map((ch) => (
          <div key={ch.key} className="flex items-center justify-between gap-5">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="inline-block size-2 rounded-full"
                style={{ backgroundColor: ch.color }}
              />
              {ch.label}
            </dt>
            <dd className="font-semibold tabular-nums text-foreground">{point[ch.key]}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-5 border-t border-border pt-1">
          <dt className="font-medium text-foreground">Total del día</dt>
          <dd className="font-semibold tabular-nums text-foreground">{point.total}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function LeadAcquisitionSection({
  data,
}: {
  data?: LeadAcquisitionStats | null;
}) {
  const [range, setRange] = useState<LeadRangeKey>(30);
  const [channel, setChannel] = useState<ChannelFilter>("all");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const visibleSeries = useMemo(() => {
    if (!data?.daily) return [];
    return data.daily.slice(-range);
  }, [data, range]);

  const periodTotals = useMemo(() => {
    let guideEmails = 0;
    let formLeads = 0;
    let abandonedCarts = 0;
    let signups = 0;
    for (const day of visibleSeries) {
      guideEmails += day.guideEmails;
      formLeads += day.formLeads;
      abandonedCarts += day.abandonedCarts;
      signups += day.signups;
    }
    return { guideEmails, formLeads, abandonedCarts, signups };
  }, [visibleSeries]);

  const handleExportCsv = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const rows = await adminExportGuideEmails();
      const lines = ["email,pais,recurso,fecha"];
      for (const r of rows) {
        lines.push(
          [
            csvCell(r.email || ""),
            csvCell((r.pais || "").toUpperCase()),
            csvCell(r.recurso || ""),
            csvCell(r.created_at || ""),
          ].join(",")
        );
      }
      const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `programbi_emails_guias_${today}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setExportError("No se pudo exportar el CSV de emails.");
    } finally {
      setExporting(false);
    }
  };

  if (!data) {
    return (
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-foreground">Captación de leads y emails</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Aún no hay datos de captación disponibles.
        </p>
      </section>
    );
  }

  const rangeBreakdown = data.byRange[range];
  const xAxisInterval = range === 14 ? 0 : range === 30 ? 3 : 11;
  const maxResourceCount = Math.max(1, rangeBreakdown.topResources[0]?.count || 1);
  const visibleChannels =
    channel === "all" ? CHANNEL_META : CHANNEL_META.filter((ch) => ch.key === channel);

  const formRows = [
    {
      label: "Contacto y brochure",
      count: rangeBreakdown.formBreakdown.contacto,
      href: "/admin/formularios",
    },
    {
      label: "Carritos abandonados",
      count: rangeBreakdown.formBreakdown.carritos,
      href: "/admin/carritos",
    },
    {
      label: "Empresas y asesorías",
      count: rangeBreakdown.formBreakdown.empresas,
      href: "/admin/formularios",
    },
    {
      label: "Webinars y avisos",
      count: rangeBreakdown.formBreakdown.webinar,
      href: "/admin/formularios",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">Captación de leads y emails</h2>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            Últimos {range} días: {periodTotals.guideEmails} emails de guías,{" "}
            {periodTotals.formLeads} formularios y {periodTotals.signups} registros
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-3.5" aria-hidden="true" />
            )}
            Exportar CSV guías
          </Button>

          <div
            role="group"
            aria-label="Rango de días de captación"
            className="flex rounded-lg border border-border bg-bg p-0.5"
          >
            {([14, 30, 90] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRange(days)}
                aria-pressed={range === days}
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                  range === days
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {exportError ? (
        <p className="text-xs text-danger" role="alert">
          {exportError}
        </p>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Emails de guías</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {periodTotals.guideEmails.toLocaleString("es-CL")}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {rangeBreakdown.uniqueGuideEmails.toLocaleString("es-CL")} únicos ·{" "}
            {data.totals.guideEmails.toLocaleString("es-CL")} acumulados
          </div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Leads formularios</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {periodTotals.formLeads.toLocaleString("es-CL")}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {data.totals.formLeads.toLocaleString("es-CL")} acumulados
          </div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Carritos iniciados</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {periodTotals.abandonedCarts.toLocaleString("es-CL")}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {data.totals.abandonedCarts.toLocaleString("es-CL")} acumulados
          </div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Registros nuevos</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {periodTotals.signups.toLocaleString("es-CL")}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {data.totals.signups.toLocaleString("es-CL")} usuarios ·{" "}
            {data.totals.newsletterActive.toLocaleString("es-CL")} newsletter
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filtrar canal de captación"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              onClick={() => setChannel("all")}
              aria-pressed={channel === "all"}
              className={cn(
                "h-7 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                channel === "all"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-bg text-muted-foreground hover:text-foreground"
              )}
            >
              Todos
            </button>
            {CHANNEL_META.map((ch) => (
              <button
                key={ch.key}
                type="button"
                onClick={() => setChannel(ch.key)}
                aria-pressed={channel === ch.key}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                  channel === ch.key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-bg text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className="inline-block size-2 rounded-full"
                  style={{ backgroundColor: ch.color }}
                  aria-hidden="true"
                />
                {ch.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <ChartContainer config={CHART_CONFIG} className="h-[230px] sm:h-[260px] w-full">
          <BarChart data={visibleSeries} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatShortDate}
              interval={xAxisInterval}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip
              content={<LeadsTooltip />}
              cursor={{ fill: "var(--muted)", opacity: 0.45 }}
            />
            {visibleChannels.map((ch, idx) => (
              <Bar
                key={ch.key}
                dataKey={ch.key}
                stackId={channel === "all" ? "leads" : undefined}
                fill={ch.color}
                maxBarSize={28}
                radius={idx === visibleChannels.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ChartContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 border-t border-border pt-4">
        <div className="space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-foreground">
              Top guías que captan emails ({range}d)
            </h3>
            {rangeBreakdown.byCountry.length > 0 ? (
              <div className="flex flex-wrap justify-end gap-1">
                {rangeBreakdown.byCountry.slice(0, 5).map((item) => (
                  <span
                    key={item.pais}
                    className="rounded border border-border bg-bg px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground"
                  >
                    {item.pais.toUpperCase()} {item.count}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {rangeBreakdown.topResources.length === 0 ? (
            <p className="rounded-lg border border-border bg-bg/50 px-3 py-4 text-xs text-muted-foreground">
              No se registraron emails de guías en los últimos {range} días.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {rangeBreakdown.topResources.map((item) => {
                const widthPct = Math.max(4, Math.round((item.count / maxResourceCount) * 100));
                const sharePct =
                  periodTotals.guideEmails > 0
                    ? Math.round((item.count / periodTotals.guideEmails) * 100)
                    : 0;
                return (
                  <li key={item.recurso} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-foreground">
                        {formatRecursoLabel(item.recurso)}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 tabular-nums">
                        <span className="rounded border border-border px-1 py-0.5 text-[10px] uppercase text-muted-foreground">
                          {item.pais}
                        </span>
                        <span className="font-semibold text-foreground">{item.count}</span>
                        <span className="text-[11px] text-muted-foreground w-8 text-right">
                          {sharePct}%
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: "var(--brand-cobalt)",
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="space-y-4 min-w-0">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-foreground">
              Canales de formularios ({range}d)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {formRows.map((row) => (
                <Link
                  key={row.label}
                  href={row.href}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-bg/50 px-3 py-2 text-xs hover:bg-muted/60 transition-colors"
                >
                  <span className="truncate text-muted-foreground">{row.label}</span>
                  <span className="font-semibold tabular-nums text-foreground">{row.count}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-foreground">Últimos emails de guías</h3>
            {data.recentGuideLeads.length === 0 ? (
              <p className="rounded-lg border border-border bg-bg/50 px-3 py-4 text-xs text-muted-foreground">
                Aún no hay emails registrados en guías.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-bg/60 text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Email</th>
                      <th className="px-3 py-2 font-medium">Guía</th>
                      <th className="px-3 py-2 font-medium text-right whitespace-nowrap">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentGuideLeads.map((lead) => (
                      <tr key={lead.id} className="border-b border-border last:border-0">
                        <td className="px-3 py-2 text-foreground truncate max-w-[170px]" title={lead.email}>
                          {lead.email}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground truncate max-w-[180px]" title={formatRecursoLabel(lead.recurso)}>
                          <span className="uppercase text-[10px] mr-1.5 text-muted-foreground/80">
                            {lead.pais}
                          </span>
                          {formatRecursoLabel(lead.recurso)}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-muted-foreground whitespace-nowrap">
                          {formatChileDateTime(lead.createdAt) || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
