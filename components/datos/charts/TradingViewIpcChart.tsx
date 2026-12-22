"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type Time,
} from "lightweight-charts";
import {
  BarChart3,
  Download,
  Table2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import s from "@/components/datos/vivo/InflacionGrafico.module.css";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { trackDatosChartDownload } from "@/lib/analytics/marketing";
import {
  buildCsvContent,
  buildExportFilename,
  downloadCsvFile,
} from "@/lib/datos/chart-export";
import { ChartExportBar } from "@/components/datos/chart-export/ChartExportBar";
import { mesCorto, mesLargo } from "@/lib/datos/formato";
import type { PuntoIpc } from "@/lib/datos/ipc";
import { cn } from "@/lib/utils";

type ChartMode = "indice" | "mensual" | "anual";
type TimeframeKey = "6M" | "1A" | "2A" | "Todo";

interface EnrichedIpcPoint {
  m: string;
  time: string;
  mesCortoLabel: string;
  mesLargoLabel: string;
  v: number;
  momPct: number | null;
  yoyPct: number | null;
}

export interface TradingViewIpcChartProps {
  serie: readonly PuntoIpc[];
  className?: string;
}

function capitalizar(texto: string): string {
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";
}

function formatMesHud(ym: string): string {
  const largo = mesLargo(ym).replace(" de ", " ");
  return capitalizar(largo);
}

function formatNumeroCl(val: number, decimals = 2): string {
  return val.toFixed(decimals).replace(".", ",");
}

function formatPctCl(val: number, decimals = 2, withSign = true): string {
  const abs = Math.abs(val).toFixed(decimals).replace(".", ",");
  if (abs === "0,00" || abs === "0,0") return `${abs}%`;
  const sign = withSign ? (val > 0 ? "+" : "−") : val < 0 ? "−" : "";
  return `${sign}${abs}%`;
}

function getPrev12Month(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr);
  if (!Number.isFinite(y) || !mStr) return "";
  return `${y - 1}-${mStr}`;
}

const TIMEFRAMES: readonly { key: TimeframeKey; label: string; months: number | null }[] = [
  { key: "6M", label: "6M", months: 6 },
  { key: "1A", label: "1A", months: 12 },
  { key: "2A", label: "2A", months: 24 },
  { key: "Todo", label: "Todo", months: null },
];

