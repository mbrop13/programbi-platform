"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PuntoIpc } from "@/lib/datos/ipc";
import styles from "./ChartEmbed.module.css";

type Mode = "indice" | "mensual" | "anual";

function formatCl(value: number, decimals = 2): string {
  return value.toFixed(decimals).replace(".", ",");
}

function getPrev12(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr);
  if (!Number.isFinite(y) || !mStr) return "";
  return `${y - 1}-${mStr}`;
}

export function EmbedIpcChart({ serie }: { serie: readonly PuntoIpc[] }) {
  const [mode, setMode] = useState<Mode>("indice");

  const points = useMemo(() => {
    const byMonth = new Map(serie.map((p) => [p.m, p.v]));
    return serie.map((p, idx) => {
      const prev = idx > 0 ? serie[idx - 1] : null;
      const momPct = prev && prev.v > 0 ? ((p.v - prev.v) / prev.v) * 100 : null;
      const prev12 = byMonth.get(getPrev12(p.m));
      const yoyPct = prev12 && prev12 > 0 ? ((p.v - prev12) / prev12) * 100 : null;
      return {
        m: p.m,
        v: p.v,
        momPct: momPct !== null ? Number(momPct.toFixed(2)) : null,
        yoyPct: yoyPct !== null ? Number(yoyPct.toFixed(2)) : null,
      };
    });
  }, [serie]);

  const activeData = useMemo(() => {
    if (mode === "indice") return points;
    if (mode === "mensual") return points.filter((p) => p.momPct !== null);
    return points.filter((p) => p.yoyPct !== null);
  }, [points, mode]);

  const last = activeData.at(-1);
  const kpiValue = last
    ? mode === "indice"
      ? `${formatCl(last.v)}`
      : mode === "mensual"
        ? `${(last.momPct ?? 0) > 0 ? "+" : ""}${formatCl(last.momPct ?? 0)} %`
        : `${formatCl(last.yoyPct ?? 0)} %`
    : "—";

  const kpiMeta = last
    ? mode === "indice"
      ? `Índice base 2023=100 (${last.m})`
      : mode === "mensual"
        ? `Variación mensual (${last.m})`
        : `Inflación 12 meses (${last.m})`
    : "";

  return (
    <div>
      <div className={styles.kpiRow} style={{ justifyContent: "space-between" }}>
        <div>
          <span className={styles.kpiValue}>{kpiValue}</span>{" "}
          <span className={styles.kpiMeta}>{kpiMeta}</span>
        </div>
        <div className={styles.controls} role="group" aria-label="Modo del gráfico">
          {(
            [
              ["indice", "Índice"],
              ["mensual", "Mensual"],
              ["anual", "12 meses"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              aria-pressed={mode === key}
              className={
                mode === key ? `${styles.chip} ${styles.chipActive}` : styles.chip
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          {mode === "mensual" ? (
            <BarChart data={activeData} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" tick={{ fill: "#64748b", fontSize: 11 }} minTickGap={30} />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(v: number) => `${v}%`}
                width={44}
              />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const val = Number(payload[0].value ?? 0);
                  return (
                    <div className={styles.tooltip}>
                      <strong>{`${val > 0 ? "+" : ""}${formatCl(val)} %`}</strong>
                      <div className={styles.tooltipSub}>{String(label)} · Var. mensual</div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="momPct" fill="#2563eb" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          ) : (
            <AreaChart data={activeData} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" tick={{ fill: "#64748b", fontSize: 11 }} minTickGap={30} />
              <YAxis
                domain={mode === "indice" ? ["dataMin - 1", "dataMax + 1"] : [0, "auto"]}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(v: number) =>
                  mode === "indice" ? formatCl(v, 0) : `${v}%`
                }
                width={46}
              />
              {mode === "anual" ? (
                <ReferenceLine
                  y={3}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  label={{ value: "Meta 3%", position: "insideTopRight", fontSize: 10, fill: "#475569" }}
                />
              ) : null}
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const val = Number(payload[0].value ?? 0);
                  return (
                    <div className={styles.tooltip}>
                      <strong>
                        {mode === "indice" ? `${formatCl(val)} pts` : `${formatCl(val)} %`}
                      </strong>
                      <div className={styles.tooltipSub}>
                        {String(label)} · {mode === "indice" ? "Índice IPC" : "Inflación 12m"}
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey={mode === "indice" ? "v" : "yoyPct"}
                stroke="#2563eb"
                strokeWidth={2}
                fill="#dbeafe"
                fillOpacity={0.7}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
