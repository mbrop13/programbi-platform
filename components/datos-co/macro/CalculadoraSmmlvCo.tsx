"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { pesosCo } from "@/lib/datos-co/formato";

export interface CalculadoraSmmlvCoProps {
  smmlv: number;
  auxilioTransporte: number;
  topeAuxilioSmmlv: number;
  fspDesdeSmmlv: number;
}

const PRESETS = [
  { label: "$2.000.000", valor: 2_000_000 },
  { label: "$3.501.810 (2 SMMLV)", valor: 3_501_810 },
  { label: "$7.003.620 (4 SMMLV)", valor: 7_003_620 },
  { label: "$10.000.000", valor: 10_000_000 },
] as const;

export function CalculadoraSmmlvCo({
  smmlv,
  auxilioTransporte,
  topeAuxilioSmmlv,
  fspDesdeSmmlv,
}: CalculadoraSmmlvCoProps) {
  const [montoTexto, setMontoTexto] = useState("7003620");
  const monto = Math.max(0, Number(montoTexto.replace(/[^\d]/g, "")) || 0);
  const cantidadSmmlv = smmlv > 0 ? monto / smmlv : 0;
  const recibeAuxilio = monto > 0 && cantidadSmmlv <= topeAuxilioSmmlv;
  const aplicaFsp = cantidadSmmlv >= fspDesdeSmmlv;

  return (
    <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
          <Calculator className="size-4" aria-hidden="true" />
          <span>Conversor SMMLV 2026</span>
        </div>
        <CardTitle className="text-lg font-semibold text-foreground">
          ¿Cuántos SMMLV son $X?
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Ingresa un monto en pesos colombianos para convertirlo a salarios mínimos vigentes (1 SMMLV ={" "}
          {pesosCo(smmlv)}).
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
            placeholder="Ej: 7003620"
            className="h-11 font-mono text-base tabular-nums"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PRESETS.map((preset) => (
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
                  ? `Sí aplica (+${pesosCo(auxilioTransporte)}, total ${pesosCo(monto + auxilioTransporte)}).`
                  : `No aplica (supera ${topeAuxilioSmmlv} SMMLV = ${pesosCo(topeAuxilioSmmlv * smmlv)}).`}
            </li>
            <li>
              <strong className="font-medium text-foreground">Fondo de Solidaridad Pensional:</strong>{" "}
              {aplicaFsp
                ? `Sí aplica (salario ≥ ${fspDesdeSmmlv} SMMLV = ${pesosCo(fspDesdeSmmlv * smmlv)}).`
                : `No aplica (menor a ${fspDesdeSmmlv} SMMLV).`}
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
