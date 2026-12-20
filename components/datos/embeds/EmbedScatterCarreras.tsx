"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import type { RankingItem, TipoIesKey } from "@/lib/datos/carreras-tipos";
import { pesos, pesosEje, porcentaje } from "@/lib/datos/formato";
import styles from "./ChartEmbed.module.css";

interface Point {
  slug: string;
  nombre: string;
  area: string;
  empPct: number;
  ing4: number;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

const TIPOS: readonly { key: TipoIesKey; label: string }[] = [
  { key: "u", label: "Universidades" },
  { key: "ip", label: "IP" },
  { key: "cft", label: "CFT" },
];

export function EmbedScatterCarreras({ items }: { items: readonly RankingItem[] }) {
  const [tipo, setTipo] = useState<TipoIesKey>("u");

  const points = useMemo<Point[]>(
    () =>
      items
        .filter((r) => r.tipo === tipo && r.ing4 !== null && r.emp1 !== null)
        .map((r) => ({
          slug: r.slug,
          nombre: r.nombre,
          area: r.area,
          empPct: Math.round((r.emp1 ?? 0) * 1000) / 10,
          ing4: Math.round(r.ing4 ?? 0),
        })),
    [items, tipo]
  );

  const medEmp = useMemo(() => median(points.map((p) => p.empPct)), [points]);
  const medIng = useMemo(() => median(points.map((p) => p.ing4)), [points]);

  return (
    <div>
      <div className={styles.kpiRow} style={{ justifyContent: "space-between" }}>
        <span className={styles.kpiMeta}>
          {points.length} carreras
          {medEmp !== null && medIng !== null
            ? ` · Medianas: ${medEmp.toFixed(1).replace(".", ",")} % · ${pesos(medIng)}`
            : ""}
        </span>
        <div className={styles.controls} role="group" aria-label="Tipo de institución">
          {TIPOS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTipo(t.key)}
              aria-pressed={tipo === t.key}
              className={
                tipo === t.key ? `${styles.chip} ${styles.chipActive}` : styles.chip
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.chartWrapTall}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 16, bottom: 8, left: 4 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="empPct"
              name="Empleabilidad 1.er año"
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fill: "#64748b", fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="ing4"
              name="Sueldo 4.º año"
              tickFormatter={(v: number) => pesosEje(v)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              width={56}
            />
            <ZAxis range={[44, 44]} />
            {medEmp !== null ? (
              <ReferenceLine x={medEmp} stroke="#94a3b8" strokeDasharray="4 4" />
            ) : null}
            {medIng !== null ? (
              <ReferenceLine y={medIng} stroke="#94a3b8" strokeDasharray="4 4" />
            ) : null}
            <Tooltip
              cursor={{ strokeDasharray: "3 3", stroke: "#94a3b8" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as Point;
                return (
                  <div className={styles.tooltip}>
                    <strong>{p.nombre}</strong>
                    <div className={styles.tooltipSub}>{p.area}</div>
                    <div className={styles.tooltipSub}>
                      Sueldo 4.º año: {pesos(p.ing4)}
                    </div>
                    <div className={styles.tooltipSub}>
                      Empleabilidad: {porcentaje(p.empPct / 100)}
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              data={points}
              fill="#2563eb"
              fillOpacity={0.72}
              isAnimationActive={false}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
