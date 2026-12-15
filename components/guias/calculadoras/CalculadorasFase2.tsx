"use client";

import { useMemo, useState } from "react";
import { MarcoCalculadora } from "./CalculadoraGuia";
import { PARAMETROS_CO } from "@/config/parametros-temporada/co";
import { PARAMETROS_PE } from "@/config/parametros-temporada/pe";
import { PARAMETROS_UY } from "@/config/parametros-temporada/uy";
import { SALARIO_MINIMO_2026_MX } from "@/lib/datos-mx/parametros";
import { getIpcSeries } from "@/lib/datos/ipc";
import { calcularNominaCo } from "@/lib/calculadoras/nomina-co";
import {
  calcularGratificacionPe,
  type RegimenLaboralPe,
  type SeguroSaludPe,
} from "@/lib/calculadoras/gratificacion-pe";
import { calcularFiniquitoMx, type CausalFiniquitoMx } from "@/lib/calculadoras/finiquito-mx";
import {
  calcularLiquidacionPe,
  type MotivoCesePe,
  type RegimenPrevisionalPe,
} from "@/lib/calculadoras/liquidacion-pe";
import { calcularRentaQuintaPe } from "@/lib/calculadoras/renta-quinta-pe";
import { calcularPrimaCo } from "@/lib/calculadoras/prima-co";
import { calcularVacacionesCo } from "@/lib/calculadoras/vacaciones-co";
import { calcularSueldoUy, type SituacionFonasaUy } from "@/lib/calculadoras/sueldo-uy";
import { calcularReajusteSueldoIpcCl } from "@/lib/calculadoras/reajuste-sueldo-ipc-cl";
import { calcularAlquilerIpcAr } from "@/lib/calculadoras/alquiler-ipc-ar";
import { calcularF29IvaCl } from "@/lib/calculadoras/f29-iva-cl";
import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";

const CAMPO =
  "h-12 w-full rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] px-3.5 text-base text-[var(--g-ink)] tabular-nums outline-none transition-colors focus:border-[var(--g-accent)] focus:ring-2 focus:ring-[var(--g-accent)]/20";

const COP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const PEN = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", minimumFractionDigits: 2 });
const MXN = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });
const UYU = new Intl.NumberFormat("es-UY", { style: "currency", currency: "UYU", minimumFractionDigits: 2 });
const CLP = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
const ARS = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

