import { PARAMETROS_UY } from "@/config/parametros-temporada/uy";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "salario-vacacional-excel-uruguay",
  pais: "uy",
  title: "Salario vacacional en Excel Uruguay (plantilla gratis)",
  meta: "Calcula la licencia, el salario vacacional y la licencia generada en Excel con la normativa de Uruguay. Plantilla gratis y fórmulas paso a paso.",
  h1: "Cómo calcular el salario vacacional y la licencia en Excel (Uruguay)",
  subtitle:
    "Construye una planilla en Excel según la Ley 12.590 (licencia anual y días por antigüedad) y la Ley 16.101 (salario vacacional equivalente al 100 % del jornal líquido), descontando aportes personales BPS, FONASA y FRL.",
  keywordPrincipal: "salario vacacional excel uruguay",
  keywords: [
    "salario vacacional excel uruguay",
    "calcular licencia anual uruguay excel",
    "ley 16101 salario vacacional",
    "plantilla salario vacacional uruguay",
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
      "Una plantilla de Excel con hojas Salario_Vacacional y Parametros que determina los días de licencia por antigüedad, el jornal líquido y el salario vacacional a cobrar antes de salir.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "25 minutos",
    bullets: [
      "20 días hábiles base de licencia anual (Ley 12.590) + días adicionales por antigüedad.",
      "Jornal líquido descontando Montepío (15 %), FONASA y FRL (0,1 %).",
      "Salario vacacional = 100 % del jornal líquido por día de licencia (Ley 16.101).",
      "Cálculo de licencia generada y no gozada al egreso.",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Días de licencia", resumen: "20 días base + progresión por antigüedad.", anchorId: "dias-licencia-antiguedad", icono: "calendar" },
    { numero: 2, titulo: "Salario vacacional", resumen: "Regla de la Ley 16.101 y pago previo.", anchorId: "que-es-salario-vacacional", icono: "shield" },
    { numero: 3, titulo: "Hoja Parametros", resumen: "Aportes BPS, FONASA y FRL vigentes.", anchorId: "hoja-parametros-uruguay", icono: "database" },
    { numero: 4, titulo: "Líquido y vacacional", resumen: "Fórmulas paso a paso con ejemplo en $U.", anchorId: "calcula-liquido-salario-vacacional", icono: "code" },
    { numero: 5, titulo: "Egreso y no gozada", resumen: "Licencia generada en el finiquito.", anchorId: "licencia-generada-no-gozada", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Sueldo nominal mensual en pesos uruguayos ($U) y años de antigüedad en la empresa.",
      "Tasa de FONASA aplicable según situación familiar (3 %, 4,5 %, 6 % u 8 % según BPS).",
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (SI, ENTERO, REDONDEAR) operan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel. Verifica particularidades de IRPF o convenios de Consejo de Salarios en MTSS y BPS.",
  },
  herramientasHowTo: ["Microsoft Excel", "IMPO (Leyes 12.590 y 16.101)", "BPS y MTSS Uruguay"],
  insumosHowTo: ["Sueldo nominal mensual", "Antigüedad y tasa personal de FONASA"],
  secciones: [
    {
      id: "dias-licencia-antiguedad",
      titulo: "1. Días de licencia por antigüedad",
      esPasoHowTo: true,
      resumenHowTo: "Calcula 20 días base más 1 día adicional al cumplir 5 años y 1 día más cada 4 años subsiguientes.",
      parrafos: [
        `La Ley 12.590 otorga ${PARAMETROS_UY.licenciaBaseDias.valor} días de licencia anual remunerada tras completar un año de trabajo. A partir de los ${PARAMETROS_UY.antiguedadPrimerExtraAnios.valor} años de antigüedad en la misma empresa se suma 1 día complementario, y luego 1 día adicional cada ${PARAMETROS_UY.antiguedadCadaAnios.valor} años (sin tope).`,
      ],
      tabla: {
        caption: "Progresión de días de licencia anual — Ley 12.590",
        encabezados: ["Antigüedad en la empresa", "Días de licencia anual"],
        filas: [
          ["1 a 4 años", "20 días"],
          ["5 a 7 años", "21 días"],
          ["8 a 11 años", "22 días"],
          ["12 a 15 años", "23 días"],
          ["16 a 19 años", "24 días"],
        ],
      },
    },
    {
      id: "que-es-salario-vacacional",
      titulo: "2. Qué es el salario vacacional y cómo se paga",
      esPasoHowTo: true,
      resumenHowTo: "Aplica la Ley 16.101: 100 % del jornal líquido de vacaciones abonado antes de iniciar la licencia.",
      parrafos: [
        "La Ley 16.101 establece que el salario vacacional equivale al 100 % del jornal líquido de vacaciones por cada día de licencia, y debe abonarse antes del inicio efectivo del descanso. Esta partida está exenta de aportes a la seguridad social (BPS, FONASA y FRL), aunque sí se computa para el IRPF. Para calcular los descuentos mensuales previos revisa la [liquidación de sueldo en Uruguay en Excel](/uy/guias/liquidacion-de-sueldo-excel-uruguay).",
      ],
    },
    {
      id: "hoja-parametros-uruguay",
      titulo: "3. Hoja Parametros con aportes y fuentes oficiales",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza Montepío (15 %), FRL (0,1 %) y la regla de días de licencia en la hoja Parametros.",
      parrafos: [
        `En la hoja \`Parametros\` guarda los porcentajes oficiales de BPS: Montepío jubilatorio \`${(PARAMETROS_UY.montepioPersonal.valor * 100).toFixed(0)} %\`, FRL \`${(PARAMETROS_UY.frlPersonal.valor * 100).toFixed(1)} %\` y deja la tasa de FONASA como celda editable (por ejemplo \`4,5 %\`) para ajustarla según hijos o cónyuge a cargo.`,
      ],
    },
    {
      id: "calcula-liquido-salario-vacacional",
      titulo: "4. Calcula el líquido de la licencia y el salario vacacional",
      esPasoHowTo: true,
      resumenHowTo: "Obtén el jornal nominal (/ 30), descuenta los aportes personales y multiplica por los días de licencia.",
      parrafos: [
        "Ejemplo práctico: con un sueldo nominal de `$U 60.000`, 6 años de antigüedad (21 días) y FONASA `4,5 %`, los aportes personales suman `19,6 %` (15 % + 4,5 % + 0,1 %). El jornal nominal es `$U 2.000` (`60.000 / 30`), el jornal líquido es `$U 1.608` y el salario vacacional total alcanza `$U 33.768`.",
      ],
      codigos: [
        {
          titulo: "Días por antigüedad y salario vacacional",
          lenguaje: "excel",
          codigo: `// Días de licencia (B3 = años de antigüedad)
=Parametros!B2 + SI(B3 >= Parametros!B3; 1 + ENTERO((B3 - Parametros!B3) / Parametros!B4); 0)

// Salario vacacional líquido (B6 = días, B9 = jornal líquido)
=REDONDEAR(B6 * B9; 0)`,
          codigoEn: `=Parametros!B2 + IF(B3 >= Parametros!B3, 1 + INT((B3 - Parametros!B3) / Parametros!B4), 0)
=ROUND(B6 * B9, 0)`,
        },
      ],
    },
    {
      id: "licencia-generada-no-gozada",
      titulo: "5. Licencia generada y no gozada en el egreso",
      esPasoHowTo: true,
      resumenHowTo: "Calcula los días generados proporcionales al cese y su equivalente en el finiquito.",
      parrafos: [
        "Al finalizar la relación laboral corresponde liquidar la licencia generada y no gozada (`1,66` días por mes trabajado sobre base 20 días anuales) junto con su respectivo salario vacacional proporcional. Si querés automatizar estas planillas, revisá nuestra [guía del curso de Excel en Uruguay](/uy/guias/curso-excel-uruguay) y el [curso de Excel en vivo](/uy/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Aplicar aportes jubilatorios (15 %) sobre el monto del salario vacacional",
      causa: "Tratar el salario vacacional como sueldo nominal común.",
      solucion: "Los aportes se descuentan para hallar el jornal líquido; el salario vacacional resultante está exento de BPS/FONASA/FRL.",
    },
    {
      error: "Sumar 1 día de antigüedad recién a los 4 años en vez de los 5",
      causa: "Aplicar la cadencia de 4 años desde el año cero.",
      solucion: "La Ley 12.590 otorga el primer día adicional al cumplir 5 años, y luego 1 cada 4 años (5, 8, 12, 16...).",
    },
    {
      error: "Olvidar ajustar la tasa de FONASA según situación familiar",
      causa: "Dejar fijo 4,5 % para todos los empleados.",
      solucion: "Mantén FONASA como celda amarilla editable (3 %, 4,5 %, 6 % u 8 %).",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Salario Vacacional Uruguay en Excel (.xlsx)",
    descripcion:
      "Planilla con hojas Salario_Vacacional y Parametros para calcular días por antigüedad (Ley 12.590), jornal líquido y salario vacacional (Ley 16.101).",
  },
  plantillaVistaPrevia: {
    hoja: "Salario_Vacacional",
    otrasHojas: ["Parametros"],
    filas: [
      ["B2", "Sueldo nominal mensual", "$U 60.000", "dato"],
      ["B3", "Años de antigüedad", "6", "dato"],
      ["B6", "Días de licencia anual", "21", "calculo"],
      ["B9", "Jornal líquido de licencia", "$U 1.608", "calculo"],
      ["B10", "Salario vacacional (100 %)", "$U 33.768", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.salarioVacacionalUy,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Cuántos días de licencia me corresponden en Uruguay?",
      a: "Según la Ley 12.590 corresponden 20 días de licencia anual al completar el año, más 1 día adicional al cumplir 5 años de antigüedad y 1 día extra cada 4 años adicionales.",
    },
    {
      q: "¿Qué es el salario vacacional y cuánto es?",
      a: "Es una partida creada por la Ley 16.101 para facilitar el goce de la licencia y equivale al 100 % del jornal líquido de vacaciones por cada día de licencia.",
    },
    {
      q: "¿Cuándo se paga el salario vacacional?",
      a: "Debe pagarse obligatoriamente antes del inicio efectivo de la licencia.",
    },
    {
      q: "¿El salario vacacional paga aportes?",
      a: "Está exento de aportes personales y patronales a la seguridad social (BPS, FONASA y FRL), aunque sí se considera para el cálculo de IRPF.",
    },
    {
      q: "¿Qué pasa con la licencia no gozada si me voy de la empresa?",
      a: "Debe liquidarse en el egreso de forma proporcional al tiempo trabajado en el año, junto con el salario vacacional correspondiente.",
    },
  ],
  relacionadas: [
    "calcular-vacaciones-excel-argentina",
    "vacaciones-feriado-legal-excel-chile",
    "liquidacion-de-sueldo-en-excel-chile",
  ],
  enlacesExternos: [
    {
      label: "Ley 12.590 (Licencia anual) — IMPO Uruguay",
      url: "https://www.impo.com.uy/bases/leyes/12590-1958",
      fuente: "IMPO Uruguay",
    },
    {
      label: "Ley 16.101 (Salario vacacional) — IMPO Uruguay",
      url: "https://www.impo.com.uy/bases/leyes/16101-1989",
      fuente: "IMPO Uruguay",
    },
    {
      label: "Ministerio de Trabajo y Seguridad Social (MTSS)",
      url: "https://www.gub.uy/ministerio-trabajo-seguridad-social",
      fuente: "MTSS Uruguay",
    },
    {
      label: "Banco de Previsión Social (BPS) — Aportes",
      url: "https://www.bps.gub.uy",
      fuente: "BPS Uruguay",
    },
  ],
};

export default guia;
