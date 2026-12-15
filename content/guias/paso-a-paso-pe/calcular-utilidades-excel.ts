import { PARAMETROS_PE } from "@/config/parametros-temporada/pe";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_PERU } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "calcular-utilidades-excel",
  pais: "pe",
  title: "Utilidades en Perú: cálculo en Excel (plantilla gratis)",
  meta: "Calcula el reparto de utilidades en Perú en Excel: porcentaje por actividad, días trabajados, remuneraciones y tope de 18. Plantilla gratis.",
  h1: "Cómo calcular el reparto de utilidades en Excel (Perú)",
  subtitle:
    "Construye una planilla en Excel conforme al Decreto Legislativo 892: porcentaje según actividad económica (10 %, 8 % o 5 %), reparto 50 % por días laborados y 50 % por remuneraciones, SUMAPRODUCTO, tope individual de 18 remuneraciones mensuales y retención de quinta categoría.",
  keywordPrincipal: "como calcular utilidades en excel peru",
  keywords: [
    "como calcular utilidades en excel peru",
    "reparto de utilidades decreto legislativo 892",
    "plantilla utilidades peru excel",
    "tope 18 remuneraciones utilidades",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-15",
  published: "2026-12-15",
  fuentesConsultadas: "2026-12-15",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Una plantilla de Excel con hojas Utilidades y Parametros para distribuir la renta neta anual entre trabajadores (50 % días / 50 % remuneraciones) respetando el tope de 18 remuneraciones.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "30 minutos",
    bullets: [
      "Porcentaje según actividad económica (D.L. 892): 10 %, 8 % o 5 % (y agrario Ley 31110).",
      "Distribución 50 % por días efectivamente laborados y 50 % por remuneraciones percibidas.",
      "Cálculo individual con SUMAPRODUCTO / suma ponderada y control automático del tope de 18 sueldos.",
      "Integración con renta de quinta categoría y CTS.",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Quién recibe", resumen: "Empresas privadas > 20 trabajadores.", anchorId: "quien-recibe-utilidades", icono: "shield" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Porcentajes por actividad y plazo 30 días.", anchorId: "hoja-parametros-utilidades", icono: "database" },
    { numero: 3, titulo: "Reparto 50 / 50", resumen: "50 % días y 50 % remuneraciones.", anchorId: "renta-anual-reparto-50-50", icono: "table" },
    { numero: 4, titulo: "SUMAPRODUCTO", resumen: "Utilidad por trabajador en tabla.", anchorId: "utilidad-trabajador-sumaproducto", icono: "code" },
    { numero: 5, titulo: "Tope 18 sueldos", resumen: "Límite individual y remanente Fondoempleo.", anchorId: "tope-18-remuneraciones", icono: "settings" },
    { numero: 6, titulo: "Quinta categoría", resumen: "Retención de impuesto a la renta.", anchorId: "utilidades-quinta-categoria", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Renta neta anual antes de impuestos y actividad económica principal de la empresa.",
      "Listado de trabajadores con días efectivamente laborados y remuneraciones anuales computables.",
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (SUMA, SUMAPRODUCTO, MIN, BUSCARV) operan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel según el D.L. 892. Verifica el cronograma anual SUNAT y particularidades sectoriales en gob.pe/mtpe.",
  },
  herramientasHowTo: ["Microsoft Excel", "D.L. 892 (MTPE)", "SUNAT Perú"],
  insumosHowTo: ["Renta neta anual", "Días laborados y remuneraciones por trabajador"],
  secciones: [
    {
      id: "quien-recibe-utilidades",
      titulo: "1. Quién recibe utilidades y qué empresas deben repartirlas",
      esPasoHowTo: true,
      resumenHowTo: "Verifica los dos requisitos del D.L. 892: régimen de actividad privada con rentas de tercera categoría y más de 20 trabajadores promedio.",
      parrafos: [
        `Están obligadas a repartir utilidades las empresas del régimen laboral de la actividad privada que generen rentas de tercera categoría y cuenten con más de ${PARAMETROS_PE.umbralTrabajadoresUtilidades.valor} trabajadores en promedio durante el ejercicio anual (sumando los trabajadores de cada mes y dividiendo entre 12).`,
      ],
    },
    {
      id: "hoja-parametros-utilidades",
      titulo: "2. Hoja Parametros: porcentaje por actividad económica y plazo de pago",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza los porcentajes del D.L. 892 (10 %, 8 %, 5 % y agrario Ley 31110) y el plazo de 30 días naturales tras la DJ anual.",
      parrafos: [
        `El pago debe realizarse dentro de los ${PARAMETROS_PE.plazoDiasPagoUtilidades.valor} días calendario siguientes al vencimiento del plazo de presentación de la Declaración Jurada Anual del Impuesto a la Renta ante SUNAT (entre marzo y mayo):`,
      ],
      tabla: {
        caption: "Porcentajes de participación en utilidades por actividad económica (D.L. 892 y Ley 31110)",
        encabezados: ["Actividad económica", "Porcentaje", "Referencia"],
        filas: [
          ["Empresas pesqueras, telecomunicaciones e industriales", "10 %", "D.L. 892 Art. 2"],
          ["Empresas mineras, comercio al por mayor/menor y restaurantes", "8 %", "D.L. 892 Art. 2"],
          ["Otras actividades (servicios generales, construcción, etc.)", "5 %", "D.L. 892 Art. 2"],
          ["Empresas agrarias (Ley 31110)", "7,5 % (2024–2026) · 10 % (desde 2027)", "Ley 31110"],
        ],
      },
    },
    {
      id: "renta-anual-reparto-50-50",
      titulo: "3. Renta anual a distribuir y reparto 50 % por días y 50 % por remuneraciones",
      esPasoHowTo: true,
      resumenHowTo: "Multiplica la renta neta anual por el porcentaje sectorial y divide el fondo en dos mitades iguales.",
      parrafos: [
        "Con una renta neta anual de `S/ 1.200.000` en una empresa de comercio (`8 %`), el monto total a distribuir es `S/ 96.000`: `S/ 48.000` (50 %) se reparten proporcionalmente según los días efectivamente laborados y `S/ 48.000` (50 %) según las remuneraciones totales percibidas en el año.",
      ],
    },
    {
      id: "utilidad-trabajador-sumaproducto",
      titulo: "4. Utilidad por trabajador con SUMAPRODUCTO",
      esPasoHowTo: true,
      resumenHowTo: "Calcula la participación de cada trabajador y valida la suma total distribuida usando SUMAPRODUCTO / SUMA.",
      parrafos: [
        "La utilidad individual suma su cuota por días y su cuota por remuneraciones, y con `SUMAPRODUCTO` verificas que el total asignado coincida con el fondo repartible antes de topes:",
      ],
      codigos: [
        {
          titulo: "Utilidad individual y control con SUMAPRODUCTO",
          lenguaje: "excel",
          codigo: `// Utilidad individual en fila 9 (B9 = días, C9 = remuneración anual, $B$6 = 50 % días, $D$6 = 50 % rem.)
=REDONDEAR((B9 / SUMA($B$9:$B$11)) * $B$6 + (C9 / SUMA($C$9:$C$11)) * $D$6; 2)

// Factor por día y verificación de total con SUMAPRODUCTO
=SUMAPRODUCTO(B9:B11; D9:D11)`,
          codigoEn: `=ROUND((B9 / SUM($B$9:$B$11)) * $B$6 + (C9 / SUM($C$9:$C$11)) * $D$6, 2)`,
        },
      ],
    },
    {
      id: "tope-18-remuneraciones",
      titulo: "5. Tope de 18 remuneraciones mensuales",
      esPasoHowTo: true,
      resumenHowTo: "Aplica MIN(Utilidad_Calculada; 18 * Remuneración_Mensual); el remanente se destina a Fondoempleo.",
      parrafos: [
        `El D.L. 892 fija un tope individual máximo equivalente a ${PARAMETROS_PE.topeRemuneracionesUtilidades.valor} remuneraciones mensuales vigentes al cierre del ejercicio. Si un trabajador supera ese límite, la diferencia no se redistribuye entre los demás trabajadores sino que se entrega al fondo correspondiente (Fondoempleo).`,
      ],
    },
    {
      id: "utilidades-quinta-categoria",
      titulo: "6. Utilidades en la liquidación y retención de renta de quinta categoría",
      esPasoHowTo: true,
      resumenHowTo: "Integra el pago con la proyección de quinta categoría y recuerda su exclusión en la CTS.",
      parrafos: [
        "Las utilidades están afectas al Impuesto a la Renta de quinta categoría en el mes en que se perciben; revisa nuestra guía de [renta de quinta categoría en Excel](/pe/guias/renta-quinta-categoria-excel) y la de [CTS en Excel](/pe/guias/calcular-cts-excel) (recuerda que las utilidades no son remuneración computable para CTS). Si quieres dominar planillas en Excel, conoce nuestro [curso de Excel en vivo](/pe/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Incluir las utilidades en la base de cálculo de la CTS o gratificación",
      causa: "Tratar la participación en utilidades como remuneración periódica computable.",
      solucion: "Por ley las utilidades no forman parte de la remuneración computable para CTS ni gratificaciones.",
    },
    {
      error: "Redistribuir el exceso del tope de 18 remuneraciones entre otros trabajadores",
      causa: "Recalcular el porcentaje sobre el saldo restante.",
      solucion: "El remanente sobre las 18 remuneraciones se destina a Fondoempleo según el D.L. 892.",
    },
    {
      error: "Aplicar el porcentaje de 2026 al sector agrario en 2027",
      causa: "Mantener 7,5 % cuando la Ley 31110 pasa a 10 % desde 2027.",
      solucion: "Actualiza la tasa agraria en la hoja Parametros según el año del ejercicio.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Reparto de Utilidades en Excel (Perú)",
    descripcion:
      "Libro con hojas Utilidades y Parametros (porcentajes D.L. 892, reparto 50/50 y tope de 18 remuneraciones).",
  },
  plantillaVistaPrevia: {
    hoja: "Utilidades",
    otrasHojas: ["Parametros"],
    filas: [
      ["B2", "Renta neta anual (S/)", "S/ 1.200.000", "dato"],
      ["B4", "Porcentaje por actividad", "8,00 %", "calculo"],
      ["B5", "Monto total a repartir", "S/ 96.000", "calculo"],
      ["F9", "Utilidad a pagar (tope 18)", "S/ 36.110", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_PERU["utilidades-peru-2026"],
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Cuándo se pagan las utilidades en Perú?",
      a: "Dentro de los 30 días calendario siguientes al vencimiento del plazo de presentación de la Declaración Jurada Anual del Impuesto a la Renta ante SUNAT (habitualmente entre marzo y mayo).",
    },
    {
      q: "¿Qué empresas deben repartir utilidades?",
      a: "Las empresas de la actividad privada que generen rentas de tercera categoría y hayan tenido más de 20 trabajadores en promedio durante el ejercicio.",
    },
    {
      q: "¿Cómo se calcula la utilidad de cada trabajador?",
      a: "El fondo repartible se divide en 50 % proporcional a los días efectivamente laborados y 50 % proporcional a las remuneraciones totales percibidas en el año.",
    },
    {
      q: "¿Cuál es el tope de utilidades?",
      a: "El máximo individual por trabajador equivale a 18 remuneraciones mensuales vigentes al cierre del ejercicio.",
    },
    {
      q: "¿Las utilidades pagan impuesto a la renta?",
      a: "Sí, están gravadas con el Impuesto a la Renta de quinta categoría en el ejercicio en que se perciben.",
    },
  ],
  relacionadas: [
    "calcular-cts-excel",
    "renta-quinta-categoria-excel",
    "planilla-de-sueldos-excel-peru",
  ],
  enlacesExternos: [
    {
      label: "Ministerio de Trabajo y Promoción del Empleo (MTPE) — D.L. 892",
      url: "https://www.gob.pe/mtpe",
      fuente: "MTPE Perú",
    },
    {
      label: "SUNAT — Cronograma Declaración Anual de Renta",
      url: "https://www.sunat.gob.pe",
      fuente: "SUNAT",
    },
  ],
};

export default guia;
