"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./ChartEmbed.module.css";

export interface SimpleSeriesPoint {
  label: string;
  value: number;
}

export function EmbedSimpleSeriesChart({
  data,
  type = "area",
  color = "#2563eb",
  fillColor = "#dbeafe",
  unit = "%",
  decimals = 1,
  kpiLabel,
  kpiMeta,
}: {
  data: readonly SimpleSeriesPoint[];
  type?: "area" | "bar";
  color?: string;
  fillColor?: string;
  unit?: string;
  decimals?: number;
  kpiLabel?: string;
  kpiMeta?: string;
}) {
  const formatVal = (v: number) =>
    `${v.toFixed(decimals).replace(".", ",")}${unit ? ` ${unit}` : ""}`;

  return (
    <div>
      {kpiLabel ? (
        <div className={styles.kpiRow}>
          <span className={styles.kpiValue}>{kpiLabel}</span>
          {kpiMeta ? <span className={styles.kpiMeta}>{kpiMeta}</span> : null}
        </div>
      ) : null}

      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          {type === "bar" ? (
            <BarChart
              data={[...data]}
              margin={{ top: 8, right: 12, left: -8, bottom: 4 }}
            >
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 11 }}
                minTickGap={26}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(v: number) => `${v}${unit}`}
                width={44}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const val = Number(payload[0].value ?? 0);
                  return (
                    <div className={styles.tooltip}>
                      <strong>{formatVal(val)}</strong>
                      <div className={styles.tooltipSub}>{String(label)}</div>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="value"
                fill={color}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          ) : (
            <AreaChart
              data={[...data]}
              margin={{ top: 8, right: 12, left: -8, bottom: 4 }}
            >
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 11 }}
                minTickGap={30}
              />
              <YAxis
                domain={[0, "auto"]}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(v: number) => `${v}${unit}`}
                width={44}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const val = Number(payload[0].value ?? 0);
                  return (
                    <div className={styles.tooltip}>
                      <strong>{formatVal(val)}</strong>
                      <div className={styles.tooltipSub}>{String(label)}</div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fill={fillColor}
                fillOpacity={0.65}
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
