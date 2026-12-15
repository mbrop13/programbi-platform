import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "vacaciones-feriado-legal-excel-chile",
  title: "Vacaciones y feriado legal en Excel Chile (plantilla)",
  meta: "Calcula días de vacaciones, feriado progresivo y su pago en Excel según el Código del Trabajo de Chile. Plantilla gratis y fórmulas paso a paso.",
  h1: "Cómo calcular vacaciones y feriado legal en Excel (Chile)",
  subtitle:
    "Arma una planilla parametrizada en Excel según los artículos 67 a 73 del Código del Trabajo: 15 días hábiles base, cálculo con DIAS.LAB.INTL (excluyendo sábados, domingos y feriados), feriado progresivo, remuneración íntegra y vacaciones proporcionales.",
  keywordPrincipal: "como calcular vacaciones en excel chile",
  keywords: [
    "como calcular vacaciones en excel chile",
    "feriado legal excel chile",
    "feriado progresivo excel",
    "dias.lab.intl vacaciones chile",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-15",
  published: "2026-12-15",
  fuentesConsultadas: "2026-12-15",
  totalTimeIso: "PT25M",
  en30Segundos: {
    queLogras:
      "Un libro de Excel con hojas Vacaciones, Parametros y Feriados_Chile que calcula días hábiles disponibles, feriado progresivo, fecha de regreso y pago íntegro sin fórmulas manuales.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "25 minutos",
    bullets: [
      "15 días hábiles de feriado legal base por año trabajado (20 días en Magallanes, Aysén y Palena).",
      "Sábado siempre inhábil (Art. 69): conteo exacto con DIAS.LAB.INTL.",
      "Feriado progresivo: +1 día hábil cada 3 años sobre 10 años de servicio (máx. 10 años previos).",
      "Remuneración íntegra (sueldo fijo o promedio últimos 3 meses variables) y saldo proporcional.",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Código del Trabajo", resumen: "Reglas de los arts. 67 a 73.", anchorId: "codigo-trabajo-feriado", icono: "shield" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Centraliza días base, progresivo y feriados.", anchorId: "hoja-parametros-vacaciones", icono: "database" },
    { numero: 3, titulo: "Días hábiles", resumen: "Usa DIAS.LAB.INTL con sábado inhábil.", anchorId: "dias-habiles-dias-lab-intl", icono: "calendar" },
    { numero: 4, titulo: "Feriado progresivo", resumen: "Calcula días adicionales por antigüedad.", anchorId: "feriado-progresivo-excel", icono: "code" },
    { numero: 5, titulo: "Pago íntegro", resumen: "Sueldo fijo vs. promedio variable 3 meses.", anchorId: "pago-vacaciones-remuneracion", icono: "table" },
    { numero: 6, titulo: "Saldo finiquito", resumen: "Conecta vacaciones proporcionales al cierre.", anchorId: "vacaciones-proporcionales-finiquito", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Fecha de ingreso, años cotizados previos (si aplica feriado progresivo) y listado de feriados legales.",
      "Remuneración mensual fija o últimos 3 meses de variables para calcular remuneración íntegra.",
    ],
    compatibilidadMacWeb:
      "DIA.LAB.INTL y DIAS.LAB.INTL (WORKDAY.INTL y NETWORKDAYS.INTL en inglés) funcionan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel. Verifica casos especiales (jornadas excepcionales o contratos colectivos) en la Dirección del Trabajo (dt.gob.cl).",
  },
  herramientasHowTo: ["Microsoft Excel", "Código del Trabajo (BCN)", "Dirección del Trabajo (dt.gob.cl)"],
  insumosHowTo: ["Fecha de ingreso y años previos acreditados", "Calendario de feriados legales de Chile"],
  secciones: [
    {
      id: "codigo-trabajo-feriado",
      titulo: "1. Qué dice el Código del Trabajo sobre feriado legal y feriado progresivo",
      esPasoHowTo: true,
      resumenHowTo: "Revisa los artículos 67, 68, 69, 70, 71 y 73 del Código del Trabajo antes de modelar las celdas.",
      parrafos: [
        `El artículo 67 del Código del Trabajo otorga ${PARAMETROS_CL.feriadoAnualDias.valor} días hábiles de feriado anual remunerado tras cumplir más de un año de servicio (${PARAMETROS_CL.feriadoExtremoSurDias.valor} días hábiles en Magallanes, Aysén y Provincia de Palena).`,
        `Según el artículo 69, el día sábado se considera siempre inhábil para efectos del feriado, incluso si la jornada habitual incluye los sábados. El artículo 68 agrega el feriado progresivo: desde ${PARAMETROS_CL.feriadoProgresivoBaseAnios.valor} años de trabajo (continuos o discontinuos, con máximo 10 años de empleadores anteriores), se suma 1 día hábil adicional cada ${PARAMETROS_CL.feriadoProgresivoCadaAnios.valor} nuevos años trabajados.`,
      ],
      tabla: {
        caption: "Resumen normativo de feriado legal en Chile (Código del Trabajo)",
        encabezados: ["Concepto", "Artículo", "Regla general"],
        filas: [
          ["Feriado legal básico", "Art. 67", "15 días hábiles al año (20 en extremo sur)"],
          ["Feriado progresivo", "Art. 68", "1 día adicional cada 3 años sobre base de 10 años"],
          ["Día sábado", "Art. 69", "Siempre inhábil para el conteo del feriado"],
          ["Acumulación", "Art. 70", "Máximo 2 períodos consecutivos"],
          ["Remuneración íntegra", "Art. 71", "Sueldo fijo o promedio últimos 3 meses si es variable"],
          ["Compensación al cese", "Art. 73", "Prohibida en dinero vigente; obligatoria en finiquito"],
        ],
      },
    },
    {
      id: "hoja-parametros-vacaciones",
      titulo: "2. Crea la hoja Parametros con la fuente oficial",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza los días base (15), regla progresiva (10 y 3 años) y la tabla de feriados legales.",
      parrafos: [
        "Crea una hoja `Parametros` con los valores legales vigentes y sus URLs oficiales (`bcn.cl` y `dt.gob.cl`), y una hoja `Feriados_Chile` con las fechas de feriados legales del año para pasarlas como rango de exclusión.",
        "Esta misma estructura parametrizada se integra directamente con nuestra guía de [liquidación de sueldo en Excel Chile](/guias/liquidacion-de-sueldo-en-excel-chile).",
      ],
    },
    {
      id: "dias-habiles-dias-lab-intl",
      titulo: "3. Cuenta los días hábiles con DIAS.LAB.INTL (sábados y feriados)",
      esPasoHowTo: true,
      resumenHowTo: "Calcula la fecha de regreso y los días corridos reales usando DIA.LAB.INTL con parámetro fin de semana 1 (sábado y domingo).",
      parrafos: [
        "En Excel, el código de fin de semana `1` indica que sábado y domingo son inhábiles (exactamente lo que ordena el Art. 69). Por ejemplo, si un trabajador inicia 10 días hábiles el lunes 11 de enero de 2027 sin feriados intermedios, su último día de vacaciones es el viernes 22 y regresa el lunes 25 (14 días corridos).",
      ],
      codigos: [
        {
          titulo: "Último día de vacaciones y fecha de retorno",
          lenguaje: "excel",
          codigo: `// Último día hábil de descanso (B4 = inicio, B5 = días hábiles)
=DIA.LAB.INTL(B4; B5 - 1; 1; Feriados_Chile!$A$2:$A$20)

// Fecha de regreso al trabajo
=DIA.LAB.INTL(B16; 1; 1; Feriados_Chile!$A$2:$A$20)`,
          codigoEn: `=WORKDAY.INTL(B4, B5 - 1, 1, Feriados_Chile!$A$2:$A$20)
=WORKDAY.INTL(B16, 1, 1, Feriados_Chile!$A$2:$A$20)`,
          nota: "El argumento `1` excluye sábado y domingo; el cuarto argumento excluye los feriados de la hoja Feriados_Chile.",
        },
      ],
    },
    {
      id: "feriado-progresivo-excel",
      titulo: "4. Calcula el feriado progresivo por años de servicio",
      esPasoHowTo: true,
      resumenHowTo: "Suma hasta 10 años de empleadores anteriores más los años en la empresa actual y divide el excedente sobre 10 en bloques de 3 años.",
      parrafos: [
        "Si un trabajador acredita 2 años con empleadores anteriores y lleva 11 años en la empresa actual (13 años totales), supera los 10 años base en 3 años completos: le corresponde 1 día adicional de feriado progresivo (16 días hábiles anuales).",
      ],
      codigos: [
        {
          titulo: "Días adicionales de feriado progresivo",
          lenguaje: "excel",
          codigo: `=MAX(0; ENTERO((MIN(B6; Parametros!B4) + B10 - Parametros!B4) / Parametros!B5))`,
          codigoEn: `=MAX(0, INT((MIN(B6, Parametros!B4) + B10 - Parametros!B4) / Parametros!B5))`,
          nota: "B6 = años previos (tope 10), B10 = años en empresa actual, Parametros!B4 = 10, Parametros!B5 = 3.",
        },
      ],
    },
    {
      id: "pago-vacaciones-remuneracion",
      titulo: "5. Pago de vacaciones: remuneración íntegra y sueldo variable",
      esPasoHowTo: true,
      resumenHowTo: "Usa el sueldo mensual ordinario en remuneración fija o el promedio de los últimos 3 meses en remuneración variable.",
      parrafos: [
        "Durante las vacaciones el trabajador percibe remuneración íntegra (Art. 71): si tiene sueldo fijo de $1.400.000, mantiene ese sueldo; si tiene comisiones o tratos, se promedian los últimos 3 meses trabajados. Para estimar el equivalente monetario de los días corridos de descanso se multiplica `Días_Corridos * (Remuneración_Integra / 30)`.",
      ],
    },
    {
      id: "vacaciones-proporcionales-finiquito",
      titulo: "6. Vacaciones proporcionales y saldo en el finiquito",
      esPasoHowTo: true,
      resumenHowTo: "Determina los días devengados a razón de 1,25 días hábiles por mes y enlaza el saldo con la guía de finiquito.",
      parrafos: [
        "Al término del contrato (Art. 73), los días pendientes se devengan a razón de 1,25 días hábiles por mes trabajado (15 / 12) más la proporción de días del mes incompleto. Puedes llevar ese saldo directamente a nuestra guía para [calcular un finiquito en Chile en Excel](/guias/calcular-finiquito-chile-excel). Si quieres dominar estas fórmulas en profundidad, revisa el [curso de Excel en vivo](/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Contar los sábados como días hábiles de vacaciones",
      causa: "Usar días corridos o un fin de semana distinto en DIAS.LAB.INTL.",
      solucion: "Usa siempre código de fin de semana `1` (sábado y domingo inhábiles) conforme al Art. 69.",
    },
    {
      error: "Sumar más de 10 años de empleadores anteriores en el feriado progresivo",
      causa: "No aplicar `MIN(Años_Previos; 10)` antes de sumar la antigüedad actual.",
      solucion: "Limita los años previos con `MIN(B6; 10)` según el Art. 68.",
    },
    {
      error: "Pagar vacaciones en dinero mientras el contrato está vigente",
      causa: "Confundir feriado legal básico (irrenunciable) con feriado progresivo.",
      solucion: "Solo el exceso sobre 15 días hábiles (progresivo) puede negociarse en dinero; el feriado base solo se compensa en finiquito.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Vacaciones y Feriado Legal en Excel (Chile)",
    descripcion:
      "Libro con hojas Vacaciones, Parametros y Feriados_Chile para calcular días disponibles, feriado progresivo, fecha de retorno y remuneración íntegra.",
  },
  plantillaVistaPrevia: {
    hoja: "Vacaciones",
    otrasHojas: ["Parametros", "Feriados_Chile"],
    filas: [
      ["B4", "Inicio de vacaciones", "2027-01-11", "dato"],
      ["B5", "Días hábiles a tomar", "10", "dato"],
      ["B12", "Feriado progresivo (días)", "1", "calculo"],
      ["B17", "Fecha de regreso", "2027-01-25", "calculo"],
      ["B20", "Equivalente remuneración", "$653.333", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.vacacionesFeriadoLegalCl,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Cuántos días de vacaciones me corresponden en Chile?",
      a: "Según el artículo 67 del Código del Trabajo, todo trabajador con más de un año de servicio tiene derecho a 15 días hábiles de feriado anual remunerado (20 días hábiles en Magallanes, Aysén y Provincia de Palena).",
    },
    {
      q: "¿Qué es el feriado progresivo y cuándo se cobra?",
      a: "Conforme al artículo 68, al cumplir 10 años de trabajo (con hasta 10 años de empleadores anteriores acreditados) sumas 1 día hábil adicional cada 3 nuevos años trabajados. Solo esos días adicionales sobre 15 pueden negociarse en dinero.",
    },
    {
      q: "¿El sábado cuenta como día de vacaciones?",
      a: "No. El artículo 69 dispone que para efectos del feriado el sábado se considera siempre inhábil, aunque trabajes de lunes a sábado.",
    },
    {
      q: "¿Cómo se pagan las vacaciones si mi sueldo es variable?",
      a: "El artículo 71 establece que en remuneraciones variables (comisiones, tratos) la remuneración íntegra equivale al promedio de lo ganado en los últimos tres meses trabajados.",
    },
    {
      q: "¿Se pueden acumular o pagar las vacaciones en dinero?",
      a: "Se pueden acumular hasta por dos períodos consecutivos (Art. 70). El feriado básico no puede compensarse en dinero vigente el contrato; solo se paga al término en el finiquito (Art. 73).",
    },
  ],
  relacionadas: [
    "calcular-finiquito-chile-excel",
    "liquidacion-de-sueldo-en-excel-chile",
    "control-de-horas-en-excel",
  ],
  enlacesExternos: [
    {
      label: "Código del Trabajo (Arts. 67 a 73) — BCN",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=207436",
      fuente: "BCN Chile",
    },
    {
      label: "Dirección del Trabajo — Feriado anual y progresivo",
      url: "https://www.dt.gob.cl",
      fuente: "Dirección del Trabajo",
    },
  ],
};

export default guia;
