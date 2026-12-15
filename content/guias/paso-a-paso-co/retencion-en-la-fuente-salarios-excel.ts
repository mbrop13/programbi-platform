import { PARAMETROS_CO } from "@/config/parametros-temporada/co";
import { textoAvisoProvisional } from "@/config/parametros-temporada/tipos";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_COLOMBIA_2026 } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "retencion-en-la-fuente-salarios-excel",
  pais: "co",
  title: "Retención en la fuente por salarios en Excel (Colombia)",
  meta: "Calcula la retención en la fuente por salarios en Excel con la tabla del art. 383 del Estatuto Tributario en UVT. Plantilla gratis y fórmulas.",
  h1: "Cómo calcular la retención en la fuente por salarios en Excel (Colombia)",
  subtitle:
    "Construye una planilla en Excel para el Procedimiento 1 de retención en la fuente laboral: depuración de aportes obligatorios (INCRNGO), deducciones, renta exenta del 25 % (tope 790 UVT), límite global del 40 % / 1.340 UVT y tabla del artículo 383 en UVT con BUSCARX.",
  keywordPrincipal: "retencion en la fuente por salarios en excel",
  keywords: [
    "retencion en la fuente por salarios en excel",
    "retencion articulo 383 excel",
    "plantilla retencion en la fuente colombia",
    "calculo uvt retencion salarios",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-15",
  published: "2026-12-15",
  fuentesConsultadas: "2026-12-15",
  totalTimeIso: "PT30M",
  avisoProvisional: textoAvisoProvisional(
    "UVT $52.374",
    2026,
    "la DIAN",
    "15 de diciembre de 2026",
  ),
  en30Segundos: {
    queLogras:
      "Una plantilla de Excel con hojas Retencion y Parametros que depura el ingreso laboral, aplica el límite del 40 % y 1.340 UVT anuales, convierte la base a UVT y calcula la retención del artículo 383.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "30 minutos",
    bullets: [
      "Depuración de salud (4 %), pensión (4 %) y FSP como ingresos no constitutivos de renta.",
      "Renta exenta del 25 % (Art. 206 num. 10) con tope de 790 UVT anuales.",
      "Límite global del 40 % o 1.340 UVT anuales (Art. 336 E.T.).",
      "Tabla progresiva del Art. 383 (0 % a 39 %) automatizada con BUSCARX (-1).",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Procedimiento 1", resumen: "Cuándo aplica retención desde 95 UVT.", anchorId: "procedimiento-1-retencion", icono: "shield" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "UVT y tabla Art. 383 con fuente DIAN.", anchorId: "hoja-parametros-uvt-383", icono: "database" },
    { numero: 3, titulo: "Depura ingreso", resumen: "Aportes obligatorios, deducciones y 25 %.", anchorId: "depuracion-ingresos-renta-exenta", icono: "table" },
    { numero: 4, titulo: "Límite 40 % / 1.340", resumen: "Aplica topes del Art. 336 E.T.", anchorId: "limite-40-1340-uvt", icono: "settings" },
    { numero: 5, titulo: "Tabla Art. 383", resumen: "Calcula retención en UVT con BUSCARX.", anchorId: "retencion-tabla-buscarx", icono: "code" },
    { numero: 6, titulo: "Integra nómina", resumen: "Conecta la retención a la nómina mensual.", anchorId: "integrar-nomina-colombia", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365 o Excel 2021 (con BUSCARX; incluye alternativa BUSCARV)",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Salario mensual bruto, aportes obligatorios a salud/pensión/FSP y soportes de deducciones (si aplican).",
      `Valor de la UVT vigente (provisional 2026: $${PARAMETROS_CO.uvt.valor.toLocaleString("es-CO")} COP según Resolución DIAN 000238 de 2025).`,
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (MIN, MAX, BUSCARX, REDONDEAR) funcionan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel. Verifica el procedimiento aplicable (1 o 2) y la resolución oficial de UVT 2027 en dian.gov.co.",
  },
  herramientasHowTo: ["Microsoft Excel", "Estatuto Tributario (DIAN)"],
  insumosHowTo: ["Salario mensual y deducciones Art. 387", "Valor UVT y SMMLV vigente"],
  secciones: [
    {
      id: "procedimiento-1-retencion",
      titulo: "1. Quién está sujeto y qué es el procedimiento 1 de retención",
      esPasoHowTo: true,
      resumenHowTo: "Identifica cuándo la base gravable mensual supera las 95 UVT exentas bajo el Procedimiento 1 (Art. 385 E.T.).",
      parrafos: [
        "En el Procedimiento 1 (Art. 385 del Estatuto Tributario), la retención se calcula mes a mes sobre los pagos gravables depurados de ese período. El primer tramo de la tabla del artículo 383 (de 0 a 95 UVT gravables) tiene tarifa 0 %, por lo que solo se descuenta retención cuando la base depurada excede 95 UVT.",
      ],
    },
    {
      id: "hoja-parametros-uvt-383",
      titulo: "2. Hoja Parametros: UVT y tabla del art. 383 con fuente DIAN",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza el valor de la UVT, topes legales y la tabla de 7 tramos del artículo 383 en la hoja Parametros.",
      parrafos: [
        `Registra en \`Parametros\` el valor de la UVT (hoy $${PARAMETROS_CO.uvt.valor.toLocaleString("es-CO")} provisional de 2026 hasta que la DIAN firme la resolución 2027), los porcentajes de salud (4 %), pensión (4 %), renta exenta (25 %), tope 790 UVT anuales, límite global 40 % / 1.340 UVT y la tabla del artículo 383:`,
      ],
      tabla: {
        caption: "Tabla de retención en la fuente laboral — Art. 383 Estatuto Tributario",
        encabezados: ["Rango en UVT", "Tarifa marginal", "Fórmula en UVT"],
        filas: [
          ["0 a 95 UVT", "0 %", "0 UVT"],
          ["> 95 a 150 UVT", "19 %", "(Base UVT - 95) * 19 %"],
          ["> 150 a 360 UVT", "28 %", "(Base UVT - 150) * 28 % + 10 UVT"],
          ["> 360 a 640 UVT", "33 %", "(Base UVT - 360) * 33 % + 69 UVT"],
          ["> 640 a 945 UVT", "35 %", "(Base UVT - 640) * 35 % + 162 UVT"],
          ["> 945 a 2.300 UVT", "37 %", "(Base UVT - 945) * 37 % + 268 UVT"],
          ["> 2.300 UVT", "39 %", "(Base UVT - 2.300) * 39 % + 770 UVT"],
        ],
      },
    },
    {
      id: "depuracion-ingresos-renta-exenta",
      titulo: "3. Depura el ingreso: aportes obligatorios, deducciones y renta exenta del 25 %",
      esPasoHowTo: true,
      resumenHowTo: "Resta los aportes obligatorios (INCRNGO), descuenta deducciones Art. 387 y calcula la renta exenta del 25 % (tope 790 UVT/año).",
      parrafos: [
        "Primero restas al ingreso bruto los aportes obligatorios a salud, pensión y FSP (ingresos no constitutivos de renta). Sobre ese ingreso neto restas las deducciones (dependientes, medicina prepagada, intereses de vivienda) y al subtotal restante le aplicas la renta exenta del 25 % (Art. 206 num. 10), con tope mensual proporcional de `790 / 12` UVT.",
      ],
    },
    {
      id: "limite-40-1340-uvt",
      titulo: "4. Aplica el límite del 40 % y de 1.340 UVT anuales",
      esPasoHowTo: true,
      resumenHowTo: "Limita la suma de deducciones y rentas exentas al menor valor entre el 40 % del ingreso neto y 1.340 UVT anuales (111,67 UVT/mes).",
      parrafos: [
        "El artículo 336 del Estatuto Tributario limita el total de deducciones y rentas exentas al menor valor entre el 40 % del ingreso neto (después de INCRNGO) y 1.340 UVT anuales (`1.340 / 12` UVT mensuales). En Excel se resuelve con `MIN`:",
      ],
      codigos: [
        {
          titulo: "Límite global 40 % / 1.340 UVT y base gravable",
          lenguaje: "excel",
          codigo: `// Límite global mensual (B8 = Ingreso neto)
=REDONDEAR(MIN(B8 * 0,4; (1340 / 12) * Parametros!B2); 0)

// Deducciones + exentas aceptadas
=MIN(B4 + B9; B10)`,
          codigoEn: `=ROUND(MIN(B8 * 0.4, (1340 / 12) * Parametros!B2), 0)
=MIN(B4 + B9, B10)`,
        },
      ],
    },
    {
      id: "retencion-tabla-buscarx",
      titulo: "5. Retención con la tabla en UVT usando BUSCARX",
      esPasoHowTo: true,
      resumenHowTo: "Convierte la base gravable a UVT y consulta el tramo del Art. 383 con BUSCARX (-1).",
      parrafos: [
        "Con un salario mensual de `$9.500.000` (aportes obligatorios 8 % + 1 % FSP = `$855.000`), ingreso neto `$8.645.000`, renta exenta 25 % = `$2.161.250` (dentro del límite 40 % = `$3.458.000`), la base gravable queda en `$6.483.750` (`123,80 UVT` con UVT provisional 2026) y la retención resulta en `5,47 UVT` (`$286.486`).",
      ],
      codigos: [
        {
          titulo: "Retención en UVT con BUSCARX (-1)",
          lenguaje: "excel",
          codigo: `=REDONDEAR((B13 - BUSCARX(B13; Parametros!$A$12:$A$18; Parametros!$A$12:$A$18; 0; -1)) * BUSCARX(B13; Parametros!$A$12:$A$18; Parametros!$C$12:$C$18; 0; -1) + BUSCARX(B13; Parametros!$A$12:$A$18; Parametros!$D$12:$D$18; 0; -1); 2)`,
          codigoEn: `=ROUND((B13 - XLOOKUP(B13, Parametros!$A$12:$A$18, Parametros!$A$12:$A$18, 0, -1)) * XLOOKUP(B13, Parametros!$A$12:$A$18, Parametros!$C$12:$C$18, 0, -1) + XLOOKUP(B13, Parametros!$A$12:$A$18, Parametros!$D$12:$D$18, 0, -1), 2)`,
        },
      ],
    },
    {
      id: "integrar-nomina-colombia",
      titulo: "6. Integra la retención con la liquidación de nómina",
      esPasoHowTo: true,
      resumenHowTo: "Conecta el descuento mensual en tu planilla de nómina y verifica topes de SMMLV.",
      parrafos: [
        "El resultado en pesos se lleva directamente a la columna de deducciones de nuestra guía de [liquidación de nómina en Excel en Colombia](/co/guias/liquidacion-de-nomina-excel) junto con los valores de [salario mínimo en Colombia](/co/datos/salario-minimo). Si quieres dominar nómina y reportes en Excel, revisa el [curso de Excel en vivo](/co/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Aplicar el 25 % de renta exenta sobre el bruto sin restar aportes obligatorios",
      causa: "Omitir la depuración previa de salud, pensión y FSP.",
      solucion: "Resta primero los INCRNGO y las deducciones antes de multiplicar por 25 %.",
    },
    {
      error: "Olvidar el límite de 790 UVT anuales en la renta exenta del 25 %",
      causa: "Aplicar el 25 % sin tope en salarios altos.",
      solucion: "Usa `MIN((Neto - Deducciones) * 0,25; (790 / 12) * UVT)`.",
    },
    {
      error: "No actualizar la UVT al iniciar el año fiscal",
      causa: "Dejar el valor de UVT fijo dentro de las fórmulas.",
      solucion: "Mantén la UVT en `Parametros!B2` para actualizar toda la planilla en segundos.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Retención en la Fuente por Salarios (Colombia)",
    descripcion:
      "Libro de Excel con hojas Retencion y Parametros (tabla Art. 383 E.T., límites 40 % / 1.340 UVT y 790 UVT).",
  },
  plantillaVistaPrevia: {
    hoja: "Retencion",
    otrasHojas: ["Parametros"],
    filas: [
      ["B2", "Salario mensual bruto (COP)", "$9.500.000", "dato"],
      ["B8", "Ingreso neto (después INCRNGO)", "$8.645.000", "calculo"],
      ["B12", "Base gravable mensual (COP)", "$6.483.750", "calculo"],
      ["B13", "Base gravable en UVT", "123,80", "calculo"],
      ["B15", "Retención en la fuente (COP)", "$286.486", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_COLOMBIA_2026.retencionFuenteSalarios,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Desde qué salario se aplica la retención en la fuente en Colombia?",
      a: "Aplica cuando la base gravable mensual depurada supera 95 UVT (Art. 383 E.T.). Con un salario integral o estándar, tras restar aportes obligatorios y el 25 % exento, suele empezar a generar retención alrededor de 135–140 UVT brutas dependiendo de las deducciones.",
    },
    {
      q: "¿Qué es el UVT y cuánto vale en 2027?",
      a: "La Unidad de Valor Tributario (UVT) es la medida fijada anualmente por la DIAN para expresar topes y tablas tributarias. Aún no está en firme la resolución 2027 (hay proyecto en $55.673); esta guía usa provisionalmente la UVT oficial 2026 de $52.374.",
    },
    {
      q: "¿Cómo se calcula la renta exenta del 25 %?",
      a: "Se toma el 25 % de los pagos laborales netos (descontados los aportes obligatorios y las demás deducciones/rentas exentas), limitado a 790 UVT anuales (Art. 206 num. 10).",
    },
    {
      q: "¿Qué diferencia hay entre el procedimiento 1 y el 2?",
      a: "El Procedimiento 1 calcula la retención mes a mes según el ingreso gravable del período (Art. 385). El Procedimiento 2 determina un porcentaje fijo semestral basado en los ingresos de los 12 meses anteriores (Art. 386).",
    },
    {
      q: "¿Se puede reducir la retención con dependientes o medicina prepagada?",
      a: "Sí, el Art. 387 permite deducir dependientes (hasta 10 % del ingreso bruto, máx. 32 UVT/mes), pagos de medicina prepagada (hasta 16 UVT/mes) e intereses de vivienda (hasta 100 UVT/mes), dentro del límite global del 40 % / 1.340 UVT anuales.",
    },
  ],
  relacionadas: [
    "liquidacion-de-nomina-excel",
    "liquidacion-de-contrato-excel",
    "horas-extras-recargos-excel",
  ],
  enlacesExternos: [
    {
      label: "DIAN — Normatividad y Estatuto Tributario (Arts. 383, 385, 206 y 336)",
      url: "https://www.dian.gov.co",
      fuente: "DIAN Colombia",
    },
  ],
};

export default guia;
