"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Calculator,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Link2,
  Scale,
  Table2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { TradingViewIpcChart } from "@/components/datos/charts/TradingViewIpcChart";
import s from "@/components/datos/vivo/InflacionCalculadora.module.css";
import { TitularDoble } from "@/components/datos/vivo/Vivo";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trackEvent, trackEventOnce } from "@/lib/analytics/marketing";
import { mesCorto, mesLargo, pesos, variacionPorcentual } from "@/lib/datos/formato";
import { ajustarPorIpc, variacionIpc, type PuntoIpc } from "@/lib/datos/ipc";

const MONTOS_RAPIDOS = [
  { valor: 500_000, etiqueta: "Sueldo mínimo ref." },
  { valor: 650_000, etiqueta: "Arriendo" },
  { valor: 1_000_000, etiqueta: "Sueldo $1M" },
  { valor: 4_500_000, etiqueta: "Arancel anual" },
] as const;

const REFERENCIAS_COTIDIANAS = [
  { concepto: "Compra semanal de supermercado", monto: 60_000 },
  { concepto: "Cuentas básicas del hogar", monto: 150_000 },
  { concepto: "Sueldo mínimo referencial", monto: 500_000 },
  { concepto: "Arriendo mensual promedio", monto: 650_000 },
  { concepto: "Sueldo profesional base", monto: 1_000_000 },
  { concepto: "Sueldo profesional consolidado", monto: 2_000_000 },
  { concepto: "Arancel universitario anual", monto: 4_500_000 },
] as const;

type FrecuenciaMonto = "mensual" | "anual" | "unico";

function capitalizar(texto: string): string {
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";
}

function getMesHace12(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr);
  if (!Number.isFinite(y) || !mStr) return "";
  return `${y - 1}-${mStr}`;
}

function formatearMiles(rawDigits: string): string {
  if (!rawDigits) return "";
  const num = Number(rawDigits);
  if (!Number.isFinite(num)) return "";
  return num.toLocaleString("es-CL");
}

function parseDigits(val: string): number {
  const limpio = Number(val.replace(/[^\d]/g, ""));
  return Number.isFinite(limpio) && limpio >= 0 ? limpio : 0;
}

export interface InflacionInteractivaProps {
  serie: readonly PuntoIpc[];
  defaultDesde?: string;
  defaultHasta?: string;
}

