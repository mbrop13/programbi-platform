"use client";

import Link from "@/components/datos/EnlaceNavegacionDatos";
import { useState, type CSSProperties } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { TipoIesKey } from "@/lib/datos/carreras";
import { pesos } from "@/lib/datos/formato";
import s from "@/components/datos/vivo/Ficha.module.css";

interface MiniCalculadoraRetornoProps {
  slug: string;
  tipo: TipoIesKey;
  arancelMediano: number | null;
  durRealSemestres: number | null;
  ing1: number | null;
  ing4: number | null;
  factorIpc?: number;
}

export function MiniCalculadoraRetorno({
  slug,
  tipo,
  arancelMediano,
  durRealSemestres,
  ing1,
  ing4,
  factorIpc = 1,
}: MiniCalculadoraRetornoProps) {
  const [conGratuidad, setConGratuidad] = useState(false);

  if (!arancelMediano || !durRealSemestres) return null;

  const anosReales = durRealSemestres / 2;
  const costoTotal = conGratuidad ? 0 : Math.round(arancelMediano * anosReales);
  const ing1Ajustado = ing1 !== null ? Math.round(ing1 * factorIpc) : null;
  const ing4Ajustado = ing4 !== null ? Math.round(ing4 * factorIpc) : null;

  const mesesIng1 =
    !conGratuidad && ing1Ajustado && ing1Ajustado > 0
      ? Math.round((costoTotal / ing1Ajustado) * 10) / 10
      : 0;
  const mesesIng4 =
    !conGratuidad && ing4Ajustado && ing4Ajustado > 0
      ? Math.round((costoTotal / ing4Ajustado) * 10) / 10
      : 0;

  const sueldos = [
    { titulo: "En sueldos del 1.er año", hay: ing1Ajustado, meses: mesesIng1 },
    { titulo: "En sueldos del 4.º año", hay: ing4Ajustado, meses: mesesIng4 },
  ];

  return (
    <Card className={s.panel}>
      <CardContent className={s.calc}>
        <div className={s.calcCabeza}>
          <div>
            <h3 className={s.tituloPanel}>¿A cuántos meses de sueldo equivale el arancel total?</h3>
            <p className={s.cifraNota}>Estimador rápido de inversión vs. sueldo</p>
          </div>
          <label className={s.interruptor}>
            <Switch
              checked={conGratuidad}
              onCheckedChange={setConGratuidad}
              aria-label="Estudio con gratuidad o beca"
            />
            Estudio con gratuidad o beca
          </label>
        </div>

        <p className={s.calcTotal}>
          Arancel total ({anosReales.toFixed(1).replace(".", ",")} años reales)
          <strong>{pesos(costoTotal)}</strong>
        </p>

        <div className={s.meses}>
          {sueldos.map((m) => (
            <div key={m.titulo} className={s.mes}>
              <h4>{m.titulo}</h4>
              <p>
                {conGratuidad
                  ? "0 meses"
                  : m.hay
                    ? `${m.meses.toFixed(1).replace(".", ",")} meses`
                    : "Sin dato"}
              </p>
              <div className={s.fichas} aria-hidden="true">
                {Array.from({ length: Math.min(144, Math.ceil(m.meses)) }, (_, i) => (
                  <i key={i} style={{ "--lleno": Math.min(1, m.meses - i) } as CSSProperties} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={s.calcPie}>
          <p>
            Cada cuadro es un mes de sueldo. Estimación referencial con arancel mediano 2026; no
            incluye impuestos ni costo de vida.
          </p>
          <Link
            href={`/datos/carreras/retorno?c=${encodeURIComponent(slug)}&t=${tipo}`}
            className={s.enlacePildora}
          >
            Personalizar en la calculadora completa
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
