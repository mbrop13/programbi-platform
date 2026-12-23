import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Briefcase,
  Bus,
  FileSpreadsheet,
  GraduationCap,
  Info,
  MessageCircle,
  Wallet,
} from "lucide-react";
import { EnResumen } from "@/components/datos/EnResumen";
import { FaqDatos } from "@/components/datos/FaqDatos";
import { KpiCard } from "@/components/datos/KpiCard";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { CalculadoraSmmlvCo } from "@/components/datos-co/macro/CalculadoraSmmlvCo";
import PlantillaDescarga from "@/components/marketing/PlantillaDescarga";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { PLANTILLAS_COLOMBIA_2026 } from "@/lib/leads-magnet";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pesosCo, tasaCo } from "@/lib/datos-co/formato";
import { getSalarioMinimoCo } from "@/lib/datos-co/macro";
import {
  breadcrumbJsonLdCo,
  faqJsonLdCo,
  metadataDatosCo,
  MIGAS_BASE_CO,
} from "@/lib/datos-co/seo";
import { GUIAS_PASO_A_PASO_CO } from "@/lib/guias/paso-a-paso-co";
import { jsonLdString } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { pais: string };

export function generateStaticParams(): Params[] {
  return [{ pais: "co" }];
}

const PATH = "/co/datos/salario-minimo";

const FUENTE_ACUERDO_2027_URL =
  "https://actualicese.com/gobierno-empresarios-y-sindicatos-acuerdan-alza-del-101-en-el-salario-minimo-para-2027/";

const SMMLV_2027 = {
  anio: 2027,
  smmlv_cop: 1_927_746,
  auxilio_transporte_cop: 294_254,
  total_smmlv_mas_auxilio_cop: 2_222_000,
  tope_auxilio_transporte_smmlv: 2,
  tope_auxilio_transporte_cop: 3_855_492,
  salud_empleado_pct: 4,
  pension_empleado_pct: 4,
  fsp_desde_smmlv: 4,
  intereses_cesantias_pct_anual: 12,
  salud_1_smmlv: 77_110,
  pension_1_smmlv: 77_110,
  descuento_8_pct: 154_220,
  neto_aprox: 2_067_780,
  intereses_cesantias_1_smmlv: 266_640,
  vacaciones_15_dias: 963_873,
} as const;

const MIGAS = [
  ...MIGAS_BASE_CO,
  { label: "Salario mínimo 2027", path: PATH },
] as const;

const FAQS = [
  {
    pregunta: "¿Cuál es el salario mínimo 2027 en Colombia?",
    respuesta:
      "El salario mínimo de 2027 en Colombia será de $1.927.746 al mes, un 10,1 % más que en 2026. El auxilio de transporte sube a $294.254. Gobierno, empresarios y sindicatos lo acordaron el 15 de diciembre de 2026, y falta que se publique el decreto que lo oficializa. Rige desde el 1 de enero de 2027.",
  },
  {
    pregunta: "¿Cuánto es el auxilio de transporte en 2027 y quién lo recibe?",
    respuesta:
      "Según el acuerdo del 15 de diciembre de 2026 (pendiente de decreto oficial), el auxilio de transporte de 2027 será de $294.254 al mes. Lo reciben quienes ganan hasta 2 salarios mínimos ($3.855.492). Sumado al salario mínimo, el total mensual es de $2.222.000.",
  },
  {
    pregunta: "¿Qué descuentos de ley se aplican al salario mínimo de 2027?",
    respuesta:
      "Al trabajador se le descuenta el 4 % para salud ($77.110) y el 4 % para pensión ($77.110), para un total de $154.220. El neto aproximado con auxilio de transporte es de $2.067.780. Quienes ganan 4 salarios mínimos o más ($7.710.984) aportan además al Fondo de Solidaridad Pensional (FSP).",
  },
  {
    pregunta: "¿Cuándo se siguen usando los valores de 2026?",
    respuesta:
      "Los valores de 2026 (SMMLV de $1.750.905 y auxilio de transporte de $249.095) se siguen usando para liquidar lo causado en 2026, como las cesantías y los intereses de cesantías que se pagan en enero y febrero de 2027.",
  },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { pais } = await params;
  if (pais !== "co") return {};
  return metadataDatosCo({
    title: "Salario mínimo 2027 Colombia: $1.927.746 y auxilio $294.254",
    description:
      "Salario mínimo 2027 en Colombia: $1.927.746, auxilio de transporte de $294.254 y total de $2.222.000. Descuentos, topes y comparación con 2026.",
    path: PATH,
    keywords: [
      "salario minimo 2027 colombia",
      "smmlv 2027",
      "auxilio de transporte 2027 colombia",
      "prestaciones sociales colombia 2027",
      "salario minimo 2026 colombia",
    ],
  });
}

export default async function SalarioMinimoColombiaPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { pais } = await params;
  if (pais !== "co") notFound();

  const sm = getSalarioMinimoCo();
  const descuentoSalud2026 = Math.round((sm.smmlv_cop * sm.salud_empleado_pct) / 100);
  const descuentoPension2026 = Math.round((sm.smmlv_cop * sm.pension_empleado_pct) / 100);
  const descuentoTotal2026 = descuentoSalud2026 + descuentoPension2026;
  const netoSmmlvConAux2026 = sm.total_smmlv_mas_auxilio_cop - descuentoTotal2026;
  const topeFspCop2026 = sm.smmlv_cop * sm.fsp_desde_smmlv;

  const topeFspCop2027 = SMMLV_2027.smmlv_cop * SMMLV_2027.fsp_desde_smmlv;

  const multiplosSmmlv = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 50, 100] as const;

  const tablaSmmlv2027 = multiplosSmmlv.map((n) => {
    const valorCop = n * SMMLV_2027.smmlv_cop;
    const tieneAux = n <= SMMLV_2027.tope_auxilio_transporte_smmlv;
    const tieneFsp = n >= SMMLV_2027.fsp_desde_smmlv;
    const detalle = tieneAux
      ? `Con auxilio: ${pesosCo(valorCop + SMMLV_2027.auxilio_transporte_cop)}`
      : tieneFsp
        ? `Aplica FSP (≥ ${SMMLV_2027.fsp_desde_smmlv} SMMLV)`
        : "Sin auxilio de transporte";
    return {
      n,
      etiqueta: n === 1 ? "1 salario mínimo (1 SMMLV)" : `${n} salarios mínimos (${n} SMMLV)`,
      valor: pesosCo(valorCop),
      detalle,
    };
  });

  const tablaSmmlv2026 = multiplosSmmlv.map((n) => {
    const valorCop = n * sm.smmlv_cop;
    const tieneAux = n <= sm.tope_auxilio_transporte_smmlv;
    const tieneFsp = n >= sm.fsp_desde_smmlv;
    const detalle = tieneAux
      ? `Con auxilio: ${pesosCo(valorCop + sm.auxilio_transporte_cop)}`
      : tieneFsp
        ? `Aplica FSP (≥ ${sm.fsp_desde_smmlv} SMMLV)`
        : "Sin auxilio de transporte";
    return {
      n,
      etiqueta: n === 1 ? "1 salario mínimo (1 SMMLV)" : `${n} salarios mínimos (${n} SMMLV)`,
      valor: pesosCo(valorCop),
      detalle,
    };
  });

  const tablaComparativa = [
    {
      concepto: "Salario mínimo mensual",
      v2026: pesosCo(sm.smmlv_cop),
      v2027: pesosCo(SMMLV_2027.smmlv_cop),
    },
    {
      concepto: "Auxilio de transporte",
      v2026: pesosCo(sm.auxilio_transporte_cop),
      v2027: pesosCo(SMMLV_2027.auxilio_transporte_cop),
    },
    {
      concepto: "Total con auxilio",
      v2026: pesosCo(sm.total_smmlv_mas_auxilio_cop),
      v2027: pesosCo(SMMLV_2027.total_smmlv_mas_auxilio_cop),
    },
    {
      concepto: "Descuento de salud y pensión (8 %)",
      v2026: pesosCo(descuentoTotal2026),
      v2027: pesosCo(SMMLV_2027.descuento_8_pct),
    },
    {
      concepto: "Neto aproximado",
      v2026: pesosCo(netoSmmlvConAux2026),
      v2027: pesosCo(SMMLV_2027.neto_aprox),
    },
    {
      concepto: "Tope para recibir auxilio (2 salarios)",
      v2026: pesosCo(sm.tope_auxilio_transporte_cop),
      v2027: pesosCo(SMMLV_2027.tope_auxilio_transporte_cop),
    },
  ] as const;

  const filasAportes2027 = [
    {
      concepto: "Salud del trabajador (4 %)",
      regla: "4 % sobre el salario base",
      valor1Smmlv: pesosCo(SMMLV_2027.salud_1_smmlv),
      nota: "Se descuenta en nómina mensual.",
    },
    {
      concepto: "Pensión del trabajador (4 %)",
      regla: "4 % sobre el salario base",
      valor1Smmlv: pesosCo(SMMLV_2027.pension_1_smmlv),
      nota: "Se descuenta en nómina mensual.",
    },
    {
      concepto: "Fondo de Solidaridad Pensional (FSP)",
      regla: `Desde ${SMMLV_2027.fsp_desde_smmlv} SMMLV (${pesosCo(topeFspCop2027)})`,
      valor1Smmlv: "$0 (no aplica a 1 SMMLV)",
      nota: "Aporte adicional progresivo a partir de 4 SMMLV.",
    },
    {
      concepto: "Auxilio de transporte",
      regla: `Hasta ${SMMLV_2027.tope_auxilio_transporte_smmlv} SMMLV (${pesosCo(SMMLV_2027.tope_auxilio_transporte_cop)})`,
      valor1Smmlv: pesosCo(SMMLV_2027.auxilio_transporte_cop),
      nota: "Acuerdo del 15 de diciembre de 2026 (pendiente de decreto). Entra en prima y cesantías.",
    },
    {
      concepto: "Prima de servicios, año completo",
      regla: "1 mes de salario por año trabajado (2 pagos: jun y dic)",
      valor1Smmlv: pesosCo(SMMLV_2027.total_smmlv_mas_auxilio_cop),
      nota: "Incluye auxilio de transporte si el trabajador tiene derecho a él.",
    },
    {
      concepto: "Cesantías, año completo",
      regla: "1 mes de salario por año trabajado",
      valor1Smmlv: pesosCo(SMMLV_2027.total_smmlv_mas_auxilio_cop),
      nota: "Se consignan en el fondo de cesantías antes del 14 de febrero del año siguiente.",
    },
    {
      concepto: "Intereses de cesantías (12 %)",
      regla: "12 % anual sobre el saldo de cesantías",
      valor1Smmlv: pesosCo(SMMLV_2027.intereses_cesantias_1_smmlv),
      nota: "Se pagan directamente al trabajador a más tardar el 31 de enero del año siguiente.",
    },
    {
      concepto: "Vacaciones, 15 días",
      regla: "15 días hábiles por año trabajado",
      valor1Smmlv: pesosCo(SMMLV_2027.vacaciones_15_dias),
      nota: "Se liquidan sobre el salario básico, sin incluir auxilio de transporte.",
    },
  ] as const;

  const filasAportes2026 = [
    {
      concepto: "Salud (aporte del trabajador)",
      regla: `${sm.salud_empleado_pct} % sobre el salario base`,
      valor1Smmlv: pesosCo(descuentoSalud2026),
      nota: "Se descuenta en nómina mensual.",
    },
    {
      concepto: "Pensión (aporte del trabajador)",
      regla: `${sm.pension_empleado_pct} % sobre el salario base`,
      valor1Smmlv: pesosCo(descuentoPension2026),
      nota: "Se descuenta en nómina mensual.",
    },
    {
      concepto: "Fondo de Solidaridad Pensional (FSP)",
      regla: `Desde ${sm.fsp_desde_smmlv} SMMLV (${pesosCo(topeFspCop2026)})`,
      valor1Smmlv: "$0 (no aplica a 1 SMMLV)",
      nota: "Aporte adicional progresivo a partir de 4 SMMLV.",
    },
    {
      concepto: "Auxilio de transporte",
      regla: `Hasta ${sm.tope_auxilio_transporte_smmlv} SMMLV (${pesosCo(sm.tope_auxilio_transporte_cop)})`,
      valor1Smmlv: pesosCo(sm.auxilio_transporte_cop),
      nota: "Decreto 1470 de 2025. No constituye salario para aportes, pero sí entra en prima y cesantías.",
    },
    {
      concepto: "Prima de servicios",
      regla: "1 mes de salario por año trabajado (2 pagos: jun y dic)",
      valor1Smmlv: `${pesosCo(sm.total_smmlv_mas_auxilio_cop)} / año`,
      nota: "Incluye auxilio de transporte si el trabajador tiene derecho a él.",
    },
    {
      concepto: "Cesantías",
      regla: "1 mes de salario por año trabajado",
      valor1Smmlv: `${pesosCo(sm.total_smmlv_mas_auxilio_cop)} / año`,
      nota: "Se consignan en el fondo de cesantías antes del 14 de febrero de 2027.",
    },
    {
      concepto: "Intereses a las cesantías",
      regla: `${sm.intereses_cesantias_pct_anual} % anual sobre el saldo de cesantías`,
      valor1Smmlv: pesosCo((sm.total_smmlv_mas_auxilio_cop * sm.intereses_cesantias_pct_anual) / 100),
      nota: "Se pagan directamente al trabajador a más tardar el 31 de enero de 2027.",
    },
    {
      concepto: "Vacaciones remuneradas",
      regla: "15 días hábiles por año trabajado",
      valor1Smmlv: `${pesosCo(sm.smmlv_cop / 2)} (15 días)`,
      nota: "Se liquidan sobre el salario básico, sin incluir auxilio de transporte.",
    },
  ] as const;

  const resumenFrases = [
    `El salario mínimo acordado para 2027 es de ${pesosCo(SMMLV_2027.smmlv_cop)} y el auxilio de transporte es de ${pesosCo(SMMLV_2027.auxilio_transporte_cop)}, para un total de ${pesosCo(SMMLV_2027.total_smmlv_mas_auxilio_cop)}. Falta el decreto que oficializa el acuerdo del 15 de diciembre de 2026.`,
    `Sobre 1 salario mínimo de 2027, salud (${tasaCo(SMMLV_2027.salud_empleado_pct, 1).replace(",0", "")}) y pensión (${tasaCo(SMMLV_2027.pension_empleado_pct, 1).replace(",0", "")}) suman ${pesosCo(SMMLV_2027.descuento_8_pct)}, con un neto aproximado de ${pesosCo(SMMLV_2027.neto_aprox)} con auxilio.`,
    `Para liquidar lo trabajado en 2026 (como cesantías e intereses que se pagan en enero y febrero de 2027) siguen aplicando los valores de 2026: ${pesosCo(sm.smmlv_cop)} y auxilio de ${pesosCo(sm.auxilio_transporte_cop)}.`,
  ];

  const jsonLd = [breadcrumbJsonLdCo(MIGAS), faqJsonLdCo(FAQS)];

  return (
    <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-6 sm:px-6 lg:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <div className="space-y-4">
        <MigasDatos migas={MIGAS} />

        <header className="space-y-2.5">
          <p className="text-sm font-semibold text-emerald-700">
            Colombia · Acuerdo salarial 2027 (pendiente de decreto)
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Salario mínimo en Colombia 2027: valor, auxilio y descuentos
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            El salario mínimo de 2027 en Colombia será de{" "}
            <strong className="font-semibold text-foreground">
              {pesosCo(SMMLV_2027.smmlv_cop)}
            </strong>{" "}
            al mes, un 10,1 % más que en 2026. El auxilio de transporte sube a{" "}
            <strong className="font-semibold text-foreground">
              {pesosCo(SMMLV_2027.auxilio_transporte_cop)}
            </strong>
            . Gobierno, empresarios y sindicatos lo acordaron el 15 de diciembre de 2026, y falta
            que se publique el decreto que lo oficializa. Rige desde el 1 de enero de 2027.
          </p>
        </header>
      </div>

      <section aria-label="Valores acordados para 2027" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          valor={pesosCo(SMMLV_2027.smmlv_cop)}
          etiqueta="Salario mínimo 2027"
          delta="+10,1 % vs. 2026"
          subtitulo="Acuerdo del 15 de diciembre de 2026. Pendiente de decreto oficial."
          fuente="Actualícese"
          icono={<Briefcase className="size-4" aria-hidden="true" />}
          variante="primary"
        />
        <KpiCard
          valor={pesosCo(SMMLV_2027.auxilio_transporte_cop)}
          etiqueta="Auxilio de transporte 2027"
          delta={`Tope ${pesosCo(SMMLV_2027.tope_auxilio_transporte_cop)}`}
          subtitulo={`Aplica para salarios de hasta ${SMMLV_2027.tope_auxilio_transporte_smmlv} SMMLV.`}
          fuente="Acuerdo 2027"
          icono={<Bus className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          valor={pesosCo(SMMLV_2027.total_smmlv_mas_auxilio_cop)}
          etiqueta="Total con auxilio 2027"
          delta={`Neto aprox. ${pesosCo(SMMLV_2027.neto_aprox)}`}
          subtitulo={`Tras descontar ${pesosCo(SMMLV_2027.descuento_8_pct)} de salud (4 %) y pensión (4 %).`}
          fuente="Cálculo nómina 2027"
          icono={<Wallet className="size-4" aria-hidden="true" />}
        />
      </section>

      <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle id="comparativa-2026-2027" className="text-lg font-semibold text-foreground">
            Comparación entre 2026 y 2027
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/70 text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Concepto</th>
                <th className="px-4 py-3 font-medium">2026</th>
                <th className="px-5 py-3 font-medium">2027</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {tablaComparativa.map((fila) => (
                <tr key={fila.concepto} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium text-foreground">{fila.concepto}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{fila.v2026}</td>
                  <td className="px-5 py-3 font-semibold tabular-nums text-foreground">
                    {fila.v2027}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <section
        aria-labelledby="tabla-smmlv-titulo"
        className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]"
      >
        <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle id="tabla-smmlv-titulo" className="text-lg font-semibold text-foreground">
              Tabla de 1 a 100 SMMLV en pesos colombianos (2027)
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/70 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Salarios mínimos</th>
                  <th className="px-4 py-2.5 font-medium">Valor mensual (COP)</th>
                  <th className="px-4 py-2.5 font-medium">Referencia legal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {tablaSmmlv2027.map((fila) => (
                  <tr key={fila.n} className="hover:bg-muted/30">
                    <td className="px-4 py-2.5 font-medium text-foreground">{fila.etiqueta}</td>
                    <td className="px-4 py-2.5 font-semibold tabular-nums text-foreground">
                      {fila.valor}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{fila.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <CalculadoraSmmlvCo
          smmlv={sm.smmlv_cop}
          auxilioTransporte={sm.auxilio_transporte_cop}
          topeAuxilioSmmlv={sm.tope_auxilio_transporte_smmlv}
          fspDesdeSmmlv={sm.fsp_desde_smmlv}
          datos2027={{
            smmlv: SMMLV_2027.smmlv_cop,
            auxilioTransporte: SMMLV_2027.auxilio_transporte_cop,
            topeAuxilioSmmlv: SMMLV_2027.tope_auxilio_transporte_smmlv,
            fspDesdeSmmlv: SMMLV_2027.fsp_desde_smmlv,
          }}
        />
      </section>

      <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-lg font-semibold text-foreground">
            Aportes, descuentos y prestaciones sociales en 2027 (1 SMMLV)
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-muted/70 text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Concepto</th>
                <th className="px-4 py-3 font-medium">Regla legal</th>
                <th className="px-4 py-3 font-medium">Referencia 1 SMMLV</th>
                <th className="px-5 py-3 font-medium">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filasAportes2027.map((fila) => (
                <tr key={fila.concepto} className="align-top hover:bg-muted/30">
                  <td className="px-5 py-3.5 font-medium text-foreground">{fila.concepto}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{fila.regla}</td>
                  <td className="px-4 py-3.5 font-semibold tabular-nums text-foreground">
                    {fila.valor1Smmlv}
                  </td>
                  <td className="px-5 py-3.5 text-xs leading-relaxed text-muted-foreground">
                    {fila.nota}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800"
      >
        <Info className="mt-0.5 size-4 shrink-0 text-slate-600" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Sobre el salario mínimo 2027:</strong> el 15 de diciembre de 2026, Gobierno,
          empresarios y sindicatos acordaron un aumento del 10,1 %: salario mínimo de{" "}
          {pesosCo(SMMLV_2027.smmlv_cop)} y auxilio de transporte de{" "}
          {pesosCo(SMMLV_2027.auxilio_transporte_cop)}. Falta que se publique el decreto que lo
          oficializa. Rige desde el 1 de enero de 2027. Si liquidas salarios superiores a 95 UVT
          gravables, revisa también nuestra guía de{" "}
          <Link
            href="/co/guias/retencion-en-la-fuente-salarios-excel"
            className="font-semibold text-slate-900 underline underline-offset-4"
          >
            retención en la fuente por salarios en Excel
          </Link>
          .
        </p>
      </div>

      <section aria-labelledby="valores-2026" className="space-y-6">
        <div className="space-y-1.5">
          <h2 id="valores-2026" className="text-xl font-semibold tracking-tight text-foreground">
            Valores de 2026
          </h2>
          <p className="text-sm text-muted-foreground">
            Los valores de 2026 (SMMLV de {pesosCo(sm.smmlv_cop)} y auxilio de transporte de{" "}
            {pesosCo(sm.auxilio_transporte_cop)}) todavía se usan para liquidar lo trabajado en
            2026, como las cesantías y sus intereses que se pagan en enero y febrero de 2027.
          </p>
        </div>

        <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-lg font-semibold text-foreground">
              Tabla de 1 a 100 SMMLV en pesos colombianos (2026)
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/70 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Salarios mínimos</th>
                  <th className="px-4 py-2.5 font-medium">Valor mensual (COP)</th>
                  <th className="px-4 py-2.5 font-medium">Referencia legal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {tablaSmmlv2026.map((fila) => (
                  <tr key={fila.n} className="hover:bg-muted/30">
                    <td className="px-4 py-2.5 font-medium text-foreground">{fila.etiqueta}</td>
                    <td className="px-4 py-2.5 font-semibold tabular-nums text-foreground">
                      {fila.valor}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{fila.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-lg font-semibold text-foreground">
              Aportes, descuentos y prestaciones sociales en 2026
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-muted/70 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Concepto</th>
                  <th className="px-4 py-3 font-medium">Regla legal</th>
                  <th className="px-4 py-3 font-medium">Referencia 1 SMMLV</th>
                  <th className="px-5 py-3 font-medium">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filasAportes2026.map((fila) => (
                  <tr key={fila.concepto} className="align-top hover:bg-muted/30">
                    <td className="px-5 py-3.5 font-medium text-foreground">{fila.concepto}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">{fila.regla}</td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums text-foreground">
                      {fila.valor1Smmlv}
                    </td>
                    <td className="px-5 py-3.5 text-xs leading-relaxed text-muted-foreground">
                      {fila.nota}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="guias-nomina-titulo" className="space-y-4">
        <div>
          <h2 id="guias-nomina-titulo" className="text-xl font-semibold tracking-tight text-foreground">
            Calcula tu nómina y prestaciones con nuestras guías en Excel
          </h2>
          <p className="text-sm text-muted-foreground">
            Incluyen fórmulas listas y plantillas descargables configuradas con el SMMLV 2026 para
            liquidar el cierre del año.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIAS_PASO_A_PASO_CO.map((guia) => (
            <Link
              key={guia.slug}
              href={`/co/guias/${guia.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-emerald-500/70"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <FileSpreadsheet className="size-4" aria-hidden="true" />
                  <span>Guía + plantilla Excel</span>
                </div>
                <h3 className="text-base font-semibold text-foreground group-hover:text-emerald-800">
                  {guia.h1}
                </h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">{guia.meta}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                Ir a la guía
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <EnResumen
        frases={resumenFrases}
        fuente={`Fuentes: Acuerdo salarial 2027 (Actualícese, 15 de diciembre de 2026) | Decretos 2026: ${sm.fuentes.smmlv} | ${sm.fuentes.auxilio_transporte}`}
      />

      <Card className="rounded-xl border border-border bg-card shadow-xs ring-0">
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <GraduationCap className="size-4 text-blue-600" aria-hidden="true" />
              <span>Automatiza nómina y reportes en tu empresa</span>
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              Domina Excel y Análisis de Datos con casos de Colombia
            </h2>
            <p className="text-sm text-muted-foreground">
              Clases en vivo con proyectos reales, disponibles en 3 cuotas sin interés y con clase
              gratis de prueba.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              href="/co/cursos/excel"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 gap-1.5 rounded-lg px-4 text-sm font-medium"
              )}
            >
              Curso Excel
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/co/cursos/analisis-de-datos"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 gap-1.5 rounded-lg px-4 text-sm font-medium"
              )}
            >
              Análisis de Datos
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <WhatsAppCta
              page={PATH}
              country="co"
              intent="curso"
              course="Excel y Análisis de Datos"
              courseSlug="excel"
              ctaPosition="salario_minimo_co_cta"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "min-h-11 gap-2 rounded-lg px-4 text-sm font-medium"
              )}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              WhatsApp
            </WhatsAppCta>
          </div>
        </CardContent>
      </Card>

      <FaqDatos faqs={FAQS} />

      <Card className="border-line">
        <CardHeader>
          <CardTitle className="text-xl font-bold">
            Descarga la plantilla de nómina de Colombia (.xlsx)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Calcula devengado, auxilio de transporte según tope de 2 SMMLV, aportes a salud y pensión y provisiones de prestaciones sociales en Excel.
          </p>
          <PlantillaDescarga
            pais="co"
            country="co"
            location="datos:salario-minimo-co"
            page={PATH}
            label="Descargar plantilla de nómina Colombia (.xlsx)"
            recurso={PLANTILLAS_COLOMBIA_2026.liquidacionNomina.recurso}
            archivoUrl={PLANTILLAS_COLOMBIA_2026.liquidacionNomina.archivoUrl}
            nombreArchivo={PLANTILLAS_COLOMBIA_2026.liquidacionNomina.nombreArchivo}
            course="Excel"
            courseSlug="excel"
            mostrarWhatsappAlternativo
            whatsappLabel="Pedir plantilla por WhatsApp"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "min-h-11 gap-2 rounded-lg px-5 text-sm font-medium"
            )}
          />
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        ¿Calculas turnos nocturnos, dominicales o jornada de 42 horas? Revisa nuestra guía de{" "}
        <Link
          href="/co/guias/horas-extras-recargos-excel"
          className="font-semibold text-foreground underline underline-offset-4"
        >
          horas extras y recargos en Excel (Colombia)
        </Link>{" "}
        con el SMMLV de 2026.
      </p>

      <p className="text-xs text-muted-foreground">
        Fuentes:{" "}
        <a
          href={FUENTE_ACUERDO_2027_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Acuerdo del salario mínimo 2027 (Actualícese)
        </a>{" "}
        y{" "}
        <a
          href={sm.fuentes.mintrabajo_url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Ministerio del Trabajo de Colombia (decretos 2026)
        </a>
        .
      </p>
    </div>
  );
}