function num(texto: string): number | null {
  const limpio = texto.replace(/[^\d.]/g, "");
  if (!limpio) return null;
  const n = Number(limpio);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function Fila({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-[var(--g-muted)]">
        {href ? (
          <a href={href} className="underline decoration-[var(--g-border-strong)] underline-offset-2 hover:text-[var(--g-ink)]">
            {label}
          </a>
        ) : (
          label
        )}
      </dt>
      <dd className="font-semibold text-[var(--g-ink)] tabular-nums">{value}</dd>
    </div>
  );
}

export function CalcNominaCo({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [salario, setSalario] = useState(String(PARAMETROS_CO.smmlv.valor));
  const [dias, setDias] = useState("30");
  const [extras, setExtras] = useState("0");

  const res = useMemo(() => {
    const s = num(salario);
    const d = num(dias) ?? 30;
    const e = num(extras) ?? 0;
    return s && s > 0 ? calcularNominaCo({ salarioMensual: s, diasTrabajados: d, horasExtras: e }) : null;
  }, [salario, dias, extras]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de nómina en Colombia"
      subtitulo="Devengado, auxilio de transporte, deducciones (salud, pensión, FSP) y provisiones."
      onReset={() => {
        setSalario(String(PARAMETROS_CO.smmlv.valor));
        setDias("30");
        setExtras("0");
      }}
      valoresUsados={[
        {
          etiqueta: "SMMLV 2026",
          valor: COP.format(PARAMETROS_CO.smmlv.valor),
          vigenteDesde: PARAMETROS_CO.smmlv.vigenteDesde,
          fuenteUrl: PARAMETROS_CO.smmlv.fuenteUrl,
          fuenteNombre: "MinTrabajo",
        },
        {
          etiqueta: "Auxilio de transporte 2026",
          valor: COP.format(PARAMETROS_CO.auxilioTransporte.valor),
          vigenteDesde: PARAMETROS_CO.auxilioTransporte.vigenteDesde,
          fuenteUrl: PARAMETROS_CO.auxilioTransporte.fuenteUrl,
          fuenteNombre: "MinTrabajo",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Neto a pagar al trabajador</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {COP.format(res.netoPagar)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Salario devengado + extras" value={COP.format(res.ibc)} href="#devengados-auxilio-ibc" />
              <Fila
                label={res.aplicaAuxilio ? "Auxilio de transporte (≤ 2 SMMLV)" : "Auxilio de transporte (no aplica)"}
                value={COP.format(res.auxilioTransporte)}
                href="#devengados-auxilio-ibc"
              />
              <Fila label="Total devengado" value={COP.format(res.totalDevengado)} href="#devengados-auxilio-ibc" />
              <Fila label="Salud (4 %)" value={COP.format(res.saludEmpleado)} href="#deducciones-salud-pension" />
              <Fila label="Pensión (4 %)" value={COP.format(res.pensionEmpleado)} href="#deducciones-salud-pension" />
              <Fila label="Fondo Solidaridad Pensional" value={COP.format(res.fsp)} href="#fsp-buscarx-excel" />
              <Fila label="Provisión Prima / Cesantías (c/u)" value={COP.format(res.provisionPrima)} href="#provisiones-neto-pagar" />
              <Fila label="Provisión Vacaciones" value={COP.format(res.provisionVacaciones)} href="#provisiones-neto-pagar" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un salario mensual válido.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-sal`} className="text-sm font-semibold text-[var(--g-ink)]">Salario mensual (Ejemplo)</label>
          <input id={`${id}-sal`} inputMode="numeric" value={salario} onChange={(e) => { onInteract(); setSalario(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dias`} className="text-sm font-semibold text-[var(--g-ink)]">Días (1–30)</label>
          <input id={`${id}-dias`} inputMode="numeric" value={dias} onChange={(e) => { onInteract(); setDias(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-ext`} className="text-sm font-semibold text-[var(--g-ink)]">Horas extras / recargos</label>
          <input id={`${id}-ext`} inputMode="numeric" value={extras} onChange={(e) => { onInteract(); setExtras(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcGratificacionPe({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [basico, setBasico] = useState("3000");
  const [asigFam, setAsigFam] = useState("0");
  const [vars, setVars] = useState("0");
  const [meses, setMeses] = useState("6");
  const [seguro, setSeguro] = useState<SeguroSaludPe>("ESSALUD");
  const [regimen, setRegimen] = useState<RegimenLaboralPe>("general");

  const res = useMemo(() => {
    const b = num(basico);
    return b && b > 0
      ? calcularGratificacionPe({
          basico: b,
          asignacionFamiliar: num(asigFam) ?? 0,
          promedioVariables: num(vars) ?? 0,
          mesesCompletos: num(meses) ?? 6,
          seguro,
          regimen,
        })
      : null;
  }, [basico, asigFam, vars, meses, seguro, regimen]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de gratificación (Perú)"
      subtitulo="Gratificación de julio o diciembre más bonificación extraordinaria según seguro y régimen."
      onReset={() => {
        setBasico("3000");
        setAsigFam("0");
        setVars("0");
        setMeses("6");
        setSeguro("ESSALUD");
        setRegimen("general");
      }}
      valoresUsados={[
        {
          etiqueta: "Bonificación Ley 30334",
          valor: "9 % EsSalud / 6,75 % EPS",
          vigenteDesde: "2015-06-21",
          fuenteUrl: "https://www.gob.pe/mtpe",
          fuenteNombre: "MTPE",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Total a recibir</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {PEN.format(res.totalRecibir)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Remuneración computable" value={PEN.format(res.remuneracionComputable)} href="#remuneracion-computable" />
              <Fila label="Gratificación bruta" value={PEN.format(res.gratificacionBruta)} href="#calculo-gratificacion-bonificacion" />
              <Fila label={`Bonificación (${(res.bonificacionPct * 100).toFixed(2).replace(".", ",")} %)`} value={PEN.format(res.bonificacionExtraordinaria)} href="#calculo-gratificacion-bonificacion" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa una remuneración básica válida.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-bas`} className="text-sm font-semibold text-[var(--g-ink)]">Básico mensual (Ejemplo)</label>
          <input id={`${id}-bas`} inputMode="decimal" value={basico} onChange={(e) => { onInteract(); setBasico(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-af`} className="text-sm font-semibold text-[var(--g-ink)]">Asignación familiar</label>
          <input id={`${id}-af`} inputMode="decimal" value={asigFam} onChange={(e) => { onInteract(); setAsigFam(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-var`} className="text-sm font-semibold text-[var(--g-ink)]">Promedio variables</label>
          <input id={`${id}-var`} inputMode="decimal" value={vars} onChange={(e) => { onInteract(); setVars(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-mes`} className="text-sm font-semibold text-[var(--g-ink)]">Meses completos (1–6)</label>
          <input id={`${id}-mes`} inputMode="numeric" value={meses} onChange={(e) => { onInteract(); setMeses(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-seg`} className="text-sm font-semibold text-[var(--g-ink)]">Seguro de salud</label>
          <select id={`${id}-seg`} value={seguro} onChange={(e) => { onInteract(); setSeguro(e.target.value as SeguroSaludPe); }} className={`${CAMPO} mt-1.5`}>
            <option value="ESSALUD">EsSalud (9 %)</option>
            <option value="EPS">EPS (6,75 %)</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-reg`} className="text-sm font-semibold text-[var(--g-ink)]">Régimen laboral</label>
          <select id={`${id}-reg`} value={regimen} onChange={(e) => { onInteract(); setRegimen(e.target.value as RegimenLaboralPe); }} className={`${CAMPO} mt-1.5`}>
            <option value="general">Régimen General (100 %)</option>
            <option value="pequena">Pequeña Empresa REMYPE (50 %)</option>
            <option value="micro">Microempresa REMYPE (0 %)</option>
          </select>
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcFiniquitoMx({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [sueldo, setSueldo] = useState("15000");
  const [causal, setCausal] = useState<CausalFiniquitoMx>("renuncia");
  const [anios, setAnios] = useState("3");
  const [diasAnio, setDiasAnio] = useState("180");
  const [diasPend, setDiasPend] = useState("10");
  const [diasVac, setDiasVac] = useState("7");

  const res = useMemo(() => {
    const s = num(sueldo);
    return s && s > 0
      ? calcularFiniquitoMx({
          sueldoMensual: s,
          causal,
          aniosAntiguedad: num(anios) ?? 0,
          diasTrabajadosAnio: num(diasAnio) ?? 0,
          diasPendientesPago: num(diasPend) ?? 0,
          diasVacacionesPendientes: num(diasVac) ?? 0,
        })
      : null;
  }, [sueldo, causal, anios, diasAnio, diasPend, diasVac]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de finiquito y liquidación (México)"
      subtitulo="Compara partes proporcionales (finiquito) e indemnizaciones por despido injustificado."
      onReset={() => {
        setSueldo("15000");
        setCausal("renuncia");
        setAnios("3");
        setDiasAnio("180");
        setDiasPend("10");
        setDiasVac("7");
      }}
      valoresUsados={[
        {
          etiqueta: "Salario mínimo general 2026",
          valor: MXN.format(SALARIO_MINIMO_2026_MX.generalDiario),
          vigenteDesde: "2026-01-01",
          fuenteUrl: "https://www.gob.mx/conasami",
          fuenteNombre: "CONASAMI",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Total bruto estimado</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {MXN.format(res.totalBruto)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Finiquito (partes proporcionales)" value={MXN.format(res.subtotalFiniquito)} href="#partes-proporcionales" />
              <Fila label="• Salarios pendientes" value={MXN.format(res.salariosPendientes)} />
              <Fila label="• Aguinaldo proporcional" value={MXN.format(res.aguinaldoProporcional)} />
              <Fila label="• Vacaciones + prima (25 %)" value={MXN.format(res.vacacionesPendientes + res.primaVacacional)} />
              <Fila label="Liquidación (indemnización + prima ant.)" value={MXN.format(res.subtotalLiquidacion)} href="#indemnizacion-prima-antiguedad" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un sueldo mensual válido.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-sueldo`} className="text-sm font-semibold text-[var(--g-ink)]">Sueldo mensual (Ejemplo)</label>
          <input id={`${id}-sueldo`} inputMode="decimal" value={sueldo} onChange={(e) => { onInteract(); setSueldo(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-causal`} className="text-sm font-semibold text-[var(--g-ink)]">Causal de baja</label>
          <select id={`${id}-causal`} value={causal} onChange={(e) => { onInteract(); setCausal(e.target.value as CausalFiniquitoMx); }} className={`${CAMPO} mt-1.5`}>
            <option value="renuncia">Renuncia voluntaria</option>
            <option value="despido">Despido injustificado</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-anios`} className="text-sm font-semibold text-[var(--g-ink)]">Años completos</label>
          <input id={`${id}-anios`} inputMode="numeric" value={anios} onChange={(e) => { onInteract(); setAnios(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-da`} className="text-sm font-semibold text-[var(--g-ink)]">Días trabajados del año</label>
          <input id={`${id}-da`} inputMode="numeric" value={diasAnio} onChange={(e) => { onInteract(); setDiasAnio(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dp`} className="text-sm font-semibold text-[var(--g-ink)]">Días pendientes de pago</label>
          <input id={`${id}-dp`} inputMode="numeric" value={diasPend} onChange={(e) => { onInteract(); setDiasPend(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dv`} className="text-sm font-semibold text-[var(--g-ink)]">Vacaciones pendientes (días)</label>
          <input id={`${id}-dv`} inputMode="decimal" value={diasVac} onChange={(e) => { onInteract(); setDiasVac(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcLiquidacionPe({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [basico, setBasico] = useState("3500");
  const [ultGratif, setUltGratif] = useState("3500");
  const [ctsMeses, setCtsMeses] = useState("3");
  const [gratifMeses, setGratifMeses] = useState("3");
  const [vacMeses, setVacMeses] = useState("8");
  const [motivo, setMotivo] = useState<MotivoCesePe>("renuncia");
  const [regimen, setRegimen] = useState<RegimenPrevisionalPe>("AFP");

  const res = useMemo(() => {
    const b = num(basico);
    return b && b > 0
      ? calcularLiquidacionPe({
          basico: b,
          ultimaGratificacion: num(ultGratif) ?? 0,
          ctsMeses: num(ctsMeses) ?? 0,
          ctsDias: 15,
          gratifMeses: num(gratifMeses) ?? 0,
          vacMeses: num(vacMeses) ?? 0,
          vacDias: 15,
          regimenPrevisional: regimen,
          seguro: "ESSALUD",
          motivoCese: motivo,
          aniosServicioDespido: motivo === "despido-arbitrario" ? 2 : 0,
        })
      : null;
  }, [basico, ultGratif, ctsMeses, gratifMeses, vacMeses, motivo, regimen]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de liquidación de beneficios sociales (Perú)"
      subtitulo="CTS trunca, gratificación trunca con bonificación 9 %, vacaciones truncas e indemnización."
      onReset={() => {
        setBasico("3500");
        setUltGratif("3500");
        setCtsMeses("3");
        setGratifMeses("3");
        setVacMeses("8");
        setMotivo("renuncia");
        setRegimen("AFP");
      }}
      valoresUsados={[
        {
          etiqueta: "1/6 última gratificación para CTS",
          valor: "16,67 %",
          vigenteDesde: "1997-03-01",
          fuenteUrl: "https://www.gob.pe/mtpe",
          fuenteNombre: "MTPE (D.S. 001-97-TR)",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Total neto estimado</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {PEN.format(res.totalNeto)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="CTS trunca" value={PEN.format(res.ctsTrunca)} href="#bloque-cts-trunca" />
              <Fila label="Gratificación trunca + bonif." value={PEN.format(res.gratifTrunca + res.bonifGratifTrunca)} href="#bloque-gratificacion-trunca" />
              <Fila label="Vacaciones truncas brutas" value={PEN.format(res.vacacionesTruncasBrutas)} href="#bloque-vacaciones-truncas" />
              <Fila label="Descuento previsional vacaciones" value={`-${PEN.format(res.descuentoPrevisional)}`} href="#bloque-vacaciones-truncas" />
              <Fila label="Indemnización despido arbitrario" value={PEN.format(res.indemnizacionDespido)} href="#indemnizacion-y-resumen-neto" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa una remuneración básica válida.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-bas`} className="text-sm font-semibold text-[var(--g-ink)]">Remuneración básica (Ejemplo)</label>
          <input id={`${id}-bas`} inputMode="decimal" value={basico} onChange={(e) => { onInteract(); setBasico(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-ug`} className="text-sm font-semibold text-[var(--g-ink)]">Última gratificación</label>
          <input id={`${id}-ug`} inputMode="decimal" value={ultGratif} onChange={(e) => { onInteract(); setUltGratif(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-cm`} className="text-sm font-semibold text-[var(--g-ink)]">Meses CTS truncos (0–5)</label>
          <input id={`${id}-cm`} inputMode="numeric" value={ctsMeses} onChange={(e) => { onInteract(); setCtsMeses(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-gm`} className="text-sm font-semibold text-[var(--g-ink)]">Meses gratif. truncos (0–5)</label>
          <input id={`${id}-gm`} inputMode="numeric" value={gratifMeses} onChange={(e) => { onInteract(); setGratifMeses(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-vm`} className="text-sm font-semibold text-[var(--g-ink)]">Meses vac. truncas (0–11)</label>
          <input id={`${id}-vm`} inputMode="numeric" value={vacMeses} onChange={(e) => { onInteract(); setVacMeses(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-mot`} className="text-sm font-semibold text-[var(--g-ink)]">Motivo del cese</label>
          <select id={`${id}-mot`} value={motivo} onChange={(e) => { onInteract(); setMotivo(e.target.value as MotivoCesePe); }} className={`${CAMPO} mt-1.5`}>
            <option value="renuncia">Renuncia voluntaria</option>
            <option value="despido-arbitrario">Despido arbitrario (ej. 2 años)</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-reg`} className="text-sm font-semibold text-[var(--g-ink)]">Régimen previsional</label>
          <select id={`${id}-reg`} value={regimen} onChange={(e) => { onInteract(); setRegimen(e.target.value as RegimenPrevisionalPe); }} className={`${CAMPO} mt-1.5`}>
            <option value="AFP">AFP (base 10 %)</option>
            <option value="ONP">ONP (13 %)</option>
          </select>
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcRentaQuintaPe({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [mensual, setMensual] = useState("6000");
  const [otros, setOtros] = useState("0");
  const [mes, setMes] = useState("1");
  const [previas, setPrevias] = useState("0");

  const res = useMemo(() => {
    const m = num(mensual);
    return m && m > 0
      ? calcularRentaQuintaPe({
          remuneracionMensual: m,
          sueldosAnuales: 14,
          otrosIngresos: num(otros) ?? 0,
          mesCalculo: num(mes) ?? 1,
          retencionesPrevias: num(previas) ?? 0,
        })
      : null;
  }, [mensual, otros, mes, previas]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de renta de 5.ª categoría (Perú)"
      subtitulo="Proyección anual (14 sueldos), deducción de 7 UIT, tramos SUNAT y retención del mes."
      onReset={() => {
        setMensual("6000");
        setOtros("0");
        setMes("1");
        setPrevias("0");
      }}
      valoresUsados={[
        {
          etiqueta: "UIT 2026",
          valor: PEN.format(PARAMETROS_PE.uit.valor),
          vigenteDesde: PARAMETROS_PE.uit.vigenteDesde,
          fuenteUrl: PARAMETROS_PE.uit.fuenteUrl,
          fuenteNombre: "SUNAT / MEF",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Retención mensual del mes</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {PEN.format(res.retencionMes)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Renta bruta anual proyectada" value={PEN.format(res.rentaBrutaAnual)} href="#proyeccion-renta-bruta-anual" />
              <Fila label="Deducción fija 7 UIT" value={PEN.format(res.deduccion7Uit)} href="#deduccion-siete-uit" />
              <Fila label="Renta neta imponible" value={PEN.format(res.rentaNetaAnual)} href="#calculo-tramos-progresivos" />
              <Fila label="Impuesto anual por tramos" value={PEN.format(res.impuestoAnual)} href="#calculo-tramos-progresivos" />
              <Fila label={`Divisor reglamentario (÷ ${res.divisor})`} value={PEN.format(res.retencionMes)} href="#retencion-mensual-divisor" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa una remuneración mensual válida.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-men`} className="text-sm font-semibold text-[var(--g-ink)]">Remuneración mensual (Ejemplo)</label>
          <input id={`${id}-men`} inputMode="decimal" value={mensual} onChange={(e) => { onInteract(); setMensual(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-otr`} className="text-sm font-semibold text-[var(--g-ink)]">Otros ingresos del año</label>
          <input id={`${id}-otr`} inputMode="decimal" value={otros} onChange={(e) => { onInteract(); setOtros(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-mes`} className="text-sm font-semibold text-[var(--g-ink)]">Mes del cálculo (1–12)</label>
          <input id={`${id}-mes`} inputMode="numeric" value={mes} onChange={(e) => { onInteract(); setMes(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-prev`} className="text-sm font-semibold text-[var(--g-ink)]">Retenciones previas</label>
          <input id={`${id}-prev`} inputMode="decimal" value={previas} onChange={(e) => { onInteract(); setPrevias(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcPrimaCo({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [salario, setSalario] = useState(String(PARAMETROS_CO.smmlv.valor));
  const [dias, setDias] = useState("180");

  const res = useMemo(() => {
    const s = num(salario);
    return s && s > 0 ? calcularPrimaCo({ salarioMensual: s, diasSemestre: num(dias) ?? 180 }) : null;
  }, [salario, dias]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de prima de servicios (Colombia)"
      subtitulo="Calcula el pago semestral con base salarial más auxilio de transporte si aplica."
      onReset={() => {
        setSalario(String(PARAMETROS_CO.smmlv.valor));
        setDias("180");
      }}
      valoresUsados={[
        {
          etiqueta: "SMMLV 2026",
          valor: COP.format(PARAMETROS_CO.smmlv.valor),
          vigenteDesde: PARAMETROS_CO.smmlv.vigenteDesde,
          fuenteUrl: PARAMETROS_CO.smmlv.fuenteUrl,
          fuenteNombre: "MinTrabajo",
        },
        {
          etiqueta: "Auxilio de transporte 2026",
          valor: COP.format(PARAMETROS_CO.auxilioTransporte.valor),
          vigenteDesde: PARAMETROS_CO.auxilioTransporte.vigenteDesde,
          fuenteUrl: PARAMETROS_CO.auxilioTransporte.fuenteUrl,
          fuenteNombre: "MinTrabajo",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Prima de servicios a pagar</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {COP.format(res.primaBruta)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Auxilio de transporte incluido" value={COP.format(res.auxilioIncluido)} href="#reglas-prima-2026" />
              <Fila label="Base salarial para prima" value={COP.format(res.baseSalarial)} href="#formula-prima-excel" />
              <Fila label="Días del semestre" value={`${res.diasSemestre} días`} href="#dias-semestre-dias360" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un salario mensual válido.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-sal`} className="text-sm font-semibold text-[var(--g-ink)]">Salario mensual (Ejemplo)</label>
          <input id={`${id}-sal`} inputMode="numeric" value={salario} onChange={(e) => { onInteract(); setSalario(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dias`} className="text-sm font-semibold text-[var(--g-ink)]">Días del semestre (1–180)</label>
          <input id={`${id}-dias`} inputMode="numeric" value={dias} onChange={(e) => { onInteract(); setDias(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcVacacionesCo({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [salario, setSalario] = useState("2500000");
  const [vars, setVars] = useState("0");
  const [diasTrab, setDiasTrab] = useState("360");
  const [disfrutar, setDisfrutar] = useState("10");
  const [compensar, setCompensar] = useState("5");

  const res = useMemo(() => {
    const s = num(salario);
    return s && s > 0
      ? calcularVacacionesCo({
          salarioMensual: s,
          promedioVariables: num(vars) ?? 0,
          diasTrabajados: num(diasTrab) ?? 360,
          diasADisfrutar: num(disfrutar) ?? 0,
          diasACompensar: num(compensar) ?? 0,
        })
      : null;
  }, [salario, vars, diasTrab, disfrutar, compensar]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de vacaciones (Colombia)"
      subtitulo="Días causados (15 hábiles por año), valor diario sin auxilio de transporte y compensación."
      onReset={() => {
        setSalario("2500000");
        setVars("0");
        setDiasTrab("360");
        setDisfrutar("10");
        setCompensar("5");
      }}
      valoresUsados={[
        {
          etiqueta: "Días hábiles por año (CST Art. 186)",
          valor: "15 días",
          vigenteDesde: "1950-08-05",
          fuenteUrl: "https://www.funcionpublica.gov.co/eva/gestornormativo/",
          fuenteNombre: "CST Colombia",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Días causados</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {res.diasCausados.toLocaleString("es-CO")} días
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Valor de 1 día de vacaciones" value={COP.format(res.valorDia)} href="#paso-3-valor-dia" />
              <Fila label={`Pago disfrutadas (${res.diasDisfrute} d)`} value={COP.format(res.pagoDisfrute)} href="#paso-4-compensacion" />
              <Fila label={`Pago compensadas (${res.diasCompensar} d, máx ${res.maxCompensable})`} value={COP.format(res.pagoCompensado)} href="#paso-4-compensacion" />
              <Fila label="Saldo pendiente" value={`${res.saldoPendienteDias.toLocaleString("es-CO")} días`} href="#paso-5-liquidacion" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un salario mensual válido.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-sal`} className="text-sm font-semibold text-[var(--g-ink)]">Salario mensual (Ejemplo)</label>
          <input id={`${id}-sal`} inputMode="numeric" value={salario} onChange={(e) => { onInteract(); setSalario(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-var`} className="text-sm font-semibold text-[var(--g-ink)]">Promedio variables</label>
          <input id={`${id}-var`} inputMode="numeric" value={vars} onChange={(e) => { onInteract(); setVars(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dt`} className="text-sm font-semibold text-[var(--g-ink)]">Días trabajados (base 360)</label>
          <input id={`${id}-dt`} inputMode="numeric" value={diasTrab} onChange={(e) => { onInteract(); setDiasTrab(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-dis`} className="text-sm font-semibold text-[var(--g-ink)]">Días a disfrutar / compensar</label>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <input id={`${id}-dis`} aria-label="Días a disfrutar" inputMode="decimal" value={disfrutar} onChange={(e) => { onInteract(); setDisfrutar(e.target.value); }} className={CAMPO} />
            <input aria-label="Días a compensar" inputMode="decimal" value={compensar} onChange={(e) => { onInteract(); setCompensar(e.target.value); }} className={CAMPO} />
          </div>
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcSueldoUy({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [nominal, setNominal] = useState("65000");
  const [fonasa, setFonasa] = useState<SituacionFonasaUy>("sin-carga");
  const [hijos, setHijos] = useState("0");

  const res = useMemo(() => {
    const n = num(nominal);
    return n && n > 0
      ? calcularSueldoUy({
          sueldoNominal: n,
          situacionFonasa: fonasa,
          hijosACargo: num(hijos) ?? 0,
        })
      : null;
  }, [nominal, fonasa, hijos]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de sueldo líquido (Uruguay)"
      subtitulo="Aportes a BPS (15 %), FONASA, FRL (0,10 %) e IRPF por franjas en BPC 2026."
      onReset={() => {
        setNominal("65000");
        setFonasa("sin-carga");
        setHijos("0");
      }}
      valoresUsados={[
        {
          etiqueta: "BPC 2026 (Decreto 11/026)",
          valor: UYU.format(PARAMETROS_UY.bpc2026.valor),
          vigenteDesde: PARAMETROS_UY.bpc2026.vigenteDesde,
          fuenteUrl: PARAMETROS_UY.bpc2026.fuenteUrl,
          fuenteNombre: "DGI / BPS",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Sueldo líquido estimado</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {UYU.format(res.sueldoLiquido)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Aporte jubilatorio BPS (15 %)" value={UYU.format(res.aporteJubilatorio)} href="#paso-3-bps-frl" />
              <Fila label={`FONASA (${(res.fonasaTasa * 100).toFixed(1).replace(".", ",")} %)`} value={UYU.format(res.fonasa)} href="#paso-4-fonasa" />
              <Fila label="FRL (0,10 %)" value={UYU.format(res.frl)} href="#paso-3-bps-frl" />
              <Fila label="IRPF estimado" value={UYU.format(res.irpf)} href="#paso-5-irpf-buscarx" />
              <Fila label="Total descuentos" value={UYU.format(res.totalDescuentos)} href="#paso-6-sueldo-liquido" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un sueldo nominal válido.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-nom`} className="text-sm font-semibold text-[var(--g-ink)]">Sueldo nominal (Ejemplo)</label>
          <input id={`${id}-nom`} inputMode="decimal" value={nominal} onChange={(e) => { onInteract(); setNominal(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-fon`} className="text-sm font-semibold text-[var(--g-ink)]">Situación FONASA</label>
          <select id={`${id}-fon`} value={fonasa} onChange={(e) => { onInteract(); setFonasa(e.target.value as SituacionFonasaUy); }} className={`${CAMPO} mt-1.5`}>
            <option value="sin-carga">Sin hijos ni cónyuge</option>
            <option value="con-hijos">Con hijos a cargo</option>
            <option value="con-conyuge">Con cónyuge a cargo</option>
            <option value="con-hijos-y-conyuge">Con hijos y cónyuge</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-hij`} className="text-sm font-semibold text-[var(--g-ink)]">Hijos para deducción IRPF</label>
          <input id={`${id}-hij`} inputMode="numeric" value={hijos} onChange={(e) => { onInteract(); setHijos(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcReajusteSueldoCl({ id, onInteract }: { id: string; onInteract: () => void }) {
  const serie = useMemo(() => getIpcSeries(), []);
  const ultimo = serie[serie.length - 1]?.m ?? "2026-11";
  const inicioDefault = serie.length >= 13 ? serie[serie.length - 13]!.m : serie[0]?.m ?? "2025-11";

  const [sueldo, setSueldo] = useState("1200000");
  const [mesInicio, setMesInicio] = useState(inicioDefault);
  const [mesFin, setMesFin] = useState(ultimo);
  const [tope, setTope] = useState("");

  const res = useMemo(() => {
    const s = num(sueldo);
    const t = tope.trim() ? Number(tope) : null;
    return s && s > 0
      ? calcularReajusteSueldoIpcCl({ sueldoActual: s, mesInicio, mesFin, topePct: Number.isFinite(t) ? t : null })
      : null;
  }, [sueldo, mesInicio, mesFin, tope]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de reajuste de sueldo por IPC"
      subtitulo="Calcula la variación acumulada oficial del INE entre dos meses y el nuevo sueldo."
      onReset={() => {
        setSueldo("1200000");
        setMesInicio(inicioDefault);
        setMesFin(ultimo);
        setTope("");
      }}
      valoresUsados={[
        {
          etiqueta: "Último IPC INE disponible",
          valor: `${ultimo} (${serie[serie.length - 1]?.v ?? ""})`,
          vigenteDesde: `${ultimo}-01`,
          fuenteUrl: "https://www.ine.gob.cl",
          fuenteNombre: "INE Chile",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Nuevo sueldo reajustado</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {CLP.format(res.nuevoSueldo)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Variación IPC acumulada" value={`${res.variacionAcumuladaPct.toFixed(2).replace(".", ",")} %`} href="#paso-1-ipc-acumulado" />
              <Fila label="Diferencia mensual" value={CLP.format(res.diferenciaMensual)} href="#paso-3-tope-piso" />
              <Fila label="Diferencia anual (12 meses)" value={CLP.format(res.diferenciaAnual)} href="#paso-5-costo-empresa" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa un sueldo válido y un rango de meses disponible.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-sueldo`} className="text-sm font-semibold text-[var(--g-ink)]">Sueldo actual (Ejemplo)</label>
          <input id={`${id}-sueldo`} inputMode="numeric" value={sueldo} onChange={(e) => { onInteract(); setSueldo(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-tope`} className="text-sm font-semibold text-[var(--g-ink)]">Tope opcional (%)</label>
          <input id={`${id}-tope`} inputMode="decimal" placeholder="Sin tope" value={tope} onChange={(e) => { onInteract(); setTope(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-mi`} className="text-sm font-semibold text-[var(--g-ink)]">Mes de inicio</label>
          <select id={`${id}-mi`} value={mesInicio} onChange={(e) => { onInteract(); setMesInicio(e.target.value); }} className={`${CAMPO} mt-1.5`}>
            {serie.map((p) => (
              <option key={p.m} value={p.m}>{p.m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-mf`} className="text-sm font-semibold text-[var(--g-ink)]">Mes de término</label>
          <select id={`${id}-mf`} value={mesFin} onChange={(e) => { onInteract(); setMesFin(e.target.value); }} className={`${CAMPO} mt-1.5`}>
            {serie.map((p) => (
              <option key={p.m} value={p.m}>{p.m}</option>
            ))}
          </select>
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcAlquilerAr({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [alquiler, setAlquiler] = useState("450000");
  const [frecuencia, setFrecuencia] = useState<1 | 3 | 4 | 6 | 12>(3);
  const [variaciones, setVariaciones] = useState("2.4, 2.7, 2.5");
  const [meses, setMeses] = useState("12");

  const res = useMemo(() => {
    const a = num(alquiler);
    const lista = variaciones
      .split(/[,;\s]+/)
      .map((s) => Number(s.replace(",", ".")))
      .filter((n) => Number.isFinite(n));
    return a && a > 0 && lista.length > 0
      ? calcularAlquilerIpcAr({
          alquilerActual: a,
          variacionesMensualesPct: lista,
          frecuenciaMeses: frecuencia,
          cantidadMesesProyeccion: num(meses) ?? 12,
        })
      : null;
  }, [alquiler, frecuencia, variaciones, meses]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de aumento de alquiler (Argentina)"
      subtitulo="Calcula el ajuste acumulado según las variaciones mensuales oficiales que pacte tu contrato."
      onReset={() => {
        setAlquiler("450000");
        setFrecuencia(3);
        setVariaciones("2.4, 2.7, 2.5");
        setMeses("12");
      }}
      valoresUsados={[
        {
          etiqueta: "Marco contractual (DNU 70/2023)",
          valor: "Índice y frecuencia pactados",
          vigenteDesde: "2023-12-29",
          fuenteUrl: "https://www.indec.gob.ar",
          fuenteNombre: "INDEC / BCRA",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Nuevo alquiler estimado</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {ARS.format(res.nuevoAlquiler)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="Variación acumulada" value={`${res.variacionAcumuladaPct.toFixed(2).replace(".", ",")} %`} href="#paso-3-variacion-acumulada" />
              <Fila label="Aumento en pesos" value={ARS.format(res.aumentoPesos)} href="#paso-4-nuevo-alquiler" />
              {res.proyeccion.slice(0, 3).map((p) => (
                <Fila key={p.periodo} label={p.periodo} value={ARS.format(p.monto)} href="#paso-5-proyeccion" />
              ))}
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa el alquiler y al menos una variación mensual (%).</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-alq`} className="text-sm font-semibold text-[var(--g-ink)]">Alquiler actual (Ejemplo)</label>
          <input id={`${id}-alq`} inputMode="numeric" value={alquiler} onChange={(e) => { onInteract(); setAlquiler(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-frec`} className="text-sm font-semibold text-[var(--g-ink)]">Frecuencia de ajuste</label>
          <select id={`${id}-frec`} value={frecuencia} onChange={(e) => { onInteract(); setFrecuencia(Number(e.target.value) as 1 | 3 | 4 | 6 | 12); }} className={`${CAMPO} mt-1.5`}>
            <option value={1}>Mensual</option>
            <option value={3}>Trimestral</option>
            <option value={4}>Cuatrimestral</option>
            <option value={6}>Semestral</option>
            <option value={12}>Anual</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-vars`} className="text-sm font-semibold text-[var(--g-ink)]">Variaciones mensuales del índice (%, separadas por coma)</label>
          <input id={`${id}-vars`} value={variaciones} onChange={(e) => { onInteract(); setVariaciones(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export function CalcF29IvaCl({ id, onInteract }: { id: string; onInteract: () => void }) {
  const [ventas, setVentas] = useState("10000000");
  const [compras, setCompras] = useState("6000000");
  const [remanente, setRemanente] = useState("0");
  const [ppm, setPpm] = useState("1.5");

  const res = useMemo(() => {
    const v = num(ventas) ?? 0;
    const c = num(compras) ?? 0;
    return v > 0 || c > 0
      ? calcularF29IvaCl({
          ventasNetas: v,
          comprasNetas: c,
          remanenteAnterior: num(remanente) ?? 0,
          tasaPpmPct: num(ppm) ?? 0,
        })
      : null;
  }, [ventas, compras, remanente, ppm]);

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de IVA del F29"
      subtitulo="Estima IVA débito, IVA crédito, remanente y PPM antes de declarar. No reemplaza la declaración oficial del SII."
      onReset={() => {
        setVentas("10000000");
        setCompras("6000000");
        setRemanente("0");
        setPpm("1.5");
      }}
      valoresUsados={[
        {
          etiqueta: "Tasa IVA Chile (D.L. 825)",
          valor: "19 %",
          vigenteDesde: PARAMETROS_CL.ivaTasa.vigenteDesde,
          fuenteUrl: PARAMETROS_CL.ivaTasa.fuenteUrl,
          fuenteNombre: "SII",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">Total estimado a pagar (IVA + PPM)</p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {CLP.format(res.totalEstimarPagar)}
            </p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <Fila label="IVA débito (19 % ventas)" value={CLP.format(res.ivaDebito)} href="#paso-3-debito-credito" />
              <Fila label="IVA crédito + remanente ant." value={CLP.format(res.ivaCredito)} href="#paso-3-debito-credito" />
              <Fila label={res.ivaAPagar > 0 ? "IVA determinado a pagar" : "Remanente para mes siguiente"} value={CLP.format(res.ivaAPagar > 0 ? res.ivaAPagar : res.remanenteSiguiente)} href="#paso-4-remanente" />
              <Fila label="PPM estimado" value={CLP.format(res.ppm)} href="#paso-5-ppm" />
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Ingresa ventas o compras netas del mes.</p>
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-v`} className="text-sm font-semibold text-[var(--g-ink)]">Ventas netas del mes (Ejemplo)</label>
          <input id={`${id}-v`} inputMode="numeric" value={ventas} onChange={(e) => { onInteract(); setVentas(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-c`} className="text-sm font-semibold text-[var(--g-ink)]">Compras netas con crédito</label>
          <input id={`${id}-c`} inputMode="numeric" value={compras} onChange={(e) => { onInteract(); setCompras(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-rem`} className="text-sm font-semibold text-[var(--g-ink)]">Remanente mes anterior</label>
          <input id={`${id}-rem`} inputMode="numeric" value={remanente} onChange={(e) => { onInteract(); setRemanente(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-ppm`} className="text-sm font-semibold text-[var(--g-ink)]">Tasa PPM empresa (%)</label>
          <input id={`${id}-ppm`} inputMode="decimal" value={ppm} onChange={(e) => { onInteract(); setPpm(e.target.value); }} className={`${CAMPO} mt-1.5`} />
        </div>
      </div>
    </MarcoCalculadora>
  );
}
