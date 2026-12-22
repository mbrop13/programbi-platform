import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ArrowRight, ChevronDown, Calculator, ArrowDownToLine } from "lucide-react";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { EnResumen } from "@/components/datos/EnResumen";
import { FaqDatos } from "@/components/datos/FaqDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { InflacionInteractiva } from "@/components/datos/InflacionInteractiva";
import { MigasDatos } from "@/components/datos/MigasDatos";
import PlantillaDescarga from "@/components/marketing/PlantillaDescarga";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";
import { cifra, mesLargo, variacionPorcentual } from "@/lib/datos/formato";
import { getIpcSeries, getUltimoIpc, variacionIpc } from "@/lib/datos/ipc";
import {
  breadcrumbsSchema,
  faqPageSchema,
  metadataSimpleDatos,
  webAppSchema,
  type MigajaDatos,
} from "@/lib/datos/seo-carreras";
import { jsonLdString, ORG_ID, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const PATH = "/datos/inflacion";

const MIGAS: readonly MigajaDatos[] = [
  { label: "Inicio", path: "/" },
  { label: "Datos de Chile", path: "/datos" },
  { label: "Calculadora de IPC", path: PATH },
];

const FAQS = [
  {
    pregunta: "¿Cómo se calcula el ajuste por IPC en Chile?",
    respuesta:
      "Se multiplica el monto original por el índice IPC del mes de destino y se divide por el índice IPC del mes de origen: monto × (IPC_destino / IPC_origen). Es la fórmula oficial utilizada por el Instituto Nacional de Estadísticas (INE).",
  },
  {
    pregunta: "¿Cómo sé si mi sueldo le ganó a la inflación?",
    respuesta:
      "Si el porcentaje en que subió tu sueldo es mayor que la variación del IPC en el mismo período, ganaste poder adquisitivo. Si subió menos (o se mantuvo igual), hoy puedes comprar menos con ese mismo dinero. Puedes comprobarlo al instante en la pestaña «¿Mi sueldo le ganó al IPC?».",
  },
  {
    pregunta: "¿Por qué los sueldos de mifuturo.cl están en pesos de septiembre de 2025?",
    respuesta:
      "El Mineduc publica los ingresos de titulados expresados en moneda homogénea de septiembre de 2025 para que puedas comparar carreras sin distorsión por inflación. Con esta calculadora puedes llevar esos montos al último IPC disponible.",
  },
  {
    pregunta: "¿Qué significa IPC Base 2023 = 100?",
    respuesta:
      "Indica que el promedio de precios de la canasta del año 2023 equivale al valor índice 100,00. Los meses posteriores reflejan la variación acumulada respecto de esa base oficial del INE.",
  },
  {
    pregunta: "¿Cuál es la fuente oficial de los datos del IPC?",
    respuesta:
      "Los índices provienen del Instituto Nacional de Estadísticas (INE) de Chile y se distribuyen bajo licencia Creative Commons Atribución-CompartirIgual 4.0 (CC BY-SA 4.0).",
  },
] as const;

export function generateMetadata(): Metadata {
  const serie = getIpcSeries();
  const ultimo = getUltimoIpc();
  const [ultimoY, ultimoM] = ultimo.m.split("-");
  const anioActual = ultimoY || "2026";
  const mesHace12 = ultimoY && ultimoM ? `${Number(ultimoY) - 1}-${ultimoM}` : "2025-11";
  const var12Meses = variacionIpc(mesHace12, ultimo.m, serie);
  const mesCorto = mesLargo(ultimo.m).replace(" de ", " ").replace(/^([a-z]{3})[a-z]+\s+/i, "$1 ");
  const tasa12m = var12Meses !== null ? `${cifra(var12Meses * 100)} %` : null;

  const title = `Calculadora IPC Chile ${anioActual}: ajusta tu plata con el INE`;
  const description = tasa12m
    ? `Calcula el reajuste de sueldos, arriendos, contratos y pesos históricos con la serie oficial del INE en Chile. IPC a 12 meses: ${tasa12m} (${mesCorto}).`
    : "Calcula el reajuste de sueldos, arriendos, contratos y pesos históricos con el índice oficial del INE en Chile (serie mensual, base 2023 = 100).";

  return metadataSimpleDatos({
    path: PATH,
    title,
    description,
  });
}

export default function InflacionPage() {
  const serie = getIpcSeries();
  const primer = serie[0];
  const ultimo = getUltimoIpc();
  const [ultimoY, ultimoM] = ultimo.m.split("-");
  const mesHace12 = ultimoY && ultimoM ? `${Number(ultimoY) - 1}-${ultimoM}` : "2025-11";
  const var12Meses = variacionIpc(mesHace12, ultimo.m, serie);
  const varSep25 = variacionIpc("2025-09", ultimo.m, serie);
  const varTotal = primer ? variacionIpc(primer.m, ultimo.m, serie) : null;

  const resumenFrases = [
    `El Índice de Precios al Consumidor (IPC) publicado por el INE (base 2023 = 100) alcanzó ${ultimo.v
      .toFixed(2)
      .replace(".", ",")} puntos en ${mesLargo(ultimo.m)}.`,
    varSep25 !== null
      ? `Entre septiembre de 2025 y ${mesLargo(ultimo.m)}, la variación acumulada del IPC fue de ${variacionPorcentual(
          varSep25
        ).replace("\u00a0", " ")}, por lo que un sueldo de $1.000.000 de esa fecha equivale hoy a ${Math.round(
          1_000_000 * (1 + varSep25)
        ).toLocaleString("es-CL")} pesos.`
      : "Puedes actualizar cualquier monto desde septiembre de 2025 al último mes oficial disponible.",
    primer && varTotal !== null
      ? `En el tramo completo de la serie (${mesLargo(primer.m)} a ${mesLargo(
          ultimo.m
        )}), el índice acumula una variación de ${variacionPorcentual(varTotal).replace("\u00a0", " ")}.`
      : "La fórmula oficial aplica la razón directa entre ambos índices mensuales sin redondeos intermedios.",
  ];

  const pageUrl = `${SITE_URL}${PATH}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbsSchema(MIGAS),
      faqPageSchema(FAQS),
      webAppSchema({
        path: PATH,
        name: "Calculadora de IPC Chile — ProgramBI",
        description:
          "Herramienta gratuita para ajustar montos en pesos chilenos según el Índice de Precios al Consumidor oficial del INE.",
      }),
      {
        "@type": "Dataset",
        "@id": `${pageUrl}#dataset`,
        name: "Serie del Índice de Precios al Consumidor (IPC) de Chile — Base 2023=100",
        description:
          "Valores mensuales del IPC oficial de Chile publicados por el Instituto Nacional de Estadísticas (INE) y utilizados para actualizar montos a pesos de hoy.",
        url: pageUrl,
        inLanguage: "es-CL",
        license: "https://creativecommons.org/licenses/by-sa/4.0/",
        creator: { "@type": "Organization", "@id": ORG_ID, name: "ProgramBI" },
        isBasedOn: ["https://calculadoraipc.ine.cl", "https://www.ine.gob.cl/"],
        creditText:
          "Fuente: Instituto Nacional de Estadísticas (INE) de Chile, distribuido bajo licencia CC BY-SA 4.0.",
        spatialCoverage: { "@type": "Country", name: "Chile" },
        dateModified: `${ultimo.m}-01`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-6 sm:px-6 lg:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <div className="space-y-4">
        <MigasDatos migas={MIGAS} />

        <header className="grid items-stretch gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="flex flex-col justify-center py-2">
            <p className="text-sm font-semibold text-ipc-tinta">
              Calculadora de IPC · INE, actualizado a {mesLargo(ultimo.m)}
            </p>
            <h1 className="h1-datos mt-3 text-foreground">
              ¿Cuánto <span className="marcador">poder de compra</span> pierde tu plata?
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Calcula el reajuste por IPC en Chile con el índice oficial del INE para actualizar un
              monto, sueldo, arriendo o contrato entre dos fechas.{" "}
              {var12Meses !== null ? (
                <>
                  En {mesLargo(ultimo.m)}, el IPC del INE acumula{" "}
                  <strong className="font-semibold text-foreground">
                    {cifra(var12Meses * 100)} %
                  </strong>{" "}
                  en 12 meses (índice {ultimo.v.toFixed(2).replace(".", ",")}, base 2023 = 100).
                </>
              ) : null}
            </p>
            <div className="datos-acciones">
              <a href="#calculadora-ipc"><Calculator size={17} aria-hidden /> Calcular reajuste</a>
              <a href="#plantilla-reajuste-ipc"><ArrowDownToLine size={17} aria-hidden /> Plantilla Excel</a>
            </div>
          </div>

          {var12Meses !== null ? (
            <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] bg-ipc p-6 text-foreground sm:p-8">
              <p className="text-sm font-semibold">Inflación de los últimos 12 meses</p>
              <p className="font-display text-[clamp(3.5rem,8vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.05em] tabular-nums">
                {variacionPorcentual(var12Meses)}
              </p>
              <p className="text-[15px] leading-snug font-medium">
                {mesLargo(mesHace12)} a {mesLargo(ultimo.m)}. Índice actual:{" "}
                {ultimo.v.toFixed(2).replace(".", ",")} puntos (base 2023 = 100).
              </p>
            </div>
          ) : null}
        </header>
      </div>

      <InflacionInteractiva serie={serie} />

      <section
        aria-labelledby="plantilla-reajuste-ipc"
        className="rounded-[1.75rem] border border-line bg-paper p-6 sm:p-8"
      >
        <h2 id="plantilla-reajuste-ipc" className="font-display text-2xl font-bold text-foreground">
          Descarga la plantilla de reajuste por IPC (.xlsx)
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Lleva el cálculo a Excel con la guía de{" "}
          <Link
            href="/guias/reajuste-arriendo-ipc-excel"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            reajuste de arriendo por IPC en Excel
          </Link>{" "}
          o calcula aumentos salariales con{" "}
          <Link
            href="/guias/reajuste-sueldo-ipc-excel"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            reajuste de sueldos por IPC para RR. HH.
          </Link>
          .
        </p>
        <div className="mt-4">
          <PlantillaDescarga
            pais="cl"
            country="cl"
            location="datos:inflacion"
            page={PATH}
            label="Descargar plantilla de reajuste por IPC (.xlsx)"
            recurso={PLANTILLAS_GUIAS.reajusteArriendoIpc.recurso}
            archivoUrl={PLANTILLAS_GUIAS.reajusteArriendoIpc.archivoUrl}
            nombreArchivo={PLANTILLAS_GUIAS.reajusteArriendoIpc.nombreArchivo}
            course="Excel"
            courseSlug="excel"
            mostrarWhatsappAlternativo
            whatsappLabel="Pedir plantilla por WhatsApp"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
          />
        </div>
      </section>

      {/* Puente al observatorio de carreras (sus sueldos vienen en pesos de sep-2025) */}
      <section
        aria-labelledby="inflacion-carreras"
        className="flex flex-col gap-5 rounded-[1.75rem] bg-carreras p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="max-w-2xl">
          <h2 id="inflacion-carreras" className="font-display text-2xl font-bold">
            ¿Revisando sueldos de carreras?
          </h2>
          <p className="mt-2 text-base leading-relaxed">
            En el ranking de carreras puedes ver todos los sueldos de mifuturo.cl en pesos de hoy
            con un clic, usando esta misma serie del IPC.
          </p>
        </div>
        <Link
          href="/datos/carreras"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-[#e6f4ff]"
        >
          Ver sueldos de carreras
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>

      <details className="group rounded-[1.25rem] border border-line bg-white">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 text-base font-semibold text-foreground select-none hover:bg-slate-50">
          <span>En resumen y nota metodológica oficial</span>
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t border-border/70">
          <EnResumen
            frases={resumenFrases}
            fuente="Fuente: Instituto Nacional de Estadísticas (INE) de Chile · Base 2023 = 100 · Licencia CC BY-SA 4.0."
            className="rounded-none border-0 shadow-none"
          />
        </div>
      </details>

      <FaqDatos faqs={FAQS} />

      <section
        aria-labelledby="guias-indicadores-excel"
        className="rounded-[1.25rem] border border-line bg-white p-6"
      >
        <h2 id="guias-indicadores-excel" className="text-base font-semibold text-foreground">
          Guías relacionadas con indicadores en Excel
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <li>
            <Link
              href="/guias/uf-utm-ipc-en-excel-automatico"
              className="font-semibold text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
            >
              UF, UTM e IPC en Excel automático
            </Link>
          </li>
          <li>
            <Link
              href="/guias/dolar-observado-en-excel-automatico"
              className="font-semibold text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
            >
              Dólar observado en Excel automático
            </Link>
          </li>
          <li>
            <Link
              href="/guias/operacion-renta-2027-excel"
              className="font-semibold text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
            >
              Operación Renta 2027 en Excel
            </Link>
          </li>
        </ul>
      </section>

      <CtaDatos slug="inflacion" pagina={PATH} />

      <FuenteLinea
        fuente="Fuente: Instituto Nacional de Estadísticas (INE) de Chile vía Banco Central de Chile · Licencia CC BY-SA 4.0."
        conAviso={false}
      />
    </div>
  );
}
