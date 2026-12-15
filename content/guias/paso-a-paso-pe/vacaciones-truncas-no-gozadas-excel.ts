import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "vacaciones-truncas-no-gozadas-excel",
  pais: "pe",
  title: "Vacaciones truncas y no gozadas en Excel (Perú)",
  meta: "Calcula vacaciones truncas, no gozadas e indemnización vacacional en Excel con la norma peruana. Plantilla gratis, fórmulas y ejemplos.",
  h1: "Cómo calcular vacaciones truncas y no gozadas en Excel (Perú)",
  subtitle:
    "Aprende a diferenciar y calcular en Excel las vacaciones truncas (por meses y días laborados), vacaciones vencidas no gozadas y la triple vacacional del art. 23 del D.Leg. 713, comparando Régimen General (30 días), MYPE (15 días) y CAS (30 días).",
  keywordPrincipal: "vacaciones truncas y no gozadas excel peru",
  keywords: [
    "vacaciones truncas y no gozadas excel peru",
    "calculo vacaciones truncas excel peru",
    "indemnizacion vacacional triple pago excel",
    "plantilla vacaciones truncas mype cas peru",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Calcular en Excel el monto exacto de vacaciones truncas, vacaciones vencidas no gozadas y la indemnización vacacional (triple remuneración) para trabajadores de régimen general, MYPE o CAS en Perú.",
    herramienta: "Microsoft Excel / Google Sheets + D.Leg. 713",
    tiempo: "30 minutos",
    bullets: [
      "Remuneración computable (incluye Asignación Familiar de S/ 123 si corresponde)",
      "Fecha de ingreso y fecha de cese o récord vacacional pendiente",
      "Fórmulas listas para Régimen General (30 d), MYPE (15 d) y CAS (30 d)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Conceptos", resumen: "Truncas, vencidas y no gozadas.", anchorId: "que-son-truncas-vencidas-no-gozadas", icono: "layers" },
    { numero: 2, titulo: "Regímenes", resumen: "General (30 d), MYPE (15 d) y CAS.", anchorId: "regimen-general-mype-cas", icono: "table" },
    { numero: 3, titulo: "Fórmula truncas", resumen: "Dozavos, treintavos y ejemplo en soles.", anchorId: "formula-vacaciones-truncas-ejemplo", icono: "code" },
    { numero: 4, titulo: "Triple pago", resumen: "Cuándo aplica la indemnización art. 23.", anchorId: "indemnizacion-vacacional-triple-pago", icono: "shield" },
    { numero: 5, titulo: "Planilla Excel", resumen: "Integración con liquidación total.", anchorId: "hoja-excel-paso-a-paso", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft Excel 2016+ / Microsoft 365 / Google Sheets",
    lista: [
      "Remuneración computable y régimen laboral del trabajador",
      "Meses y días truncos más períodos vencidos no gozados",
    ],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "que-son-truncas-vencidas-no-gozadas",
      titulo: "Qué son vacaciones truncas, vencidas y no gozadas",
      esPasoHowTo: false,
      parrafos: [
        "En la legislación laboral peruana (Decreto Legislativo N.° 713), al terminar el vínculo laboral suelen mezclarse tres conceptos distintos en la liquidación de beneficios sociales:",
        "1) Vacaciones truncas: se pagan cuando el trabajador cesa antes de cumplir un nuevo año completo de servicios (siempre que haya superado al menos 1 mes de labor en el régimen general). Se calculan proporcionalmente en dozavos y treintavos.",
        "2) Vacaciones vencidas (adquiridas y no gozadas): corresponden a un año completo ya cumplido cuyo descanso físico aún no se disfrutó al momento del cese; se pagan como una remuneración vacacional completa pendiente.",
        "3) Indemnización vacacional: sanción económica cuando el trabajador cumplió el año de servicios y además transcurrió todo el año siguiente sin que la empresa le otorgara el descanso físico.",
      ],
    },
    {
      id: "regimen-general-mype-cas",
      titulo: "Régimen general, MYPE y CAS: diferencias",
      esPasoHowTo: false,
      parrafos: [
        "Antes de escribir la fórmula en Excel debes identificar el régimen del trabajador, ya que cambia los días de descanso anual (y por tanto el factor de cálculo):",
        "Como referencia vigente al 11 de diciembre de 2026, la Remuneración Mínima Vital (RMV) en Perú es de S/ 1.230 desde el 1 de octubre de 2026 (D.S. 015-2026-TR, con segundo tramo de S/ 1.300 previsto para 2027), por lo que la Asignación Familiar (10 % de la RMV) equivale a S/ 123 cuando aplica.",
        "Ejemplo numérico con el mismo trabajador (S/ 2.400 computable, 6 meses truncos): en Régimen General o CAS (30 días/año) corresponde (2.400 / 12) × 6 = S/ 1.200,00; en Pequeña o Microempresa debidamente inscrita en REMYPE (15 días/año, TUO Ley MYPE D.S. 013-2013-PRODUCE) corresponde la mitad: S/ 600,00.",
      ],
      tabla: {
        caption: "Comparativa de descanso vacacional y vacaciones truncas por régimen en Perú (D.Leg. 713 / MYPE / CAS)",
        encabezados: ["Régimen laboral", "Días de vacaciones por año", "Base de pago anual"],
        filas: [
          ["Régimen General (D.Leg. 713)", "30 días calendario", "100 % de 1 remuneración computable"],
          ["Micro y Pequeña Empresa (REMYPE)", "15 días calendario", "50 % de 1 remuneración computable"],
          ["CAS (D.Leg. 1057)", "30 días calendario", "100 % de la contraprestación mensual"],
        ],
      },
    },
    {
      id: "formula-vacaciones-truncas-ejemplo",
      titulo: "Fórmula de vacaciones truncas con ejemplo",
      esPasoHowTo: true,
      resumenHowTo:
        "Calculá meses completos entre 12 y días restantes entre 360 multiplicados por la remuneración computable y el factor de régimen.",
      parrafos: [
        "En el régimen general, la fórmula es `(Remuneración Computable / 12 × Meses completos) + (Remuneración Computable / 360 × Días restantes)`. En régimen MYPE (15 días al año), el resultado se divide entre 2 (equivalente a `0,5` de remuneración al año).",
        "Ejemplo práctico (Régimen General): un trabajador percibe S/ 2.400 de sueldo básico más S/ 123 de Asignación Familiar (Remuneración Computable = S/ 2.523). Al cesar acumuló 7 meses y 15 días del último período trunco. Por los 7 meses recibe `(2.523 / 12) × 7 = S/ 1.471,75` y por los 15 días `(2.523 / 360) × 15 = S/ 105,13`. Total vacaciones truncas brutas = **S/ 1.576,88** (afectas a descuento de ONP/AFP).",
      ],
      codigos: [
        {
          titulo: "Fórmula en Excel para vacaciones truncas (Régimen General, MYPE o CAS)",
          lenguaje: "excel",
          codigo: `=REDONDEAR(((C2 / 12) * D2 + (C2 / 360) * E2) * SI(B2="MYPE"; 0,5; 1); 2)`,
          codigoEn: `=ROUND(((C2 / 12) * D2 + (C2 / 360) * E2) * IF(B2="MYPE", 0.5, 1), 2)`,
          nota: "B2 = Régimen ('General', 'MYPE' o 'CAS'), C2 = Remuneración Computable, D2 = Meses truncos, E2 = Días truncos.",
        },
      ],
    },
    {
      id: "indemnizacion-vacacional-triple-pago",
      titulo: "Indemnización vacacional (triple pago)",
      esPasoHowTo: false,
      parrafos: [
        "El artículo 23 del D.Leg. 713 establece que cuando el trabajador no disfruta del descanso vacacional dentro del año siguiente a aquel en que adquirió el derecho, percibe la conocida «triple vacacional», compuesta por tres remuneraciones: 1) una remuneración por el trabajo realizado (que ya cobró mes a mes), 2) una remuneración por el descanso vacacional adquirido y no gozado, y 3) una indemnización equivalente a una remuneración adicional por no haber disfrutado del descanso.",
        "Es importante recordar que la indemnización vacacional (la tercera remuneración) no está sujeta al pago ni retención de ningún aporte previsional (ONP/AFP), mientras que la remuneración vacacional no gozada sí lleva aportes. En el caso de gerentes o representantes de la empresa que deciden por sí mismos no tomar vacaciones, la ley excluye el pago de esta indemnización.",
      ],
    },
    {
      id: "hoja-excel-paso-a-paso",
      titulo: "Hoja de Excel paso a paso",
      esPasoHowTo: true,
      resumenHowTo:
        "Integrá las columnas de truncas, vencidas e indemnización para alimentar la liquidación total de beneficios.",
      parrafos: [
        "En tu plantilla de cálculo ordena una fila por trabajador con el régimen (`General`, `MYPE`, `CAS`), fecha de inicio y cese, remuneración computable, meses/días truncos y cantidad de períodos vencidos sin goce. Luego suma el total de beneficios vacacionales directamente en la [liquidación de beneficios sociales en Excel](/pe/guias/liquidacion-beneficios-sociales-excel), junto con la [gratificación trunca en Excel](/pe/guias/gratificacion-trunca-excel), la [CTS en Excel](/pe/guias/calcular-cts-excel) y tu [planilla de sueldos en Excel](/pe/guias/planilla-de-sueldos-excel-peru).",
        "Si quieres dominar Excel aplicado a planillas, tablas dinámicas y automatización en vivo por Zoom, conocé nuestro [curso de Excel en vivo en Perú](/pe/cursos/excel) con clase gratis y 3 cuotas sin interés.",
      ],
    },
    {
      id: "plantilla-descargable-xlsx",
      titulo: "Plantilla descargable (.xlsx)",
      esPasoHowTo: false,
      parrafos: [
        "Descarga gratis el archivo CSV/Excel con el simulador de vacaciones truncas (General, MYPE y CAS), vacaciones no gozadas y cálculo automático de indemnización vacacional.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Aplicar el cálculo de 30 días a trabajadores de micro o pequeña empresa (REMYPE)",
      causa: "Usar la misma fórmula del régimen general sin validar inscripción en REMYPE.",
      solucion: "Incluye un selector de régimen en la fila para multiplicar por 0,5 cuando corresponda a MYPE.",
    },
    {
      error: "Descontar AFP/ONP sobre la indemnización vacacional",
      causa: "Sumar la indemnización dentro del mismo subtotal afecto que las vacaciones truncas.",
      solucion: "Mantén la indemnización del art. 23 en una columna inafecta a aportes previsionales.",
    },
    {
      error: "Calcular vacaciones truncas si el trabajador cesó antes de cumplir el primer mes",
      causa: "No validar el requisito mínimo de 1 mes completo de servicios en el régimen general.",
      solucion: "Aplica =SI(Meses>=1; ...; 0) para evitar pagos improcedentes en ceses de pocos días.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de vacaciones truncas y no gozadas en Excel (Perú)",
    descripcion:
      "Descarga el simulador CSV/Excel con cálculo para Régimen General, MYPE y CAS, más columna separada de triple vacacional.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.vacacionesTruncasPe,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Las vacaciones truncas están afectas a AFP u ONP en Perú?",
      a: "Sí. Tanto las vacaciones truncas como la remuneración vacacional no gozada están afectas a descuentos previsionales (AFP u ONP); en cambio, la indemnización vacacional del art. 23 está inafecta.",
    },
    {
      q: "¿Cuántos días de vacaciones corresponden en régimen MYPE?",
      a: "En micro y pequeña empresa acreditada en el REMYPE corresponden 15 días calendario por cada año completo de servicios.",
    },
    {
      q: "¿Cuándo corresponde la triple vacacional?",
      a: "Cuando el trabajador cumple un año de servicios y transcurre todo el año siguiente sin que goce físicamente de su descanso vacacional.",
    },
    {
      q: "¿En qué plazo se pagan las vacaciones truncas al cesar?",
      a: "Deben pagarse dentro de las 48 horas siguientes al término del vínculo laboral junto con la liquidación de beneficios sociales.",
    },
  ],
  relacionadas: [
    "liquidacion-beneficios-sociales-excel",
    "gratificacion-trunca-excel",
    "planilla-de-sueldos-excel-peru",
  ],
  enlacesExternos: [
    {
      label: "Decreto Legislativo N.° 713 — Descansos remunerados (gob.pe)",
      url: "https://www.gob.pe/",
      fuente: "Estado Peruano",
    },
  ],
  enlacesInternosExtra: [
    { label: "Liquidación de beneficios sociales en Excel", href: "/pe/guias/liquidacion-beneficios-sociales-excel" },
    { label: "Planilla de sueldos en Excel (Perú)", href: "/pe/guias/planilla-de-sueldos-excel-peru" },
    { label: "Curso de Excel en vivo en Perú", href: "/pe/cursos/excel" },
  ],
};

export default guia;
