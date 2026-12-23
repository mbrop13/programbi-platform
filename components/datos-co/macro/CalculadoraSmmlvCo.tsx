"use client";

import { useEffect, useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { pesosCo } from "@/lib/datos-co/formato";

export interface DatosSmmlvAnio {
  smmlv: number;
  auxilioTransporte: number;
  topeAuxilioSmmlv: number;
  fspDesdeSmmlv: number;
}

export interface CalculadoraSmmlvCoProps {
  smmlv: number;
  auxilioTransporte: number;
  topeAuxilioSmmlv: number;
  fspDesdeSmmlv: number;
  datos2027?: DatosSmmlvAnio;
}

const PRESETS_2026 = [
  { label: "$1.750.905 (1 SMMLV)", valor: 1_750_905 },
  { label: "$2.000.000", valor: 2_000_000 },
  { label: "$3.501.810 (2 SMMLV)", valor: 3_501_810 },
  { label: "$7.003.620 (4 SMMLV)", valor: 7_003_620 },
] as const;

const PRESETS_2027 = [
  { label: "$1.927.746 (1 SMMLV)", valor: 1_927_746 },
  { label: "$2.222.000", valor: 2_222_000 },
  { label: "$3.855.492 (2 SMMLV)", valor: 3_855_492 },
  { label: "$7.710.984 (4 SMMLV)", valor: 7_710_984 },
] as const;

export function CalculadoraSmmlvCo({
  smmlv,
  auxilioTransporte,
  topeAuxilioSmmlv,
  fspDesdeSmmlv,
  datos2027,
}: CalculadoraSmmlvCoProps) {
  const [anioActivo, setAnioActivo] = useState<2026 | 2027>(2026);
  const [montoTexto, setMontoTexto] = useState("1750905");

  useEffect(() => {
    if (!datos2027) return;
    if (new Date() >= new Date("2027-01-01T05:00:00Z")) {
      setAnioActivo(2027);
      setMontoTexto(String(datos2027.smmlv));
    }
  }, [datos2027]);

  const activo: DatosSmmlvAnio =
    anioActivo === 2027 && datos2027
      ? datos2027
      : { smmlv, auxilioTransporte, topeAuxilioSmmlv, fspDesdeSmmlv };

  const presets = anioActivo === 2027 && datos2027 ? PRESETS_2027 : PRESETS_2026;

  const monto = Math.max(0, Number(montoTexto.replace(/[^\d]/g, "")) || 0);
  const cantidadSmmlv = activo.smmlv > 0 ? monto / activo.smmlv : 0;
  const recibeAuxilio = monto > 0 && cantidadSmmlv <= activo.topeAuxilioSmmlv;
  const aplicaFsp = cantidadSmmlv >= activo.fspDesdeSmmlv;

  const cambiarAnio = (nuevoAnio: 2026 | 2027) => {
    if (nuevoAnio === anioActivo) return;
    setAnioActivo(nuevoAnio);
    if (nuevoAnio === 2027 && datos2027 && montoTexto === String(smmlv)) {
      setMontoTexto(String(datos2027.smmlv));
    } else if (nuevoAnio === 2026 && datos2027 && montoTexto === String(datos2027.smmlv)) {
      setMontoTexto(String(smmlv));
    }
  };

  return (
    <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
            <Calculator className="size-4" aria-hidden="true" />
            <span>Conversor SMMLV {anioActivo}</span>
          </div>
          {datos2027 ? (
            <div
              role="group"
              aria-label="Año del salario mínimo"
              className="inline-flex rounded-lg border border-border bg-muted/60 p-0.5"
            >
              <button
                type="button"
                aria-pressed={anioActivo === 2026}
                onClick={() => cambiarAnio(2026)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  anioActivo === 2026
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                2026
              </button>
              <button
                type="button"
                aria-pressed={anioActivo === 2027}
                onClick={() => cambiarAnio(2027)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  anioActivo === 2027
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                2027
              </button>
            </div>
          ) : null}
        </div>
        <CardTitle className="text-lg font-semibold text-foreground">
          ¿Cuántos SMMLV son $X?
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Ingresa un monto en pesos colombianos para convertirlo a salarios mínimos de {anioActivo}{" "}
          (1 SMMLV = {pesosCo(activo.smmlv)}).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-5">
        <div className="space-y-2">
          <label htmlFor="smmlv-monto-input" className="block text-sm font-medium text-foreground">
            Valor en pesos (COP)
          </label>
          <Input
            id="smmlv-monto-input"
            type="text"
            inputMode="numeric"
            value={montoTexto}
            onChange={(e) => setMontoTexto(e.target.value.replace(/[^\d]/g, ""))}
            placeholder={`Ej: ${activo.smmlv}`}
            className="h-11 font-mono text-base tabular-nums"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {presets.map((preset) => (
              <button
                key={preset.valor}
                type="button"
                onClick={() => setMontoTexto(String(preset.valor))}
                className="rounded-md border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 space-y-2">
          <p className="text-xs font-medium text-emerald-800">
            {pesosCo(monto)} equivalen a
          </p>
          <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {cantidadSmmlv.toLocaleString("es-CO", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{" "}
            SMMLV
          </p>
          <ul className="space-y-1 pt-1 text-xs text-muted-foreground">
            <li>
              <strong className="font-medium text-foreground">Auxilio de transporte:</strong>{" "}
              {monto === 0
                ? "Ingresa un monto mayor a $0."
                : recibeAuxilio
                  ? `Sí aplica (+${pesosCo(activo.auxilioTransporte)}, total ${pesosCo(monto + activo.auxilioTransporte)}).`
                  : `No aplica (supera ${activo.topeAuxilioSmmlv} SMMLV = ${pesosCo(activo.topeAuxilioSmmlv * activo.smmlv)}).`}
            </li>
            <li>
              <strong className="font-medium text-foreground">Fondo de Solidaridad Pensional:</strong>{" "}
              {aplicaFsp
                ? `Sí aplica (salario ≥ ${activo.fspDesdeSmmlv} SMMLV = ${pesosCo(activo.fspDesdeSmmlv * activo.smmlv)}).`
                : `No aplica (menor a ${activo.fspDesdeSmmlv} SMMLV).`}
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
