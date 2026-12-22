import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ChevronDown, Calculator, ArrowDownToLine } from "lucide-react";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { EnResumen } from "@/components/datos/EnResumen";
import { FaqDatos } from "@/components/datos/FaqDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { InflacionInteractiva } from "@/components/datos/InflacionInteractiva";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { InflacionDoceMeses } from "@/components/datos/vivo/InflacionDoceMeses";
import { InflacionEncoge } from "@/components/datos/vivo/InflacionEncoge";
import s from "@/components/datos/vivo/Inflacion.module.css";
import { ConTema, Reel, TitularDoble } from "@/components/datos/vivo/Vivo";
import vivo from "@/components/datos/vivo/vivo.module.css";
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
    <ConTema tema="ipc" className={s.pagina}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <MigasDatos migas={MIGAS} />

      <header className={vivo.portada}>
        <h1 className={`${vivo.titular} ${s.h1}`}>
          ¿Cuánto <Reel simbolos={["peso", "curva", "barras"]} /> poder de compra pierde tu plata?
        </h1>
        <p className={`${vivo.bajada} ${s.bajada}`}>
          Calcula el reajuste por IPC en Chile con el índice oficial del INE para actualizar un
          monto, sueldo, arriendo o contrato entre dos fechas.{" "}
          {var12Meses !== null ? (
            <>
              En {mesLargo(ultimo.m)}, el IPC del INE acumula{" "}
              <strong>{cifra(var12Meses * 100)} %</strong> en 12 meses (índice{" "}
              {ultimo.v.toFixed(2).replace(".", ",")}, base 2023 = 100).
            </>
          ) : null}
        </p>
        <div className={`${vivo.acciones} ${s.acciones}`}>
          <a href="#calculadora-ipc" className={vivo.boton}>
            <Calculator size={17} aria-hidden /> Calcular reajuste
          </a>
          <a href="#plantilla-reajuste-ipc" className={vivo.boton} data-suave="">
            <ArrowDownToLine size={17} aria-hidden /> Plantilla Excel
          </a>
        </div>
        <p className={vivo.fuente}>Calculadora de IPC · INE, actualizado a {mesLargo(ultimo.m)}</p>
      </header>

      <InflacionEncoge serie={serie} />

      <InflacionInteractiva serie={serie} />

      {var12Meses !== null ? <InflacionDoceMeses serie={serie} anual={var12Meses} /> : null}

      <section aria-labelledby="plantilla-reajuste-ipc" className={`${s.plantilla} ${vivo.revelar}`}>
        <h2 id="plantilla-reajuste-ipc" className={vivo.titular2}>
          Descarga la plantilla de reajuste por IPC (.xlsx)
        </h2>
        <div>
          <p className={s.texto}>
            Lleva el cálculo a Excel con la guía de{" "}
            <Link href="/guias/reajuste-arriendo-ipc-excel" className={s.enlace}>
              reajuste de arriendo por IPC en Excel
            </Link>{" "}
            o calcula aumentos salariales con{" "}
            <Link href="/guias/reajuste-sueldo-ipc-excel" className={s.enlace}>
              reajuste de sueldos por IPC para RR. HH.
            </Link>
          </p>
          <div className={s.descarga}>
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
              className={vivo.boton}
            />
          </div>
        </div>
      </section>

      {/* Puente al observatorio de carreras (sus sueldos vienen en pesos de sep-2025) */}
      <section aria-labelledby="inflacion-carreras" className={`${vivo.bloque} ${s.puente} ${vivo.revelar}`}>
        <TitularDoble id="inflacion-carreras">¿Revisando sueldos de carreras?</TitularDoble>
        <p className={s.texto}>
          En el ranking de carreras puedes ver todos los sueldos de mifuturo.cl en pesos de hoy con un
          clic, usando esta misma serie del IPC.
        </p>
        <Link href="/datos/carreras" className={vivo.boton}>
          Ver sueldos de carreras
        </Link>
      </section>

      <div className={vivo.seccion}>
        <FaqDatos faqs={FAQS} />
      </div>

      <details className={s.resumen}>
        <summary>
          <span>En resumen y nota metodológica oficial</span>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        <EnResumen
          frases={resumenFrases}
          fuente="Fuente: Instituto Nacional de Estadísticas (INE) de Chile · Base 2023 = 100 · Licencia CC BY-SA 4.0."
          className={s.enResumen}
        />
      </details>

      <section aria-labelledby="guias-indicadores-excel" className={`${vivo.seccion} ${s.guias}`}>
        <TitularDoble id="guias-indicadores-excel">Guías relacionadas con indicadores en Excel</TitularDoble>
        <ul>
          <li>
            <Link href="/guias/uf-utm-ipc-en-excel-automatico">UF, UTM e IPC en Excel automático</Link>
          </li>
          <li>
            <Link href="/guias/dolar-observado-en-excel-automatico">Dólar observado en Excel automático</Link>
          </li>
          <li>
            <Link href="/guias/operacion-renta-2027-excel">Operación Renta 2027 en Excel</Link>
          </li>
        </ul>
      </section>

      <div className={vivo.seccion}>
        <CtaDatos slug="inflacion" pagina={PATH} />
      </div>

      <FuenteLinea
        className={s.pie}
        fuente="Fuente: Instituto Nacional de Estadísticas (INE) de Chile vía Banco Central de Chile · Licencia CC BY-SA 4.0."
        conAviso={false}
      />
    </ConTema>
  );
}
