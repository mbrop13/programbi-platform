import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "vacaciones-prima-vacacional-excel",
  pais: "mx",
  title: "Vacaciones y prima vacacional 2027 en Excel (México)",
  meta: "Calcula días de vacaciones, prima vacacional y vacaciones proporcionales en Excel con la LFT. Plantilla gratis y fórmulas paso a paso.",
  h1: "Calcula tus vacaciones y prima vacacional en Excel (plantilla gratis)",
  subtitle:
    "Construye en Excel la tabla oficial de Vacaciones Dignas (art. 76 LFT), calcula vacaciones proporcionales por días trabajados, determina la prima vacacional mínima del 25 % y su parte exenta de ISR (15 UMA), e integra el saldo en el finiquito.",
  keywordPrincipal: "vacaciones y prima vacacional excel mexico",
  keywords: [
    "vacaciones y prima vacacional excel mexico",
    "calculo prima vacacional excel 2027",
    "tabla vacaciones lft mexico excel",
    "vacaciones proporcionales finiquito excel",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT25M",
  en30Segundos: {
    queLogras:
      "Automatizar en Excel los días de vacaciones por antigüedad según la Ley Federal del Trabajo, calcular días proporcionales, obtener la prima vacacional del 25 % y separar la parte exenta de la gravada para ISR.",
    herramienta: "Microsoft Excel / Google Sheets + LFT México",
    tiempo: "25 minutos",
    bullets: [
      "Fecha de ingreso y fecha de corte o aniversario del trabajador",
      "Salario diario (cuota diaria) vigente del empleado",
      "Excel en español (';') o inglés (',')",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Tabla LFT", resumen: "Días por antigüedad (Vacaciones Dignas).", anchorId: "lft-dias-vacaciones-antiguedad", icono: "table" },
    { numero: 2, titulo: "Parámetros", resumen: "UMA vigente y Salario Mínimo 2027.", anchorId: "hoja-parametros-fuentes-oficiales", icono: "settings" },
    { numero: 3, titulo: "Proporcionales", resumen: "Prorrateo por días laborados.", anchorId: "como-calcular-vacaciones-proporcionales", icono: "calendar" },
    { numero: 4, titulo: "Prima 25 %", resumen: "Cálculo y 15 UMA exentas de ISR.", anchorId: "prima-vacacional-tratamiento-fiscal", icono: "code" },
    { numero: 5, titulo: "Finiquito", resumen: "Integración en salida laboral.", anchorId: "pago-vacaciones-en-finiquito", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft Excel 2016+ / Microsoft 365 / Google Sheets",
    lista: [
      "Antigüedad y salario diario cuota diaria del trabajador",
      "UMA diaria vigente (INEGI)",
    ],
    compatibilidadMacWeb: "Todas las fórmulas funcionan igual en Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "lft-dias-vacaciones-antiguedad",
      titulo: "Qué dice la LFT sobre días de vacaciones por antigüedad",
      esPasoHowTo: false,
      parrafos: [
        "Con la reforma de Vacaciones Dignas vigente en el artículo 76 de la Ley Federal del Trabajo (LFT), todo trabajador con más de un año de servicios disfruta de un período anual de vacaciones pagadas que parte en 12 días laborables para el primer año.",
        "Durante los primeros cinco años aumenta 2 días por cada año adicional (12, 14, 16, 18 y 20 días). A partir del sexto año de antigüedad, el período vacacional aumenta 2 días por cada cinco años de servicios acumulados (22 días de 6 a 10 años, 24 de 11 a 15, y así sucesivamente).",
        "En Excel conviene guardar esta tabla oficial en una hoja `Parametros` para consultarla con `BUSCARX` o `BUSCARV` aproximado en lugar de anidar diez funciones `SI`.",
      ],
      tabla: {
        caption: "Tabla oficial de días de vacaciones por antigüedad — Art. 76 LFT (México)",
        encabezados: ["Años de antigüedad cumplidos", "Días de vacaciones", "Incremento"],
        filas: [
          ["Año 1", "12 días", "Base inicial LFT"],
          ["Año 2", "14 días", "+2 días"],
          ["Año 3", "16 días", "+2 días"],
          ["Año 4", "18 días", "+2 días"],
          ["Año 5", "20 días", "+2 días"],
          ["Años 6 a 10", "22 días", "+2 días por bloque de 5 años"],
          ["Años 11 a 15", "24 días", "+2 días por bloque de 5 años"],
          ["Años 16 a 20", "26 días", "+2 días por bloque de 5 años"],
          ["Años 21 a 25", "28 días", "+2 días por bloque de 5 años"],
          ["Años 26 a 30", "30 días", "+2 días por bloque de 5 años"],
          ["Años 31 a 35", "32 días", "+2 días por bloque de 5 años"],
        ],
      },
    },
    {
      id: "hoja-parametros-fuentes-oficiales",
      titulo: "Hoja de parámetros con fuentes oficiales",
      esPasoHowTo: true,
      resumenHowTo:
        "Centraliza la UMA vigente, el salario mínimo 2027 y los porcentajes legales en una hoja dedicada.",
      parrafos: [
        "Para arrancar enero 2027 sin rehacer tus fórmulas, separa los valores cambiantes en la hoja `Parametros`: salario mínimo general 2027 fijado por CONASAMI en $348.12 MXN diarios ($462.91 MXN en la Zona Libre de la Frontera Norte, vigente desde el 1 de enero de 2027), porcentaje mínimo de prima vacacional de 25 % (art. 80 LFT) y el valor de la UMA.",
        "Importante sobre la UMA al arranque de 2027: el INEGI publica la nueva UMA anual en enero y entra en vigor el 1 de febrero de 2027. Durante todo enero de 2027 sigue vigente la UMA 2026 ($117.31 MXN diarios), por lo que 15 UMA equivalen a $1,759.65 MXN hasta que actualices esa única celda en febrero.",
      ],
      codigos: [
        {
          titulo: "Fórmula para obtener días de vacaciones según años cumplidos con BUSCARV aproximado",
          lenguaje: "excel",
          codigo: `=BUSCARV(C2; Parametros!$A$5:$B$15; 2; VERDADERO)`,
          codigoEn: `=VLOOKUP(C2, Parametros!$A$5:$B$15, 2, TRUE)`,
          nota: "C2 = años de antigüedad en el período; Parametros!A5:B15 contiene los límites inferiores (1, 2, 3, 4, 5, 6, 11, 16, 21, 26, 31) y los días.",
        },
      ],
    },
    {
      id: "como-calcular-vacaciones-proporcionales",
      titulo: "Cómo calcular vacaciones proporcionales",
      esPasoHowTo: true,
      resumenHowTo:
        "Prorratea los días del año en curso entre 365 cuando el colaborador no cumple el aniversario completo.",
      parrafos: [
        "Cuando un empleado termina su relación laboral antes de cumplir un nuevo año de servicios, el artículo 79 de la LFT establece que tiene derecho a una remuneración proporcionada al tiempo de servicios prestados.",
        "La fórmula práctica en Excel multiplica los días que le corresponderían en el año laboral en curso por la fracción de días trabajados desde su último aniversario hasta la fecha de baja (dividido entre 365, o 366 en año bisiesto). Por ejemplo, un trabajador en su segundo año (14 días base) que laboró 180 días desde su aniversario acumula `14 * (180 / 365) = 6.90` días proporcionales.",
      ],
      codigos: [
        {
          titulo: "Días proporcionales de vacaciones desde el último aniversario",
          lenguaje: "excel",
          codigo: `=REDONDEAR(D2 * ((F2 - E2 + 1) / 365); 2)`,
          codigoEn: `=ROUND(D2 * ((F2 - E2 + 1) / 365), 2)`,
          nota: "D2 = días anuales correspondientes al año en curso; E2 = fecha último aniversario; F2 = fecha de corte o baja.",
        },
      ],
    },
    {
      id: "prima-vacacional-tratamiento-fiscal",
      titulo: "Prima vacacional (25 % mínimo) y su tratamiento fiscal",
      esPasoHowTo: true,
      resumenHowTo:
        "Calcula el 25 % sobre el importe de vacaciones y separa los 15 UMA exentos de ISR.",
      parrafos: [
        "El artículo 80 de la LFT dispone que los trabajadores tienen derecho a una prima no menor del 25 % sobre los salarios que les correspondan durante el período de vacaciones. Multiplicas `(Días de vacaciones × Salario Diario) × 25 %`.",
        "En materia de ISR, la fracción XIV del artículo 93 de la Ley del ISR exenta la prima vacacional hasta por el equivalente a 15 veces la UMA vigente ($1,759.65 MXN con la UMA 2026 de $117.31, mientras INEGI publica la de 2027 en enero). Únicamente el excedente sobre 15 UMA se suma a la base gravable para retención de ISR.",
      ],
      codigos: [
        {
          titulo: "Cálculo de Prima Vacacional, parte exenta (15 UMA) y parte gravada para ISR",
          lenguaje: "excel",
          codigo: `=REDONDEAR((G2 * H2) * Parametros!$B$2; 2)
=MIN(I2; 15 * Parametros!$B$3)
=MAX(0; I2 - J2)`,
          codigoEn: `=ROUND((G2 * H2) * Parametros!$B$2, 2)
=MIN(I2, 15 * Parametros!$B$3)
=MAX(0, I2 - J2)`,
          nota: "G2 = días de vacaciones, H2 = salario diario, B2 = 25 %, B3 = UMA diaria vigente, I2 = prima total, J2 = exento.",
        },
      ],
    },
    {
      id: "pago-vacaciones-en-finiquito",
      titulo: "Pago de vacaciones en finiquito",
      esPasoHowTo: false,
      parrafos: [
        "Al calcular una salida laboral, nunca debes omitir dos conceptos distintos: los días de vacaciones devengados de años anteriores que no se disfrutaron y los días proporcionales del último año incompleto, ambos con su respectiva prima vacacional del 25 %.",
        "Puedes integrar estas celdas directamente en nuestra guía de [finiquito y liquidación en Excel México](/mx/guias/finiquito-liquidacion-excel), junto con el cálculo proporcional de [aguinaldo en Excel](/mx/guias/plantilla-aguinaldo-excel) y la retención en la [tabla ISR 2026 en Excel](/mx/guias/tabla-isr-2026-excel).",
      ],
    },
    {
      id: "descarga-la-plantilla-xlsx",
      titulo: "Descarga la plantilla (.xlsx)",
      esPasoHowTo: false,
      parrafos: [
        "Usa el formulario inferior para descargar gratis la plantilla con la hoja `Parametros`, tabla oficial art. 76 LFT, cálculo de días proporcionales y separación automática de prima exenta y gravada.",
        "Si además quieres automatizar tus reportes de RR. HH., nómina o finanzas desde cero con profesor en vivo, revisa nuestro [curso de Excel en México](/mx/cursos/excel) con clase gratis y 3 cuotas sin interés.",
      ],
    },
    {
      id: "si-algo-no-funciona",
      titulo: "Si algo no funciona",
      esPasoHowTo: false,
      parrafos: [
        "Si al pegar la fórmula Excel devuelve `#¿NOMBRE?`, verifica el idioma de tu programa: usa `BUSCARV` y `REDONDEAR` en español con `;`, o `VLOOKUP` y `ROUND` en inglés con `,`. Si devuelve `#N/A`, asegúrate de que la antigüedad ingresada en `C2` sea un número mayor o igual a `1` (o usa `SI(C2<1;12;BUSCARV(...))` para el año 1 en curso).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Calcular la prima vacacional con Salario Diario Integrado (SDI) en vez de salario cuota diaria",
      causa: "Confundir la base de cotización del IMSS con la base de pago de prestaciones de la LFT.",
      solucion: "Para vacaciones y prima vacacional se utiliza el salario diario nominal (cuota diaria) o salario ordinario pactado.",
    },
    {
      error: "Gravar el 100 % de la prima vacacional en la retención de ISR",
      causa: "Olvidar aplicar la exención de 15 UMA del art. 93 fracción XIV de la LISR.",
      solucion: "Aplica =MIN(Prima; 15*UMA) para separar automáticamente el monto exento antes de sumar a la base de ISR.",
    },
    {
      error: "Confundir días hábiles de vacaciones con días calendario al contar el descanso",
      causa: "Descontar domingos o días de descanso semanal obligatorio del saldo de vacaciones LFT.",
      solucion: "Los días del art. 76 LFT corresponden a días laborables del trabajador.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de vacaciones y prima vacacional 2027 en Excel (LFT)",
    descripcion:
      "Descarga el archivo CSV/Excel con la tabla de Vacaciones Dignas (art. 76), prorrateo de días y cálculo de prima vacacional exenta y gravada.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.vacacionesPrimaMx2027,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Cuántos días de vacaciones corresponden en México en 2027?",
      a: "Desde la reforma de Vacaciones Dignas (art. 76 LFT), corresponden 12 días en el primer año, 14 en el segundo, 16 en el tercero, 18 en el cuarto, 20 en el quinto y +2 días por cada cinco años adicionales.",
    },
    {
      q: "¿Cuánto es la prima vacacional mínima por ley?",
      a: "El artículo 80 de la LFT establece una prima vacacional mínima del 25 % sobre los salarios correspondientes a los días de vacaciones.",
    },
    {
      q: "¿La prima vacacional paga ISR?",
      a: "Está exenta de ISR hasta por 15 veces la UMA vigente (art. 93 XIV LISR); solo el monto que exceda ese límite paga impuesto.",
    },
    {
      q: "¿Qué pasa con las vacaciones si renuncio antes de cumplir el año?",
      a: "Tienes derecho al pago de las vacaciones proporcionales al tiempo trabajado y su 25 % de prima vacacional dentro de tu finiquito.",
    },
  ],
  relacionadas: [
    "finiquito-liquidacion-excel",
    "plantilla-aguinaldo-excel",
    "tabla-isr-2026-excel",
  ],
  enlacesExternos: [
    {
      label: "Ley Federal del Trabajo (artículos 76, 79 y 80)",
      url: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf",
      fuente: "Cámara de Diputados México",
    },
    {
      label: "Valor oficial de la UMA — INEGI",
      url: "https://www.inegi.org.mx/temas/uma/",
      fuente: "INEGI",
    },
  ],
  enlacesInternosExtra: [
    { label: "Finiquito y liquidación en Excel (México)", href: "/mx/guias/finiquito-liquidacion-excel" },
    { label: "Plantilla de aguinaldo en Excel", href: "/mx/guias/plantilla-aguinaldo-excel" },
    { label: "Curso de Excel en vivo en México", href: "/mx/cursos/excel" },
  ],
};

export default guia;
