"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts";
import { X } from "lucide-react";
import type { DailySalesPoint } from "@/lib/supabase/comunidad-ai";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

type RangeOption = 14 | 30 | 90;
type MetricOption = "count" | "revenue";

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

const CHILE_TIME_FMT = new Intl.DateTimeFormat("es-CL", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Santiago",
});

const CLP_FMT = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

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

function formatCLP(n: number): string {
  return CLP_FMT.format(Math.round(n));
}

function formatCompactCLP(n: number): string {
  if (n === 0) return "$0";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${n}`;
}

function formatChileTime(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return CHILE_TIME_FMT.format(d);
}

function dayCellTone(salesCount: number, isSelected: boolean): string {
  if (salesCount === 0) {
    return cn(
      "bg-muted/60 text-muted-foreground border-border hover:bg-muted",
      isSelected && "ring-2 ring-foreground ring-offset-1 ring-offset-surface"
    );
  }
  if (salesCount === 1) {
    return cn(
      "bg-emerald-100 text-emerald-950 border-emerald-300 hover:bg-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800 dark:hover:bg-emerald-900/70",
      isSelected && "ring-2 ring-foreground ring-offset-1 ring-offset-surface"
    );
  }
  if (salesCount <= 3) {
    return cn(
      "bg-emerald-300 text-emerald-950 border-emerald-500 hover:bg-emerald-400 dark:bg-emerald-700 dark:text-emerald-50 dark:border-emerald-600 dark:hover:bg-emerald-600",
      isSelected && "ring-2 ring-foreground ring-offset-1 ring-offset-surface"
    );
  }
  return cn(
    "bg-emerald-700 text-white border-emerald-800 hover:bg-emerald-800 dark:bg-emerald-400 dark:text-zinc-950 dark:border-emerald-300 dark:hover:bg-emerald-300",
    isSelected && "ring-2 ring-foreground ring-offset-1 ring-offset-surface"
  );
}

const CHART_CONFIG: ChartConfig = {
  salesCount: {
    label: "Ventas",
    color: "var(--text)",
  },
  revenue: {
    label: "Ingresos",
    color: "var(--text)",
  },
};

function SalesTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: DailySalesPoint }>;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  const avgTicket = point.salesCount > 1 ? point.revenue / point.salesCount : null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-md">
      <div className="mb-1.5 font-semibold text-foreground">{formatFullDate(point.date)}</div>
      <div className="mb-2 flex items-center gap-1.5">
        <span
          className={cn(
            "inline-block size-2 rounded-full",
            point.salesCount > 0 ? "bg-emerald-600 dark:bg-emerald-400" : "bg-muted-foreground/40"
          )}
        />
        <span
          className={cn(
            "font-medium",
            point.salesCount > 0 ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"
          )}
        >
          {point.salesCount > 0 ? "Con ventas" : "Sin ventas"}
        </span>
      </div>
      <dl className="space-y-1">
        <div className="flex items-center justify-between gap-5">
          <dt className="text-muted-foreground">Ventas</dt>
          <dd className="font-semibold tabular-nums text-foreground">{point.salesCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-5">
          <dt className="text-muted-foreground">Ingresos</dt>
          <dd className="font-semibold tabular-nums text-foreground">{formatCLP(point.revenue)}</dd>
        </div>
        {avgTicket !== null ? (
          <div className="flex items-center justify-between gap-5 border-t border-border pt-1">
            <dt className="text-muted-foreground">Ticket prom.</dt>
            <dd className="tabular-nums text-foreground">{formatCLP(avgTicket)}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export default function DailySalesChart({ dailySales }: { dailySales: DailySalesPoint[] }) {
  const [range, setRange] = useState<RangeOption>(30);
  const [metric, setMetric] = useState<MetricOption>("count");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const visibleSeries = useMemo(() => {
    const slice = dailySales.slice(-range);
    return slice;
  }, [dailySales, range]);

  const summary = useMemo(() => {
    const totalDays = visibleSeries.length;
    let daysWithSales = 0;
    let totalSales = 0;
    let totalRevenue = 0;
    let bestDay: DailySalesPoint | null = null;
    let lastSaleIdx = -1;

    visibleSeries.forEach((day, idx) => {
      totalSales += day.salesCount;
      totalRevenue += day.revenue;
      if (day.salesCount > 0) {
        daysWithSales += 1;
        lastSaleIdx = idx;
        if (
          !bestDay ||
          day.salesCount > bestDay.salesCount ||
          (day.salesCount === bestDay.salesCount && day.revenue > bestDay.revenue)
        ) {
          bestDay = day;
        }
      }
    });

    const daysWithoutSales = Math.max(0, totalDays - daysWithSales);
    const activePct = totalDays > 0 ? Math.round((daysWithSales / totalDays) * 100) : 0;

    let lastSaleHint = "Sin ventas en el período";
    if (lastSaleIdx >= 0) {
      const daysAgo = totalDays - 1 - lastSaleIdx;
      if (daysAgo === 0) lastSaleHint = "Última venta: hoy";
      else if (daysAgo === 1) lastSaleHint = "Última venta: ayer";
      else lastSaleHint = `Última venta: hace ${daysAgo} días`;
    }

    return {
      totalDays,
      daysWithSales,
      daysWithoutSales,
      activePct,
      totalSales,
      totalRevenue,
      bestDay: bestDay as DailySalesPoint | null,
      lastSaleHint,
    };
  }, [visibleSeries]);

  const selectedPoint = useMemo(() => {
    if (!selectedDate) return null;
    return visibleSeries.find((d) => d.date === selectedDate) ?? null;
  }, [visibleSeries, selectedDate]);

  const handleRangeChange = (next: RangeOption) => {
    setRange(next);
    const nextSlice = dailySales.slice(-next);
    if (selectedDate && !nextSlice.some((d) => d.date === selectedDate)) {
      setSelectedDate(null);
    }
  };

  const toggleDay = (dateKey: string) => {
    setSelectedDate((prev) => (prev === dateKey ? null : dateKey));
  };

  const xAxisInterval = range === 14 ? 0 : range === 30 ? 3 : 11;
  const subtitle =
    summary.totalDays === 0
      ? "Sin datos de ventas disponibles."
      : summary.totalSales === 0
      ? `Sin ventas pagadas en los últimos ${summary.totalDays} días`
      : `Últimos ${summary.totalDays} días: ${summary.daysWithSales} ${
          summary.daysWithSales === 1 ? "día" : "días"
        } con ventas y ${summary.daysWithoutSales} sin ventas`;

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">Ventas por día</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Métrica del gráfico"
            className="flex rounded-lg border border-border bg-bg p-0.5"
          >
            {(
              [
                ["count", "Ventas"],
                ["revenue", "Ingresos"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMetric(id)}
                aria-pressed={metric === id}
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer",
                  metric === id
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Rango de días"
            className="flex rounded-lg border border-border bg-bg p-0.5"
          >
            {([14, 30, 90] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => handleRangeChange(days)}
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Días con venta</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {summary.daysWithSales}{" "}
            <span className="text-xs font-normal text-muted-foreground">de {summary.totalDays}</span>
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {summary.activePct}% del período
          </div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Días sin venta</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {summary.daysWithoutSales}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground">{summary.lastSaleHint}</div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Total del período</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {summary.totalSales} {summary.totalSales === 1 ? "venta" : "ventas"}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {formatCLP(summary.totalRevenue)}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-bg/50 px-3 py-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Mejor día</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-foreground leading-none">
            {summary.bestDay ? formatShortDate(summary.bestDay.date) : "—"}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground tabular-nums">
            {summary.bestDay
              ? `${summary.bestDay.salesCount} ${
                  summary.bestDay.salesCount === 1 ? "venta" : "ventas"
                } · ${formatCLP(summary.bestDay.revenue)}`
              : "Sin ventas"}
          </div>
        </div>
      </div>

      <ChartContainer config={CHART_CONFIG} className="h-[230px] sm:h-[260px] w-full">
        <BarChart
          data={visibleSeries}
          margin={{ top: 8, right: 8, left: metric === "revenue" ? 4 : -14, bottom: 0 }}
          onClick={(state) => {
            const clickedDate =
              typeof state?.activeLabel === "string" ? state.activeLabel : undefined;
            if (clickedDate) toggleDay(clickedDate);
          }}
        >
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
            allowDecimals={metric === "count" ? false : true}
            tickFormatter={metric === "revenue" ? (v) => formatCompactCLP(Number(v)) : undefined}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={metric === "revenue" ? 56 : 36}
          />
          <Tooltip
            content={<SalesTooltip />}
            cursor={{ fill: "var(--muted)", opacity: 0.45 }}
          />
          <Bar
            dataKey={metric === "count" ? "salesCount" : "revenue"}
            fill="var(--text)"
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
            className="cursor-pointer"
          >
            {visibleSeries.map((entry) => {
              const isSelected = entry.date === selectedDate;
              return (
                <Cell
                  key={entry.date}
                  fill={isSelected ? "var(--ok)" : "var(--text)"}
                  fillOpacity={entry.salesCount > 0 ? 1 : 0}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ChartContainer>

      <div className="border-t border-border pt-4 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-foreground">Mapa diario</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] border border-border bg-muted/60" />
              Sin venta
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-[3px] border border-emerald-300 bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/70" />
              1
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-[3px] border border-emerald-500 bg-emerald-300 dark:border-emerald-600 dark:bg-emerald-700" />
              2-3
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-[3px] border border-emerald-800 bg-emerald-700 dark:border-emerald-300 dark:bg-emerald-400" />
              4+
            </span>
          </div>
          <span>Haz clic en un día para ver el detalle</span>
        </div>

        {range === 90 ? (
          <div className="flex flex-wrap gap-1" role="group" aria-label="Días con y sin ventas en los últimos 90 días">
            {visibleSeries.map((day) => {
              const isSelected = day.date === selectedDate;
              const label = `${formatFullDate(day.date)}: ${
                day.salesCount > 0
                  ? `${day.salesCount} ${day.salesCount === 1 ? "venta" : "ventas"}, ${formatCLP(day.revenue)}`
                  : "Sin ventas"
              }`;
              return (
                <button
                  key={day.date}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={isSelected}
                  onClick={() => toggleDay(day.date)}
                  className={cn(
                    "size-3.5 sm:size-4 rounded-[3px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground",
                    dayCellTone(day.salesCount, isSelected)
                  )}
                />
              );
            })}
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-1.5",
              range === 14
                ? "grid-cols-7 sm:grid-cols-14"
                : "grid-cols-6 sm:grid-cols-10 lg:grid-cols-15"
            )}
            role="group"
            aria-label={`Días con y sin ventas en los últimos ${range} días`}
          >
            {visibleSeries.map((day) => {
              const isSelected = day.date === selectedDate;
              const dayNumber = Number(day.date.slice(8, 10));
              const label = `${formatFullDate(day.date)}: ${
                day.salesCount > 0
                  ? `${day.salesCount} ${day.salesCount === 1 ? "venta" : "ventas"}, ${formatCLP(day.revenue)}`
                  : "Sin ventas"
              }`;
              return (
                <button
                  key={day.date}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={isSelected}
                  onClick={() => toggleDay(day.date)}
                  className={cn(
                    "h-8 rounded-md border text-[11px] font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground",
                    dayCellTone(day.salesCount, isSelected)
                  )}
                >
                  {dayNumber}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedPoint ? (
        <div className="rounded-lg border border-border bg-bg/60 overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-foreground">
                {formatFullDate(selectedPoint.date)}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {selectedPoint.salesCount}{" "}
                {selectedPoint.salesCount === 1 ? "venta" : "ventas"} ·{" "}
                {formatCLP(selectedPoint.revenue)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              aria-label="Cerrar detalle del día"
              className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          {selectedPoint.salesCount === 0 ? (
            <p className="px-3.5 py-4 text-xs text-muted-foreground">
              No se registraron ventas pagadas este día.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-3.5 py-2 font-medium">Hora</th>
                    <th className="px-3.5 py-2 font-medium">Cliente</th>
                    <th className="px-3.5 py-2 font-medium">Curso</th>
                    <th className="px-3.5 py-2 font-medium text-right">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPoint.items.map((item) => (
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="px-3.5 py-2 tabular-nums text-muted-foreground whitespace-nowrap">
                        {formatChileTime(item.paidAt) || "—"}
                      </td>
                      <td className="px-3.5 py-2 text-foreground">{item.email}</td>
                      <td className="px-3.5 py-2 text-muted-foreground">{item.course}</td>
                      <td className="px-3.5 py-2 text-right font-medium tabular-nums text-foreground whitespace-nowrap">
                        {formatCLP(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
