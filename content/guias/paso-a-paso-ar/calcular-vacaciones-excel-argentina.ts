import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "calcular-vacaciones-excel-argentina",
  pais: "ar",
  title: "Vacaciones en Excel Argentina: días y pago (plantilla)",
  meta: "Calculá los días de vacaciones por antigüedad y su pago en Excel según la Ley de Contrato de Trabajo. Plantilla gratis y fórmulas paso a paso.",
  h1: "Cómo calcular las vacaciones en Excel (Argentina)",
  subtitle:
    "Construí una planilla en Excel según los artículos 150 a 156 de la Ley de Contrato de Trabajo (LCT 20.744): escala de 14, 21, 28 y 35 días corridos, cálculo proporcional, pago con divisor 25, plus vacacional y liquidación final.",
  keywordPrincipal: "como calcular vacaciones en excel argentina",
  keywords: [
    "como calcular vacaciones en excel argentina",
    "calculo vacaciones lct 20744 excel",
    "plus vacacional divisor 25 excel",
    "plantilla vacaciones argentina",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-15",
  published: "2026-12-15",
  fuentesConsultadas: "2026-12-15",
  totalTimeIso: "PT25M",
  en30Segundos: {
    queLogras:
      "Una plantilla en Excel con hojas Vacaciones y Parametros que asigna días corridos según antigüedad al 31/12, aplica el divisor 25 y calcula el plus vacacional.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "25 minutos",
    bullets: [
      "Escala LCT Art. 150: 14, 21, 28 o 35 días corridos según antigüedad al 31/12.",
      "Proporcional de 1 día cada 20 trabajados si no se alcanza la mitad del año (Art. 151).",
      "Pago mensualizado con divisor 25 (Art. 155) y cálculo exacto del plus vacacional.",
      "Vacaciones no gozadas en la liquidación final (Art. 156).",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Días por antigüedad", resumen: "Escala Art. 150 LCT al 31/12.", anchorId: "dias-antiguedad-lct", icono: "shield" },
    { numero: 2, titulo: "Tiempo trabajado", resumen: "Mitad del año y regla 1 cada 20 días.", anchorId: "requisito-tiempo-proporcional", icono: "calendar" },
    { numero: 3, titulo: "Hoja Parametros", resumen: "Tabla oficial y divisores 25 y 30.", anchorId: "hoja-parametros-argentina", icono: "database" },
    { numero: 4, titulo: "Fórmula BUSCARX", resumen: "Asigna días corridos automáticamente.", anchorId: "formula-dias-buscarx", icono: "code" },
    { numero: 5, titulo: "Pago dividido 25", resumen: "Calcula retribución y plus vacacional.", anchorId: "pago-vacaciones-divisor-25", icono: "table" },
    { numero: 6, titulo: "Liquidación final", resumen: "Vacaciones no gozadas al cese.", anchorId: "vacaciones-no-gozadas-cese", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365 o Excel 2021 (con BUSCARX; incluye alternativa BUSCARV)",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Fecha de ingreso, fecha de cálculo (31/12 del año) y sueldo mensual bruto habitual.",
      "Días efectivamente trabajados en el año si ingresó durante el período.",
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (SIFECHA, BUSCARX, BUSCARV, ENTERO, SI) funcionan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel basada en la Ley 20.744. Verificá convenios colectivos que otorguen más días o reglas particulares.",
  },
  herramientasHowTo: ["Microsoft Excel", "Ley de Contrato de Trabajo 20.744 (InfoLEG)"],
  insumosHowTo: ["Fecha de ingreso y sueldo bruto mensual", "Días trabajados en el año"],
  secciones: [
    {
      id: "dias-antiguedad-lct",
      titulo: "1. Cuántos días corresponden según la antigüedad (LCT)",
      esPasoHowTo: true,
      resumenHowTo: "Aplica la escala de días corridos del artículo 150 de la LCT según la antigüedad al 31 de diciembre.",
      parrafos: [
        "El artículo 150 de la Ley 20.744 fija la licencia ordinaria anual en días corridos según la antigüedad que el trabajador cumpla al 31 de diciembre del año al que corresponden las vacaciones:",
      ],
      tabla: {
        caption: "Escala de vacaciones por antigüedad — Art. 150 Ley 20.744",
        encabezados: ["Antigüedad al 31/12", "Días corridos", "Artículo LCT"],
        filas: [
          ["Hasta 5 años (con ≥ mitad de días hábiles)", "14 días corridos", "Art. 150 inc. a"],
          ["Más de 5 años y hasta 10 años", "21 días corridos", "Art. 150 inc. b"],
          ["Más de 10 años y hasta 20 años", "28 días corridos", "Art. 150 inc. c"],
          ["Más de 20 años", "35 días corridos", "Art. 150 inc. d"],
        ],
      },
    },
    {
      id: "requisito-tiempo-proporcional",
      titulo: "2. Requisito de tiempo trabajado y vacaciones proporcionales",
      esPasoHowTo: true,
      resumenHowTo: "Valida si se trabajó al menos la mitad de los días hábiles del año (Art. 151); si no, asigna 1 día cada 20 trabajados (Art. 153).",
      parrafos: [
        "Para gozar de la escala completa se requiere haber prestado servicios durante al menos la mitad de los días hábiles comprendidos en el año calendario (Art. 151). Quien no alcance ese mínimo recibe 1 día de descanso por cada 20 días efectivamente trabajados (Art. 153).",
      ],
    },
    {
      id: "hoja-parametros-argentina",
      titulo: "3. Hoja Parametros con fuente oficial",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza la tabla de tramos de antigüedad, el divisor 25 (Art. 155) y el divisor 30 en una hoja Parametros.",
      parrafos: [
        "Guardá en `Parametros` el divisor vacacional `25`, el divisor mensual `30`, el umbral `20` días del Art. 153 y la tabla de tramos `0 / 5,01 / 10,01 / 20,01` con sus días corridos `14 / 21 / 28 / 35`. Podés complementar esta hoja con el cálculo mensual de nuestro [recibo de sueldo en Excel Argentina](/ar/guias/recibo-de-sueldo-excel-argentina).",
      ],
    },
    {
      id: "formula-dias-buscarx",
      titulo: "4. Fórmula de días corridos según antigüedad con BUSCARX",
      esPasoHowTo: true,
      resumenHowTo: "Calcula la antigüedad al 31/12 con SIFECHA y asigna los días con BUSCARX en modo aproximado (-1).",
      parrafos: [
        "Con la antigüedad en años (`B7 = SIFECHA(B2; B3; \"Y\")`), usá `SI` para validar si trabajó la mitad de los días hábiles (`B5 < B6`) y `BUSCARX(...; 0; -1)` para leer la escala:",
      ],
      codigos: [
        {
          titulo: "Días de vacaciones con BUSCARX (-1)",
          lenguaje: "excel",
          codigo: `=SI(B5 < B6; ENTERO(B5 / Parametros!B4); BUSCARX(B7; Parametros!$A$7:$A$10; Parametros!$B$7:$B$10; 14; -1))`,
          codigoEn: `=IF(B5 < B6, INT(B5 / Parametros!B4), XLOOKUP(B7, Parametros!$A$7:$A$10, Parametros!$B$7:$B$10, 14, -1))`,
          nota: "En versiones sin BUSCARX, usá BUSCARV(B7; Parametros!$A$7:$B$10; 2; VERDADERO).",
        },
      ],
    },
    {
      id: "pago-vacaciones-divisor-25",
      titulo: "5. Pago de las vacaciones: sueldo mensual dividido 25",
      esPasoHowTo: true,
      resumenHowTo: "Divide el sueldo mensual por 25 para obtener el valor día vacacional y calcula el plus vacacional.",
      parrafos: [
        "Para trabajadores mensualizados, el artículo 155 de la LCT establece que cada día de vacaciones se liquida dividiendo el sueldo mensual habitual por `25`. Por ejemplo, con un sueldo de $1.200.000 y 21 días corridos: valor día vacacional = `$48.000` (`1.200.000 / 25`), total vacaciones = `$1.008.000`, frente a `$840.000` con divisor 30 (un plus vacacional de `$168.000`). También podés revisar cómo impacta en el [cálculo de aguinaldo en Excel](/ar/guias/calcular-aguinaldo-excel).",
      ],
      codigos: [
        {
          titulo: "Retribución y plus vacacional",
          lenguaje: "excel",
          codigo: `// Retribución bruta de vacaciones (B8 = días, B4 = sueldo mensual)
=REDONDEAR(B8 * (B4 / Parametros!B2); 0)

// Plus vacacional bruto
=REDONDEAR(B8 * ((B4 / Parametros!B2) - (B4 / Parametros!B3)); 0)`,
          codigoEn: `=ROUND(B8 * (B4 / Parametros!B2), 0)
=ROUND(B8 * ((B4 / Parametros!B2) - (B4 / Parametros!B3)), 0)`,
        },
      ],
    },
    {
      id: "vacaciones-no-gozadas-cese",
      titulo: "6. Vacaciones no gozadas en la liquidación final",
      esPasoHowTo: true,
      resumenHowTo: "Calcula la indemnización por vacaciones proporcionales al cese según el artículo 156.",
      parrafos: [
        "Cuando el contrato termina por cualquier causa, el artículo 156 exige abonar una indemnización equivalente al salario correspondiente al período de descanso proporcional a la fracción del año trabajada (`Días_Año_Completo * (Días_Trabajados_Año / 365)` multiplicado por `Sueldo / 25`). Si querés profundizar en funciones de nómina, conocé nuestro [curso de Excel en vivo](/ar/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Dividir el sueldo mensual por 30 en lugar de 25",
      causa: "Aplicar el divisor ordinario de días del mes para liquidar vacaciones.",
      solucion: "Usá siempre `Sueldo / 25` para mensualizados según el Art. 155 de la LCT.",
    },
    {
      error: "Calcular la antigüedad a la fecha de inicio de vacaciones en vez del 31/12",
      causa: "Tomar la fecha en que sale de licencia en lugar de fin de año.",
      solucion: "El Art. 150 computa la antigüedad al 31 de diciembre del año al que corresponden.",
    },
    {
      error: "Contar días hábiles en vez de días corridos",
      causa: "Excluir sábados y domingos en el descanso argentino.",
      solucion: "En Argentina los plazos de 14, 21, 28 y 35 son días corridos.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Vacaciones Argentina en Excel (.xlsx)",
    descripcion:
      "Planilla con hojas Vacaciones y Parametros según LCT 20.744: antigüedad al 31/12, escala oficial, divisor 25 y plus vacacional.",
  },
  plantillaVistaPrevia: {
    hoja: "Vacaciones",
    otrasHojas: ["Parametros"],
    filas: [
      ["B4", "Sueldo mensual bruto", "$1.200.000", "dato"],
      ["B7", "Antigüedad al 31/12", "6 años", "calculo"],
      ["B8", "Días corridos (Art. 150)", "21", "calculo"],
      ["B11", "Importe bruto vacaciones", "$1.008.000", "resultado"],
      ["B12", "Plus vacacional bruto", "$168.000", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.vacacionesAr,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Cuántos días de vacaciones me corresponden según mi antigüedad?",
      a: "Según el Art. 150 de la Ley 20.744: 14 días corridos hasta 5 años, 21 días de 5 a 10 años, 28 días de 10 a 20 años y 35 días con más de 20 años de antigüedad al 31 de diciembre.",
    },
    {
      q: "¿Qué pasa si no trabajé la mitad de los días del año?",
      a: "El Art. 153 establece que cuando no se alcanza la mitad de los días hábiles del año calendario corresponde 1 día de descanso por cada 20 días efectivamente trabajados.",
    },
    {
      q: "¿Cómo se calcula el pago de las vacaciones?",
      a: "Para personal mensualizado (Art. 155), se divide el sueldo mensual habitual por 25 y se multiplica por los días de vacaciones correspondientes.",
    },
    {
      q: "¿Cuándo hay que cobrar las vacaciones?",
      a: "El Art. 155 indica que la retribución correspondiente al período de vacaciones debe ser satisfecha a la iniciación del mismo.",
    },
    {
      q: "¿Se pagan las vacaciones no gozadas si renuncio o me despiden?",
      a: "Sí. El Art. 156 establece que ante la extinción del contrato por cualquier causa corresponde percibir una indemnización equivalente al descanso proporcional a la fracción del año trabajada.",
    },
  ],
  relacionadas: [
    "recibo-de-sueldo-excel-argentina",
    "calcular-aguinaldo-excel",
    "liquidacion-de-sueldo-en-excel-chile",
  ],
  enlacesExternos: [
    {
      label: "Ley de Contrato de Trabajo 20.744 (Arts. 150 a 156) — InfoLEG",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
      fuente: "InfoLEG Argentina",
    },
  ],
};

export default guia;