export function InflacionInteractiva({
  serie,
  defaultDesde,
  defaultHasta,
}: InflacionInteractivaProps) {
  const primerMes = serie[0]?.m ?? "2024-01";
  const ultimoMes = serie[serie.length - 1]?.m ?? "2026-10";
  const mesHace12 = getMesHace12(ultimoMes);
  const inicialDesde =
    defaultDesde && serie.some((p) => p.m === defaultDesde)
      ? defaultDesde
      : serie.some((p) => p.m === mesHace12)
        ? mesHace12
        : serie.some((p) => p.m === "2025-09")
          ? "2025-09"
          : primerMes;
  const inicialHasta =
    defaultHasta && serie.some((p) => p.m === defaultHasta) ? defaultHasta : ultimoMes;

  const [tabActiva, setTabActiva] = useState<string>("ajustar");
  const [montoRaw, setMontoRaw] = useState<string>("1000000");
  const [frecuencia, setFrecuencia] = useState<FrecuenciaMonto>("mensual");
  const [mesOrigen, setMesOrigen] = useState<string>(inicialDesde);
  const [mesDestino, setMesDestino] = useState<string>(inicialHasta);
  const [verFormula, setVerFormula] = useState<boolean>(false);

  // Tab 2: Comparador de sueldo real
  const [sueldoAntesRaw, setSueldoAntesRaw] = useState<string>("1000000");
  const [sueldoHoyRaw, setSueldoHoyRaw] = useState<string>("1080000");

  const [copiadoResumen, setCopiadoResumen] = useState<boolean>(false);

  useEffect(() => {
    trackEventOnce("datos_view:inflacion", "datos_view", { pagina: "inflacion" });
  }, []);

  // Restaurar parámetros desde la URL tras hidratar (SSR-safe)
  useEffect(() => {
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const mParam = sp.get("monto");
      const dParam = sp.get("desde");
      const hParam = sp.get("hasta");
      if (mParam && /^\d+$/.test(mParam)) setMontoRaw(mParam);
      if (dParam && serie.some((p) => p.m === dParam)) setMesOrigen(dParam);
      if (hParam && serie.some((p) => p.m === hParam)) setMesDestino(hParam);
    };
    const timer = window.setTimeout(syncFromUrl, 0);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [serie]);

  const monto = useMemo(() => parseDigits(montoRaw), [montoRaw]);
  const sueldoAntes = useMemo(() => parseDigits(sueldoAntesRaw), [sueldoAntesRaw]);
  const sueldoHoy = useMemo(() => parseDigits(sueldoHoyRaw), [sueldoHoyRaw]);

  const calculo = useMemo(
    () => ajustarPorIpc(monto, mesOrigen, mesDestino, serie),
    [monto, mesOrigen, mesDestino, serie]
  );

  const variacion = useMemo(
    () => variacionIpc(mesOrigen, mesDestino, serie),
    [mesOrigen, mesDestino, serie]
  );

  // Métricas humanas derivadas del ajuste
  const diferenciaPesos = calculo ? calculo.montoAjustado - monto : null;
  const poderCompraSinReajuste =
    calculo && calculo.factor > 0 ? Math.round(monto / calculo.factor) : null;
  const perdidaPctSinReajuste =
    calculo && calculo.factor > 0 ? (1 / calculo.factor - 1) : null;
  // Pérdida (o ganancia, si las fechas van hacia atrás o hubo deflación) de poder de compra.
  const perdidaPesos = poderCompraSinReajuste !== null ? monto - poderCompraSinReajuste : null;
  const pierde = (perdidaPesos ?? 0) > 0;

  // Cálculo Tab 2: ¿Mi sueldo le ganó a la inflación?
  const comparacionSueldo = useMemo(() => {
    if (sueldoAntes <= 0) return null;
    const empate = ajustarPorIpc(sueldoAntes, mesOrigen, mesDestino, serie);
    if (!empate) return null;
    const brechaMensual = sueldoHoy - empate.montoAjustado;
    const brechaAnual = brechaMensual * 12;
    const varNominal = (sueldoHoy - sueldoAntes) / sueldoAntes;
    const varIpcVal = empate.factor - 1;
    const varReal = (1 + varNominal) / empate.factor - 1;
    return {
      sueldoEmpate: empate.montoAjustado,
      brechaMensual,
      brechaAnual,
      varNominal,
      varIpc: varIpcVal,
      varReal,
      estado:
        Math.abs(brechaMensual) < 500
          ? ("empate" as const)
          : brechaMensual > 0
            ? ("gana" as const)
            : ("pierde" as const),
    };
  }, [sueldoAntes, sueldoHoy, mesOrigen, mesDestino, serie]);

  const notificarCalculo = (tipo = "ipc") => {
    trackEvent("datos_calc", { calculadora: tipo });
  };

  const handleMontoChange = (val: string) => {
    setMontoRaw(val.replace(/[^\d]/g, "").slice(0, 12));
    notificarCalculo("ipc");
  };

  const handleOrigenChange = (val: string) => {
    setMesOrigen(val);
    notificarCalculo("ipc");
  };

  const handleDestinoChange = (val: string) => {
    setMesDestino(val);
    notificarCalculo("ipc");
  };

  const handleSwap = () => {
    setMesOrigen(mesDestino);
    setMesDestino(mesOrigen);
    notificarCalculo("ipc");
  };

  const copiarResultado = async () => {
    if (!calculo) return;
    const rinde = calculo.factor > 0 ? Math.round(monto / calculo.factor) : monto;
    const texto = `${pesos(monto)} de ${mesLargo(mesOrigen)} en ${mesLargo(mesDestino)} compran lo mismo que ${pesos(
      rinde
    )}. Para comprar lo mismo que antes se necesitan ${pesos(calculo.montoAjustado)} (${
      variacion !== null ? variacionPorcentual(variacion) : ""
    } de IPC según el INE). Calculado en programbi.com/datos/inflacion`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoResumen(true);
      toast.success("Resultado copiado al portapapeles");
      window.setTimeout(() => setCopiadoResumen(false), 2000);
    } catch {
      toast.error("No se pudo copiar el resultado");
    }
  };

  const copiarEnlace = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("monto", String(monto));
      url.searchParams.set("desde", mesOrigen);
      url.searchParams.set("hasta", mesDestino);
      await navigator.clipboard.writeText(url.toString());
      toast.success("Enlace con tu cálculo copiado");
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  };


  const selectorMes = (
    id: string,
    etiqueta: string,
    valor: string,
    cambiar: (v: string) => void,
    aria?: string
  ) => (
    <div className={s.campo}>
      <label htmlFor={id} className={s.etiqueta}>
        {etiqueta}
      </label>
      <Select value={valor} onValueChange={cambiar}>
        <SelectTrigger id={id} aria-label={aria} className={s.selector}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {serie.map((p) => (
            <SelectItem key={p.m} value={p.m}>
              {capitalizar(mesLargo(p.m))}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const campoPesos = (id: string, etiqueta: string, valor: string, cambiar: (v: string) => void) => (
    <div className={s.campo}>
      <label htmlFor={id} className={s.etiqueta}>
        {etiqueta}
      </label>
      <span className={s.pesos}>
        <span aria-hidden="true">$</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={formatearMiles(valor)}
          onChange={(e) => cambiar(e.target.value)}
          placeholder="1.000.000"
        />
      </span>
    </div>
  );

  const cambiarSueldo = (fijar: (v: string) => void) => (val: string) => {
    fijar(val.replace(/[^\d]/g, "").slice(0, 12));
    notificarCalculo("ipc_sueldo_real");
  };

  return (
    <>
      <section id="calculadora-ipc" aria-labelledby="calculadora-ipc-titulo" className={s.seccion}>
        <div className={s.encabezado}>
          <TitularDoble id="calculadora-ipc-titulo" gris="Entre dos fechas, con el índice del INE.">
            Reajusta cualquier monto.
          </TitularDoble>
        </div>

        <Tabs value={tabActiva} onValueChange={setTabActiva} className={s.tabs}>
          <TabsList className={s.modos}>
            <TabsTrigger value="ajustar" className={s.modo}>
              <Calculator aria-hidden="true" />
              <span className="hidden md:inline">Poder de compra</span>
              <span className="md:hidden">Reajustar</span>
            </TabsTrigger>
            <TabsTrigger value="sueldo" className={s.modo}>
              <Scale aria-hidden="true" />
              <span className="hidden md:inline">¿Mi sueldo le ganó al IPC?</span>
              <span className="md:hidden">Mi sueldo</span>
            </TabsTrigger>
            <TabsTrigger value="referencias" className={s.modo}>
              <Table2 aria-hidden="true" />
              <span className="hidden md:inline">Ejemplos cotidianos</span>
              <span className="md:hidden">Ejemplos</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: AJUSTAR UN MONTO */}
          <TabsContent value="ajustar" className={s.panel}>
            <div className={s.dos}>
              <div className={s.formulario}>
                {campoPesos("ipc-monto", "Monto de origen, en pesos chilenos", montoRaw, handleMontoChange)}
                <div className={s.chips}>
                  {MONTOS_RAPIDOS.map((preset) => (
                    <button
                      key={preset.valor}
                      type="button"
                      aria-pressed={monto === preset.valor}
                      onClick={() => handleMontoChange(String(preset.valor))}
                    >
                      {preset.etiqueta}
                    </button>
                  ))}
                </div>

                {/* Frecuencia para mostrar impacto anual */}
                <div className={s.campo} role="group" aria-labelledby="ipc-frecuencia">
                  <span id="ipc-frecuencia" className={s.etiqueta}>
                    Tipo de monto (para ver el impacto anual)
                  </span>
                  <div className={s.chips}>
                    {(
                      [
                        { id: "mensual", label: "Mensual" },
                        { id: "anual", label: "Anual" },
                        { id: "unico", label: "Monto único" },
                      ] as const
                    ).map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => setFrecuencia(op.id)}
                        aria-pressed={frecuencia === op.id}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={s.fechas}>
                  {selectorMes("ipc-mes-origen", "Desde qué fecha", mesOrigen, handleOrigenChange, "Mes de origen")}
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Invertir fecha de origen y destino"
                    title="Invertir fechas"
                    className={s.invertir}
                  >
                    <ArrowLeftRight aria-hidden="true" />
                  </button>
                  {selectorMes("ipc-mes-destino", "Hasta qué fecha", mesDestino, handleDestinoChange, "Mes de destino")}
                </div>

                <p className={s.nota}>
                  Cálculo exacto con índice oficial del INE
                  <a href="https://calculadoraipc.ine.cl" target="_blank" rel="noopener noreferrer">
                    ¿Necesitas fechas anteriores? Ir al INE
                    <ExternalLink aria-hidden="true" />
                  </a>
                </p>
              </div>

              {/* Panel de resultado */}
              <div className={s.resultado}>
                {/* Lo principal: cuánto rinde hoy el monto si no se reajustó (pérdida de poder de compra) */}
                <p className={s.frase}>
                  {pesos(monto)} de {mesLargo(mesOrigen)}, en {mesLargo(mesDestino)} compran lo mismo que
                </p>
                <p className={s.cifra} data-calc="rinde">
                  {calculo && poderCompraSinReajuste !== null ? pesos(poderCompraSinReajuste) : "Sin dato"}
                </p>

                {calculo && perdidaPesos !== null && perdidaPctSinReajuste !== null ? (
                  <p className={s.veredicto} data-calc="perdida">
                    {pierde ? <TrendingDown aria-hidden="true" /> : <TrendingUp aria-hidden="true" />}
                    {pierde ? "Pierden" : "Ganan"} {pesos(Math.abs(perdidaPesos))} de poder de compra (
                    {Math.abs(perdidaPctSinReajuste * 100).toFixed(1).replace(".", ",")} %)
                  </p>
                ) : (
                  <p className={s.frase}>Selecciona dos fechas válidas para calcular el ajuste por inflación.</p>
                )}

                {calculo && diferenciaPesos !== null ? (
                  <dl className={s.filas}>
                    <div>
                      <dt>
                        Para comprar lo mismo que antes
                        <span>
                          {diferenciaPesos >= 0 ? "+" : ""}
                          {pesos(diferenciaPesos)} de reajuste necesario
                        </span>
                      </dt>
                      <dd data-calc="ajustado">{pesos(calculo.montoAjustado)}</dd>
                    </div>
                    {frecuencia === "mensual" && perdidaPesos !== null ? (
                      <div>
                        <dt>
                          Si es un sueldo sin reajuste
                          <span>
                            {pierde ? "menos" : "más"} de poder de compra con precios de {mesCorto(mesDestino)}
                          </span>
                        </dt>
                        <dd>{pesos(Math.abs(perdidaPesos))} al mes</dd>
                      </div>
                    ) : (
                      <div>
                        <dt>
                          Inflación del período
                          <span>Variación del IPC entre ambas fechas</span>
                        </dt>
                        <dd>{variacion !== null ? variacionPorcentual(variacion) : "Sin dato"}</dd>
                      </div>
                    )}
                  </dl>
                ) : null}

                {/* Acciones y detalle colapsable */}
                <div className={s.acciones}>
                  <button type="button" onClick={copiarResultado}>
                    {copiadoResumen ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copiadoResumen ? "Copiado" : "Copiar resultado"}
                  </button>
                  <button type="button" onClick={copiarEnlace}>
                    <Link2 aria-hidden="true" />
                    Compartir cálculo
                  </button>
                </div>

                {calculo ? (
                  <Collapsible open={verFormula} onOpenChange={setVerFormula}>
                    <CollapsibleTrigger className={s.verFormula}>
                      <ChevronDown data-abierto={verFormula || undefined} aria-hidden="true" />
                      {verFormula ? "Ocultar cálculo paso a paso" : "Ver cómo se calcula paso a paso"}
                    </CollapsibleTrigger>
                    <CollapsibleContent className={s.formula}>
                      <strong>Fórmula oficial del INE</strong>
                      <p>
                        {pesos(monto)} × ({calculo.ipcHasta.toFixed(2).replace(".", ",")} /{" "}
                        {calculo.ipcDesde.toFixed(2).replace(".", ",")}) = <b>{pesos(calculo.montoAjustado)}</b>
                      </p>
                      <p>
                        Factor de reajuste: {calculo.factor.toFixed(4).replace(".", ",")} · IPC{" "}
                        {mesCorto(mesOrigen)} ({calculo.ipcDesde.toFixed(2).replace(".", ",")}) → IPC{" "}
                        {mesCorto(mesDestino)} ({calculo.ipcHasta.toFixed(2).replace(".", ",")})
                      </p>
                    </CollapsibleContent>
                  </Collapsible>
                ) : null}
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: ¿MI SUELDO LE GANÓ A LA INFLACIÓN? */}
          <TabsContent value="sueldo" className={s.panel}>
            <div className={s.dos}>
              <div className={s.formulario}>
                <div>
                  <h2 className={s.subtitulo}>Comprueba si tu sueldo ganó o perdió poder de compra</h2>
                  <p className={s.ayuda}>
                    Compara tu sueldo anterior con el actual y te mostramos cuánto debías recibir solo para
                    empatar la subida de precios.
                  </p>
                </div>
                <div className={s.par}>
                  {campoPesos("sueldo-antes", `Sueldo en ${mesLargo(mesOrigen)}`, sueldoAntesRaw, cambiarSueldo(setSueldoAntesRaw))}
                  {campoPesos("sueldo-hoy", `Sueldo en ${mesLargo(mesDestino)}`, sueldoHoyRaw, cambiarSueldo(setSueldoHoyRaw))}
                </div>
                <div className={s.par}>
                  {selectorMes("sueldo-fecha-inicial", "Fecha inicial", mesOrigen, handleOrigenChange)}
                  {selectorMes("sueldo-fecha-actual", "Fecha actual", mesDestino, handleDestinoChange)}
                </div>
              </div>

              <div className={s.resultado}>
                {comparacionSueldo ? (
                  <>
                    <p className={s.veredicto} data-estado={comparacionSueldo.estado}>
                      {comparacionSueldo.estado === "gana" ? (
                        <TrendingUp aria-hidden="true" />
                      ) : comparacionSueldo.estado === "pierde" ? (
                        <TrendingDown aria-hidden="true" />
                      ) : null}
                      {comparacionSueldo.estado === "gana"
                        ? "Le ganaste a la inflación"
                        : comparacionSueldo.estado === "pierde"
                          ? "Perdiste poder de compra"
                          : "Empataste con la inflación"}
                    </p>
                    <p className={s.frase}>Diferencia real mensual frente al IPC</p>
                    <p className={s.cifra}>
                      {comparacionSueldo.brechaMensual >= 0 ? "+" : ""}
                      {pesos(comparacionSueldo.brechaMensual)}
                      <small>/mes</small>
                    </p>
                    <p className={s.frase}>
                      Equivale a{" "}
                      <strong>
                        {comparacionSueldo.brechaAnual >= 0 ? "+" : ""}
                        {pesos(comparacionSueldo.brechaAnual)}
                      </strong>{" "}
                      en un año completo.
                    </p>
                    <dl className={s.filas}>
                      <div>
                        <dt>
                          Para solo empatar al IPC
                          <span>Inflación período: {variacionPorcentual(comparacionSueldo.varIpc)}</span>
                        </dt>
                        <dd>{pesos(comparacionSueldo.sueldoEmpate)}</dd>
                      </div>
                      <div>
                        <dt>
                          Cambio nominal de tu sueldo
                          <span>
                            De {pesos(sueldoAntes)} a {pesos(sueldoHoy)}
                          </span>
                        </dt>
                        <dd>{variacionPorcentual(comparacionSueldo.varNominal)}</dd>
                      </div>
                      <div>
                        <dt>Variación real</dt>
                        <dd>{variacionPorcentual(comparacionSueldo.varReal)}</dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <p className={s.frase}>
                    Ingresa ambos sueldos para ver si tu remuneración superó la inflación del período.
                  </p>
                )}
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: EJEMPLOS COTIDIANOS */}
          <TabsContent value="referencias" className={s.panel}>
            <h2 className={s.subtitulo}>¿Cuánto subieron distintos montos cotidianos?</h2>
            <p className={s.ayuda}>
              Equivalencia entre {mesLargo(mesOrigen)} y {mesLargo(mesDestino)}. Haz clic en «Usar» para llevar
              cualquier monto a la calculadora.
              {variacion !== null ? <strong> IPC del tramo: {variacionPorcentual(variacion)}</strong> : null}
            </p>

            <div className={s.tabla}>
              <Table className="tabular-nums">
                <TableHeader>
                  <TableRow>
                    <TableHead>Ejemplo cotidiano</TableHead>
                    <TableHead className="text-right">En {mesCorto(mesOrigen)}</TableHead>
                    <TableHead className="text-right">En {mesCorto(mesDestino)}</TableHead>
                    <TableHead className="text-right">Diferencia</TableHead>
                    <TableHead className="text-right">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {REFERENCIAS_COTIDIANAS.map((ref) => {
                    const adj = ajustarPorIpc(ref.monto, mesOrigen, mesDestino, serie);
                    const diff = adj ? adj.montoAjustado - ref.monto : null;
                    return (
                      <TableRow key={ref.concepto}>
                        <TableCell className="font-medium">{ref.concepto}</TableCell>
                        <TableCell className="text-right">{pesos(ref.monto)}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {adj ? pesos(adj.montoAjustado) : "Sin dato"}
                        </TableCell>
                        <TableCell className="text-right">
                          {diff !== null ? `${diff >= 0 ? "+" : ""}${pesos(diff)}` : "Sin dato"}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            aria-label={`Usar ${ref.concepto}`}
                            className={s.usar}
                            onClick={() => {
                              setMontoRaw(String(ref.monto));
                              setTabActiva("ajustar");
                              notificarCalculo("ipc_preset");
                            }}
                          >
                            Usar
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Gráfico interactivo TradingView Lightweight Charts */}
      <TradingViewIpcChart serie={serie} />
    </>
  );
}