export function TradingViewIpcChart({ serie, className }: TradingViewIpcChartProps) {
  const [mode, setMode] = useState<ChartMode>("indice");
  const [timeframe, setTimeframe] = useState<TimeframeKey>("Todo");
  const [showTable, setShowTable] = useState<boolean>(false);
  const [hoveredTime, setHoveredTime] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);

  const enriched = useMemo<EnrichedIpcPoint[]>(() => {
    const byMonth = new Map(serie.map((p) => [p.m, p.v]));
    return serie.map((p, idx) => {
      const prev = idx > 0 ? serie[idx - 1] : null;
      const momPct = prev && prev.v > 0 ? ((p.v - prev.v) / prev.v) * 100 : null;
      const prev12 = byMonth.get(getPrev12Month(p.m));
      const yoyPct = prev12 && prev12 > 0 ? ((p.v - prev12) / prev12) * 100 : null;
      return {
        m: p.m,
        time: `${p.m}-01`,
        mesCortoLabel: capitalizar(mesCorto(p.m)),
        mesLargoLabel: capitalizar(mesLargo(p.m)),
        v: p.v,
        momPct,
        yoyPct,
      };
    });
  }, [serie]);

  const activeSeriesPoints = useMemo(() => {
    if (mode === "indice") return enriched;
    if (mode === "mensual") return enriched.filter((p) => p.momPct !== null);
    return enriched.filter((p) => p.yoyPct !== null);
  }, [enriched, mode]);

  // Crear y limpiar gráfico TradingView Lightweight Charts v5
  useEffect(() => {
    if (showTable) return;
    const container = containerRef.current;
    if (!container || activeSeriesPoints.length === 0) return;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: "#FFFFFF" },
        textColor: "#55575d",
        fontFamily: "var(--font-sans), system-ui, -apple-system, sans-serif",
        fontSize: 12,
        attributionLogo: false,
      },
      width: container.clientWidth,
      height: container.clientHeight || 340,
      grid: {
        vertLines: { visible: false },
        horzLines: { color: "#eeeef0" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#131313",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#131313",
        },
        horzLine: {
          color: "#131313",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#131313",
        },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.14, bottom: 0.1 },
      },
      timeScale: {
        borderColor: "#dfe0e3",
        timeVisible: false,
        rightOffset: 2,
        barSpacing: 18,
        minBarSpacing: 6,
      },
      localization: {
        locale: "es-CL",
        priceFormatter: (price: number) =>
          mode === "indice" ? formatNumeroCl(price, 2) : `${formatNumeroCl(price, 2)}%`,
      },
      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: false,
        pinch: true,
      },
    });

    chartRef.current = chart;

    if (mode === "indice") {
      const series = chart.addSeries(AreaSeries, {
        lineColor: "#e8590c",
        lineWidth: 2,
        topColor: "rgba(232, 89, 12, 0.24)",
        bottomColor: "rgba(232, 89, 12, 0.01)",
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: "#FFFFFF",
        crosshairMarkerBorderWidth: 2,
        crosshairMarkerBackgroundColor: "#e8590c",
        priceLineVisible: false,
        lastValueVisible: true,
      });
      series.setData(
        activeSeriesPoints.map((p) => ({
          time: p.time as Time,
          value: p.v,
        }))
      );
    } else if (mode === "mensual") {
      const series = chart.addSeries(HistogramSeries, {
        base: 0,
        priceFormat: {
          type: "custom",
          formatter: (price: number) => `${formatNumeroCl(price, 2)}%`,
        },
        priceLineVisible: false,
        lastValueVisible: true,
      });
      series.setData(
        activeSeriesPoints.map((p) => {
          const val = p.momPct ?? 0;
          const color =
            val > 0.001 ? "#e8590c" : val < -0.001 ? "#6b6d74" : "#b9bbc0";
          return {
            time: p.time as Time,
            value: Number(val.toFixed(2)),
            color,
          };
        })
      );
      series.createPriceLine({
        price: 0,
        color: "#CBD5E1",
        lineWidth: 1,
        lineStyle: LineStyle.Solid,
        axisLabelVisible: false,
      });
    } else {
      const series = chart.addSeries(AreaSeries, {
        lineColor: "#e8590c",
        lineWidth: 2,
        topColor: "rgba(232, 89, 12, 0.22)",
        bottomColor: "rgba(232, 89, 12, 0.01)",
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: "#FFFFFF",
        crosshairMarkerBorderWidth: 2,
        crosshairMarkerBackgroundColor: "#e8590c",
        priceLineVisible: false,
        lastValueVisible: true,
      });
      series.setData(
        activeSeriesPoints.map((p) => ({
          time: p.time as Time,
          value: Number((p.yoyPct ?? 0).toFixed(2)),
        }))
      );
      series.createPriceLine({
        price: 3.0,
        color: "#64748B",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: "Meta BCCh 3,0%",
      });
    }

    // Aplicar rango inicial según timeframe seleccionado
    const tfObj = TIMEFRAMES.find((t) => t.key === timeframe);
    if (tfObj?.months && activeSeriesPoints.length > tfObj.months) {
      chart.timeScale().setVisibleLogicalRange({
        from: activeSeriesPoints.length - tfObj.months,
        to: activeSeriesPoints.length - 1,
      });
    } else {
      chart.timeScale().fitContent();
    }

    chart.subscribeCrosshairMove((param) => {
      if (!param.point || !param.time) {
        setHoveredTime(null);
        return;
      }
      if (typeof param.time === "string") {
        setHoveredTime(param.time);
      } else {
        setHoveredTime(null);
      }
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        chart.applyOptions({ width, height });
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [activeSeriesPoints, mode, showTable, timeframe]);

  // Punto activo en el HUD (hover o último punto disponible)
  const hudPoint = useMemo(() => {
    if (activeSeriesPoints.length === 0) return null;
    if (hoveredTime) {
      const found = activeSeriesPoints.find((p) => p.time === hoveredTime);
      if (found) return found;
    }
    return activeSeriesPoints[activeSeriesPoints.length - 1] ?? null;
  }, [activeSeriesPoints, hoveredTime]);

  const hudPrevPoint = useMemo(() => {
    if (!hudPoint) return null;
    const idx = activeSeriesPoints.findIndex((p) => p.m === hudPoint.m);
    return idx > 0 ? activeSeriesPoints[idx - 1] : null;
  }, [activeSeriesPoints, hudPoint]);

  const hudDisplay = useMemo(() => {
    if (!hudPoint) return null;
    if (mode === "indice") {
      const delta = hudPoint.momPct;
      return {
        value: formatNumeroCl(hudPoint.v, 2),
        unit: "pts",
        deltaLabel: delta !== null ? `${formatPctCl(delta, 2, true)} mensual` : "Inicio serie",
        deltaDirection: delta === null ? 0 : delta > 0 ? 1 : delta < 0 ? -1 : 0,
      };
    }
    if (mode === "mensual") {
      const val = hudPoint.momPct ?? 0;
      const prevVal = hudPrevPoint?.momPct ?? null;
      const diffPp = prevVal !== null ? val - prevVal : null;
      return {
        value: formatPctCl(val, 2, true),
        unit: "mensual",
        deltaLabel:
          diffPp !== null
            ? `${diffPp >= 0 ? "+" : "−"}${formatNumeroCl(Math.abs(diffPp), 2)} pp vs mes ant.`
            : "Variación mensual",
        deltaDirection: val > 0 ? 1 : val < 0 ? -1 : 0,
      };
    }
    const val = hudPoint.yoyPct ?? 0;
    const prevVal = hudPrevPoint?.yoyPct ?? null;
    const diffPp = prevVal !== null ? val - prevVal : null;
    return {
      value: formatPctCl(val, 2, false),
      unit: "12 meses",
      deltaLabel:
        diffPp !== null
          ? `${diffPp >= 0 ? "+" : "−"}${formatNumeroCl(Math.abs(diffPp), 2)} pp vs mes ant.`
          : "Variación 12 meses",
      deltaDirection: val > 3.0 ? 1 : val < 3.0 ? -1 : 0,
    };
  }, [hudPoint, hudPrevPoint, mode]);

  const handleTimeframeClick = (nextTf: TimeframeKey) => {
    setTimeframe(nextTf);
    const chart = chartRef.current;
    if (!chart || activeSeriesPoints.length === 0) return;
    const tfObj = TIMEFRAMES.find((t) => t.key === nextTf);
    if (tfObj?.months && activeSeriesPoints.length > tfObj.months) {
      chart.timeScale().setVisibleLogicalRange({
        from: activeSeriesPoints.length - tfObj.months,
        to: activeSeriesPoints.length - 1,
      });
    } else {
      chart.timeScale().fitContent();
    }
  };

  const handleDescargarCsv = () => {
    const tfObj = TIMEFRAMES.find((t) => t.key === timeframe);
    const filtered =
      tfObj?.months && enriched.length > tfObj.months
        ? enriched.slice(-tfObj.months)
        : enriched;
    const ultimoCodigo = filtered[filtered.length - 1]?.m ?? "serie";
    const content = buildCsvContent({
      title: "Evolución oficial del IPC en Chile (Base 2023 = 100)",
      sourceLabel: "INE, IPC base 2023",
      canonicalPath: "/datos/inflacion",
      period: ultimoCodigo,
      license: "CC BY-SA 4.0",
      data: {
        separator: ",",
        decimalComma: false,
        columns: [
          "mes",
          "periodo",
          "indice_ipc_base_2023_100",
          "variacion_mensual_pct",
          "inflacion_12_meses_pct",
        ],
        rows: filtered.map((p) => [
          p.m,
          p.mesLargoLabel,
          p.v.toFixed(2),
          p.momPct !== null ? p.momPct.toFixed(2) : "",
          p.yoyPct !== null ? p.yoyPct.toFixed(2) : "",
        ]),
      },
    });
    downloadCsvFile(buildExportFilename("ipc-chile", ultimoCodigo, "csv"), content);
    trackDatosChartDownload({
      formato: "csv",
      chart_id: "ipc-chile",
      recurso: "ipc-chile",
      dataset: "inflacion",
      country: "CL",
      page_path: "/datos/inflacion",
    });
    toast.success("Archivo CSV descargado");
  };

  const primerMes = enriched[0]?.mesCortoLabel ?? "";
  const ultimoMes = enriched[enriched.length - 1]?.mesCortoLabel ?? "";

  return (
    <section aria-labelledby="ipc-tv-chart-title" className={cn(s.seccion, className)}>
      <header className={s.encabezado}>
        <h2 id="ipc-tv-chart-title" className={s.titulo}>
          Evolución oficial del IPC en Chile
        </h2>
        <p>
          Serie mensual INE (Base 2023 = 100) · {primerMes} a {ultimoMes} ({enriched.length} meses)
        </p>
      </header>

      <div className={s.bloque}>
        {/* Controles de modo y ventana temporal */}
        <div className={s.controles}>
          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(val) => {
              if (val === "indice" || val === "mensual" || val === "anual") {
                setMode(val);
                setHoveredTime(null);
              }
            }}
            aria-label="Modo del gráfico IPC"
            className={s.modos}
          >
            <ToggleGroupItem value="indice" className={s.pildora}>
              Índice IPC (2023=100)
            </ToggleGroupItem>
            <ToggleGroupItem value="mensual" className={s.pildora}>
              Variación mensual (%)
            </ToggleGroupItem>
            <ToggleGroupItem value="anual" className={s.pildora}>
              Inflación 12 meses (%)
            </ToggleGroupItem>
          </ToggleGroup>

          {!showTable ? (
            <div role="group" aria-label="Ventana temporal" className={s.ventana}>
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf.key}
                  type="button"
                  onClick={() => handleTimeframeClick(tf.key)}
                  aria-pressed={timeframe === tf.key}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div ref={captureRef} className={s.lienzo}>
          {!showTable && hudPoint && hudDisplay ? (
            <div className={s.lectura}>
              <p>
                <span>{formatMesHud(hudPoint.m)}</span>
                <strong>{hudDisplay.value}</strong>
                <span>{hudDisplay.unit}</span>
              </p>
              <p className={s.delta}>
                {hudDisplay.deltaDirection > 0 ? (
                  <TrendingUp aria-hidden="true" />
                ) : hudDisplay.deltaDirection < 0 ? (
                  <TrendingDown aria-hidden="true" />
                ) : null}
                {hudDisplay.deltaLabel}
              </p>
            </div>
          ) : null}

          {/* Contenedor TradingView o Tabla */}
          {!showTable ? (
            <div
              ref={containerRef}
              className={s.grafico}
              role="group"
              aria-label="Gráfico interactivo de evolución del IPC en Chile"
            />
          ) : (
            <div className={s.tabla} tabIndex={0} role="region" aria-label="Tabla del IPC">
              <Table className="tabular-nums">
                <TableHeader>
                  <TableRow>
                    <TableHead>Período</TableHead>
                    <TableHead className="text-right">Índice IPC</TableHead>
                    <TableHead className="text-right">Var. mensual</TableHead>
                    <TableHead className="text-right">Inflación 12m</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...enriched].reverse().map((row) => (
                    <TableRow key={row.m}>
                      <TableCell className="font-medium">{row.mesLargoLabel}</TableCell>
                      <TableCell className="text-right font-semibold">{formatNumeroCl(row.v, 2)}</TableCell>
                      <TableCell className="text-right">
                        {row.momPct !== null ? formatPctCl(row.momPct, 2, true) : "Sin dato"}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.yoyPct !== null ? formatPctCl(row.yoyPct, 2, false) : "Sin dato"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className={s.descargas}>
          <button type="button" onClick={() => setShowTable((prev) => !prev)} aria-pressed={showTable} className={s.accion}>
            {showTable ? <BarChart3 aria-hidden="true" /> : <Table2 aria-hidden="true" />}
            {showTable ? "Ver gráfico" : "Ver tabla"}
          </button>
          <button type="button" onClick={handleDescargarCsv} className={s.accion}>
            <Download aria-hidden="true" />
            Exportar CSV
          </button>
          <ChartExportBar
            inline
            variant="shadcn"
            targetRef={captureRef}
            chartId="ipc-chile"
            title="Evolución oficial del IPC en Chile"
            sourceLabel="INE, IPC base 2023"
            dataset="inflacion"
            country="CL"
            canonicalPath="/datos/inflacion"
            embedPath="/datos/inflacion/embed/ipc"
            embedHeight={420}
            period={enriched[enriched.length - 1]?.m}
            license="CC BY-SA 4.0"
            actions={["png", "embed"]}
            pngDisabled={showTable}
            onBeforeCapture={() => setHoveredTime(null)}
          />
        </div>
      </div>

      <p className={s.pie}>
        {mode === "anual"
          ? "Línea punteada indica la meta de inflación del Banco Central de Chile (3,0% anual)."
          : "Pasa el cursor sobre el gráfico para inspeccionar el detalle mensual."}{" "}
        Fuente: INE · Base 2023 = 100
      </p>
    </section>
  );
}
