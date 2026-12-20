"use client";

import { useRef } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartExportBar } from "@/components/datos/chart-export/ChartExportBar";
import { tasaAr } from "@/lib/datos-ar/formato";
import type { PuntoDesempleoAr } from "@/lib/datos-ar/types";

const CHART_CONFIG: ChartConfig = {
  tasaPct: {
    label: "Tasa de desocupación (%)",
    color: "#0e7a55",
  },
};

export function GraficoDesempleoAr({ serie }: { serie: readonly PuntoDesempleoAr[] }) {
  const captureRef = useRef<HTMLDivElement>(null);
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
      <div ref={captureRef}>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Evolución trimestral de la tasa de desocupación
        </h2>
        <p className="text-xs text-muted-foreground">
          Total 31 aglomerados urbanos · EPH continua INDEC (serie 45.2_ECTDT_0_T_33)
        </p>
      </div>

      <ChartContainer config={CHART_CONFIG} className="h-[280px] w-full">
        <LineChart data={[...serie]} margin={{ top: 12, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="trimestre"
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
          />
          <YAxis
            domain={["dataMin - 1", "dataMax + 1"]}
            tickFormatter={(v) => `${Number(v).toFixed(1).replace(".", ",")} %`}
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value) => tasaAr(value)}
                labelFormatter={(label) => String(label)}
              />
            }
          />
          <Line
            type="monotone"
            dataKey="tasaPct"
            stroke="var(--color-tasaPct)"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "var(--color-tasaPct)", stroke: "#ffffff", strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
      </div>
      <ChartExportBar
        targetRef={captureRef}
        chartId="ar-desempleo-nacional"
        title="Tasa de desocupación en Argentina (EPH continua)"
        sourceLabel="INDEC, EPH"
        dataset="desempleo"
        country="AR"
        canonicalPath="/ar/datos/desempleo"
        embedPath="/ar/datos/desempleo/embed/nacional"
        embedHeight={400}
        period={serie.at(-1)?.trimestre}
        actions={["png", "csv", "embed"]}
        variant="shadcn"
        csv={() => ({
          separator: ";",
          decimalComma: true,
          columns: ["Trimestre", "Tasa de desocupación (%)"],
          rows: serie.map((p) => [p.trimestre, p.tasaPct]),
        })}
      />
    </div>
  );
}
