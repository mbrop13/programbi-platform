import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";
import { textoAvisoProvisional } from "@/config/parametros-temporada/tipos";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "operacion-renta-2027-excel",
  title: "Operación Renta 2027 en Excel: calcula tu impuesto",
  meta: "Calcula tu impuesto de la Operación Renta 2027 en Excel: global complementario, retención de honorarios y saldo o devolución. Plantilla gratis.",
  h1: "Operación Renta 2027 en Excel: cómo calcular tu impuesto (plantilla)",
  subtitle:
    "Construye una planilla en Excel para estimar tu Impuesto Global Complementario (AT 2027 sobre rentas 2026): sueldos tributables, boletas de honorarios (retención 15,25 % Ley 21.133), gasto presunto 30 % y tabla de tramos en UTA con BUSCARX (-1).",
  keywordPrincipal: "operacion renta 2027 excel",
  keywords: [
    "operacion renta 2027 excel",
    "global complementario excel",
    "devolucion de impuestos honorarios excel",
    "calculo renta chile excel",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-15",
  published: "2026-12-15",
  fuentesConsultadas: "2026-12-15",
  totalTimeIso: "PT30M",
  avisoProvisional: textoAvisoProvisional(
    "UTA de diciembre 2026 ($873.624)",
    2026,
    "el SII",
    "15 de diciembre de 2026",
  ),
  en30Segundos: {
    queLogras:
      "Un libro de Excel con hojas Operacion_Renta y Parametros para estimar tu Impuesto Global Complementario, restar créditos/retenciones y anticipar devolución o saldo a pagar.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "30 minutos",
    bullets: [
      "Suma de sueldos tributables y boletas de honorarios emitidas en 2026 (retención 15,25 %).",
      "Gasto presunto del 30 % en honorarios con tope de 15 UTA (Art. 50 LIR).",
      "Cálculo del Impuesto Global Complementario en UTA usando BUSCARX (-1).",
      "Comparación entre impuesto determinado, créditos y devolución estimada.",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Quién declara y fechas", resumen: "Reglas y calendario referencial SII.", anchorId: "quien-declara-fechas-sii", icono: "calendar" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Tabla Global Complementario en UTA.", anchorId: "hoja-parametros-igc-uta", icono: "database" },
    { numero: 3, titulo: "Sueldos y honorarios", resumen: "Retención 15,25 % y gasto presunto.", anchorId: "ingresos-sueldos-honorarios", icono: "table" },
    { numero: 4, titulo: "Tramos con BUSCARX", resumen: "Aplica factor y rebaja en UTA.", anchorId: "impuesto-global-buscarx", icono: "code" },
    { numero: 5, titulo: "Créditos y saldo", resumen: "Devolución o saldo a pagar.", anchorId: "creditos-retenciones-saldo", icono: "settings" },
    { numero: 6, titulo: "Propuesta del SII", resumen: "Contrasta con el Formulario 22.", anchorId: "compara-propuesta-sii", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365 o Excel 2021 (con BUSCARX; incluye alternativa BUSCARV)",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Resumen anual de sueldos tributables e Impuesto Único retenido (certificado de empleador).",
      "Total bruto de boletas de honorarios emitidas en 2026 y retenciones acumuladas.",
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (MIN, MAX, BUSCARX, REDONDEAR) funcionan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de estimación en Excel. Verifica el calendario oficial AT 2027 y tu propuesta F22 en sii.cl antes de declarar.",
  },
  herramientasHowTo: ["Microsoft Excel", "Servicio de Impuestos Internos (sii.cl)"],
  insumosHowTo: ["Certificado de sueldos e Impuesto Único", "Resumen anual de boletas de honorarios 2026"],
  secciones: [
    {
      id: "quien-declara-fechas-sii",
      titulo: "1. Quién debe declarar y fechas clave del SII",
      esPasoHowTo: true,
      resumenHowTo: "Identifica si estás obligado a presentar el Formulario 22 en abril de 2027 y revisa el calendario referencial.",
      parrafos: [
        "En la Operación Renta AT 2027 se declaran los ingresos obtenidos durante el año calendario 2026. Deben declarar quienes tuvieron más de un empleador simultáneo, emitieron boletas de honorarios, percibieron rentas anuales sobre el tramo exento (13,5 UTA) o desean solicitar devolución de retenciones. El período habitual de declaración en el SII comienza en abril (fechas exactas por confirmar en sii.cl).",
      ],
    },
    {
      id: "hoja-parametros-igc-uta",
      titulo: "2. Hoja Parametros: tabla de Impuesto Global Complementario en UTA",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza el valor de la UTA (provisional dic 2026: $873.624) y los 8 tramos del Impuesto Global Complementario.",
      parrafos: [
        `En \`Parametros\` guarda la UTA referencial ($${PARAMETROS_CL.utaDic2026.valor.toLocaleString("es-CL")} provisional a diciembre 2026), la tasa de retención de honorarios 2026 (${(PARAMETROS_CL.retencionHonorarios2026.valor * 100).toFixed(2)} % según Ley 21.133) y la tabla de tramos en UTA:`,
      ],
      tabla: {
        caption: "Tabla de Impuesto Global Complementario en UTA (referencial SII)",
        encabezados: ["Desde (UTA)", "Hasta (UTA)", "Factor", "Cantidad a rebajar (UTA)"],
        filas: [
          ["0", "13,5", "Exento", "0"],
          ["13,5", "30", "0,04", "0,54"],
          ["30", "50", "0,08", "1,74"],
          ["50", "70", "0,135", "4,49"],
          ["70", "90", "0,23", "11,14"],
          ["90", "120", "0,304", "17,80"],
          ["120", "310", "0,35", "23,32"],
          ["310", "Y más", "0,40", "38,82"],
        ],
      },
    },
    {
      id: "ingresos-sueldos-honorarios",
      titulo: "3. Ingresos del trabajo y boletas de honorarios: retención del año",
      esPasoHowTo: true,
      resumenHowTo: "Consolida la base tributable de sueldos y calcula la renta líquida de honorarios descontando gasto presunto (30 %, tope 15 UTA).",
      parrafos: [
        "Tus sueldos tributables mensuales ya vienen detallados en nuestra guía de [liquidación de sueldo en Excel Chile](/guias/liquidacion-de-sueldo-en-excel-chile) y los indicadores de [UF, UTM e IPC en Excel](/guias/uf-utm-ipc-en-excel-automatico). Para las boletas de honorarios emitidas en 2026 (retención 15,25 %), puedes deducir un gasto presunto del 30 % de los honorarios brutos con tope de 15 UTA.",
      ],
    },
    {
      id: "impuesto-global-buscarx",
      titulo: "4. Impuesto con la tabla por tramos usando BUSCARX (-1)",
      esPasoHowTo: true,
      resumenHowTo: "Divide la base imponible anual por la UTA y consulta factor y rebaja mediante BUSCARX (-1).",
      parrafos: [
        "Ejemplo práctico: si sumas `$18.000.000` de sueldos netos tributables más `$6.000.000` de honorarios brutos (gasto presunto 30 % = `$1.800.000`; neto `$4.200.000`), la base imponible anual es `$22.200.000` (`25,41 UTA`). Con factor `0,04` y rebaja `0,54 UTA`, el impuesto determinado asciende a `$416.243`.",
      ],
      codigos: [
        {
          titulo: "Impuesto Global Complementario con BUSCARX (-1)",
          lenguaje: "excel",
          codigo: `=REDONDEAR(MAX(0; (B8 * BUSCARX(B9; Parametros!$A$6:$A$13; Parametros!$C$6:$C$13; 0; -1)) - (BUSCARX(B9; Parametros!$A$6:$A$13; Parametros!$D$6:$D$13; 0; -1) * Parametros!B2)); 0)`,
          codigoEn: `=ROUND(MAX(0, (B8 * XLOOKUP(B9, Parametros!$A$6:$A$13, Parametros!$C$6:$C$13, 0, -1)) - (XLOOKUP(B9, Parametros!$A$6:$A$13, Parametros!$D$6:$D$13, 0, -1) * Parametros!B2)), 0)`,
        },
      ],
    },
    {
      id: "creditos-retenciones-saldo",
      titulo: "5. Créditos, retenciones pagadas y saldo (devolución o pago)",
      esPasoHowTo: true,
      resumenHowTo: "Resta el Impuesto Único retenido por tu empleador y las retenciones de boletas de honorarios al impuesto determinado.",
      parrafos: [
        "En el ejemplo anterior, si ya pagaste `$450.000` de Impuesto Único y `$915.000` de retenciones de honorarios (`$1.365.000` en créditos), el saldo es `-$948.757` (devolución estimada, sujeto a cotizaciones previsionales obligatorias de independientes según Ley 21.133).",
      ],
    },
    {
      id: "compara-propuesta-sii",
      titulo: "6. Compara tu resultado con la propuesta del SII",
      esPasoHowTo: true,
      resumenHowTo: "Contrasta cada línea de tu hoja con la propuesta del Formulario 22 en sii.cl.",
      parrafos: [
        "Antes de enviar tu declaración en abril, compara tus totales de sueldos, honorarios, créditos y retenciones con la propuesta del SII. Si quieres armar modelos financieros y tributarios más robustos en Excel, revisa el [curso de Excel en vivo](/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Sumar los honorarios brutos sin restar el gasto presunto del 30 %",
      causa: "Incluir el 100 % de las boletas en la base imponible.",
      solucion: "Aplica `MIN(Honorarios * 0,30; 15 * UTA)` salvo que hayas optado por gastos efectivos.",
    },
    {
      error: "Olvidar que parte de la retención de honorarios cubre cotizaciones previsionales",
      causa: "Asumir devolución del 100 % de la retención del 15,25 %.",
      solucion: "Verifica en el asistente del SII la cobertura previsional (total o parcial) aplicable según tu renta.",
    },
    {
      error: "Usar la UTM mensual en vez de la UTA anual en la tabla de Global Complementario",
      causa: "Dividir la base anual por 72.802 en lugar de 873.624.",
      solucion: "El Impuesto Global Complementario es anual y se expresa en UTA (`12 * UTM`).",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Operación Renta 2027 en Excel (Chile)",
    descripcion:
      "Libro con hojas Operacion_Renta y Parametros (tabla en UTA, retención honorarios 15,25 %, gasto presunto 30 % y estimación de saldo).",
  },
  plantillaVistaPrevia: {
    hoja: "Operacion_Renta",
    otrasHojas: ["Parametros"],
    filas: [
      ["B2", "Sueldos netos tributables", "$18.000.000", "dato"],
      ["B4", "Honorarios brutos 2026", "$6.000.000", "dato"],
      ["B8", "Base imponible anual", "$22.200.000", "calculo"],
      ["B10", "Impuesto Global determinado", "$416.243", "calculo"],
      ["B12", "Saldo (- devolución / + pago)", "-$948.757", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.operacionRenta2027Cl,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Quiénes deben declarar renta en abril de 2027?",
      a: "Quienes hayan tenido más de un empleador simultáneo, emitido boletas de honorarios, recibido rentas anuales superiores a 13,5 UTA o requieran declarar otros ingresos o solicitar devolución de impuestos.",
    },
    {
      q: "¿Hasta cuándo se puede declarar la Operación Renta 2027?",
      a: "El proceso se realiza habitualmente entre el 1 de abril y los primeros días de mayo; la fecha exacta de cierre y calendario de devoluciones los publica el SII antes del inicio de la campaña.",
    },
    {
      q: "¿Cuánto retienen las boletas de honorarios?",
      a: "Durante el año comercial 2026 la retención legal vigente en boletas de honorarios fue de 15,25 % conforme a la escala gradual de la Ley 21.133 (en 2027 sube a 16,00 %).",
    },
    {
      q: "¿Cómo sé si me devuelven plata o debo pagar?",
      a: "Si la suma de tus créditos (Impuesto Único pagado + retenciones de honorarios) supera el Impuesto Global Complementario determinado (descontadas las cotizaciones previsionales cuando correspondan), obtienes devolución.",
    },
    {
      q: "¿Puedo usar esta plantilla para comparar con la propuesta del SII?",
      a: "Sí. Permite validar tu base imponible, el tramo en UTA y los créditos antes de confirmar la propuesta del Formulario 22 en sii.cl.",
    },
  ],
  relacionadas: [
    "liquidacion-de-sueldo-en-excel-chile",
    "uf-utm-ipc-en-excel-automatico",
    "calcular-finiquito-chile-excel",
  ],
  enlacesExternos: [
    {
      label: "Servicio de Impuestos Internos (SII) — Operación Renta y valores UTA/UTM",
      url: "https://www.sii.cl",
      fuente: "SII Chile",
    },
  ],
};

export default guia;
