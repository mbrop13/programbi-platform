import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "recibo-de-sueldo-excel-argentina",
  pais: "ar",
  title: "Recibo de sueldo en Excel Argentina (plantilla gratis)",
  meta: "Armá el recibo de sueldo en Excel: haberes, aportes, contribuciones y neto con la plantilla gratis. Fórmulas paso a paso para Argentina.",
  h1: "Cómo armar un recibo de sueldo en Excel (Argentina)",
  subtitle:
    "Diseñá una planilla clara para simular y auditar liquidaciones en Argentina: requisitos del art. 140 LCT, hoja de parámetros con aportes del 17 % (Jubilación, PAMI, Obra Social), haberes remunerativos vs no remunerativos, cálculo de neto y SAC proporcional.",
  keywordPrincipal: "recibo de sueldo en excel argentina",
  keywords: [
    "recibo de sueldo en excel argentina",
    "plantilla recibo de sueldo argentina gratis",
    "calculo sueldo neto bruto argentina excel",
    "aportes 17 por ciento recibo sueldo lct",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Armar un simulador y formato imprimible de recibo de sueldo en Excel para Argentina con separación de conceptos remunerativos y no remunerativos, descuentos de ley (17 %) y provisión del SAC proporcional.",
    herramienta: "Microsoft Excel / Google Sheets + Ley 20.744 (LCT)",
    tiempo: "30 minutos",
    bullets: [
      "Sueldo básico de convenio y adicionales remunerativos/no remunerativos",
      "Porcentaje sindical o de convenio si corresponde",
      "Descuentos de ley del 17 % (Jubilación, Obra Social y PAMI)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Art. 140 LCT", resumen: "Requisitos legales del recibo de haberes.", anchorId: "que-lleva-recibo-y-ley", icono: "shield" },
    { numero: 2, titulo: "Parámetros", resumen: "Aportes 17 % y tope imponible.", anchorId: "hoja-parametros-aportes-contribuciones", icono: "settings" },
    { numero: 3, titulo: "Haberes", resumen: "Remunerativos vs no remunerativos.", anchorId: "haberes-remunerativos-y-no-remunerativos", icono: "table" },
    { numero: 4, titulo: "Descuentos", resumen: "Fórmulas de Jubilación, Obra Social y PAMI.", anchorId: "descuentos-ley-y-obra-social", icono: "code" },
    { numero: 5, titulo: "Neto y SAC", resumen: "Sueldo de bolsillo y provisión aguinaldo.", anchorId: "neto-a-cobrar-y-sac-proporcional", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft Excel 2016+ / Microsoft 365 / Google Sheets",
    lista: [
      "Detalle de haberes remunerativos y no remunerativos del período",
      "Tope de base imponible previsional vigente",
    ],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "que-lleva-recibo-y-ley",
      titulo: "Qué lleva un recibo de sueldo y qué exige la ley",
      esPasoHowTo: false,
      parrafos: [
        "En Argentina, el artículo 140 de la Ley de Contrato de Trabajo (LCT 20.744) establece los requisitos mínimos que debe contener todo recibo de haberes: datos completos del empleador (razón social y CUIT), datos del trabajador (nombre, CUIL, categoría, fecha de ingreso y calificación profesional), detalle separado de remuneraciones, deducciones legales, importe neto percibido en números y letras, y constancia de lugar y fecha de pago.",
        "Aunque la emisión formal para organismos fiscales se realiza mediante Libro de Sueldos Digital ante ARCA (ex AFIP), armar la matriz de cálculo y un simulador previo en Excel permite verificar que los porcentajes, topes previsionales y adicionales de convenio estén bien aplicados antes de cerrar la liquidación.",
      ],
      lista: [
        "Identificación completa del empleador (CUIT) y del trabajador (CUIL y categoría).",
        "Separación explícita entre columnas de Haberes Remunerativos, No Remunerativos y Deducciones.",
        "Indicación del último depósito de aportes y contribuciones del período anterior.",
      ],
    },
    {
      id: "hoja-parametros-aportes-contribuciones",
      titulo: "Hoja de parámetros: aportes y contribuciones vigentes",
      esPasoHowTo: true,
      resumenHowTo:
        "Guardá los porcentajes legales de aportes del trabajador (17 %) y contribuciones patronales de referencia en una pestaña dedicada.",
      parrafos: [
        "En el régimen general argentino, los aportes obligatorios que se descuentan al trabajador sobre sus haberes remunerativos suman 17 %: 11 % de Jubilación (SIPA, Ley 24.241), 3 % de PAMI / INSSJP (Ley 19.032) y 3 % de Obra Social (Ley 23.660).",
        "A esto se agregan, según convenio colectivo aplicable, descuentos sindicales (usualmente entre 2 % y 3 %) o seguros de sepelio/vida de convenio, y en sueldos altos la eventual retención de Impuesto a las Ganancias de cuarta categoría. Por el lado del empleador, las contribuciones patronales (F.931 de ARCA) rondan entre 24 % y 28 % según actividad y tamaño de empresa, más ART.",
      ],
      tabla: {
        caption: "Descuentos legales base sobre haberes remunerativos (Régimen General LCT, dic 2026)",
        encabezados: ["Concepto", "Porcentaje", "Norma de respaldo"],
        filas: [
          ["Jubilación (SIPA)", "11,00 %", "Ley 24.241"],
          ["Obra Social", "3,00 %", "Ley 23.660"],
          ["INSSJP (PAMI)", "3,00 %", "Ley 19.032"],
          ["Total aportes base de ley", "17,00 %", "Sobre remunerativo (con tope previsional vigente)"],
        ],
      },
    },
    {
      id: "haberes-remunerativos-y-no-remunerativos",
      titulo: "Haberes remunerativos y no remunerativos",
      esPasoHowTo: true,
      resumenHowTo:
        "Sumá por separado los conceptos que llevan aportes de los acuerdos o viáticos exentos.",
      parrafos: [
        "Una distinción esencial en Argentina es separar qué conceptos son remunerativos (sueldo básico, antigüedad, presentismo, horas extras, comisiones, vacaciones) de los conceptos no remunerativos pactados por paritarias o beneficios sociales del art. 103 bis LCT.",
        "Los haberes remunerativos constituyen la base para calcular el 17 % de aportes de ley, las vacaciones y el Sueldo Anual Complementario (SAC). Si además necesitás proyectar gastos del contrato de vivienda, podés usar nuestra [calculadora de aumento de alquiler por IPC en Excel](/ar/guias/aumento-alquiler-ipc-excel). Los conceptos no remunerativos no sufren descuentos de Jubilación ni PAMI (aunque algunos acuerdos paritarios prevén aportes específicos a Obra Social o sindicato sobre sumas no remunerativas, según indique la resolución homologada).",
      ],
      codigos: [
        {
          titulo: "Subtotal de haberes remunerativos y no remunerativos en Excel",
          lenguaje: "excel",
          codigo: `=SUMA(C6:C11)
=SUMA(D6:D11)`,
          codigoEn: `=SUM(C6:C11)
=SUM(D6:D11)`,
          nota: "Columna C = Haberes Remunerativos; Columna D = Haberes No Remunerativos.",
        },
      ],
    },
    {
      id: "descuentos-ley-y-obra-social",
      titulo: "Descuentos de ley y obra social",
      esPasoHowTo: true,
      resumenHowTo:
        "Aplicá el 11 %, 3 % y 3 % sobre el total remunerativo respetando el tope imponible vigente.",
      parrafos: [
        "En tu hoja de cálculo definí en `Parametros!$B$1` el tope máximo imponible previsional vigente (actualizado periódicamente por ANSES según movilidad). De esa forma, cuando un sueldo supere el tope, la base de cálculo del 17 % queda automáticamente acotada con la función `MIN`.",
      ],
      codigos: [
        {
          titulo: "Fórmulas para Jubilación (11 %), Obra Social (3 %) y PAMI (3 %) en Excel",
          lenguaje: "excel",
          codigo: `=REDONDEAR(MIN(C12; Parametros!$B$1) * 0,11; 2)
=REDONDEAR(MIN(C12; Parametros!$B$1) * 0,03; 2)
=REDONDEAR(MIN(C12; Parametros!$B$1) * 0,03; 2)`,
          codigoEn: `=ROUND(MIN(C12, Parametros!$B$1) * 0.11, 2)
=ROUND(MIN(C12, Parametros!$B$1) * 0.03, 2)
=ROUND(MIN(C12, Parametros!$B$1) * 0.03, 2)`,
          nota: "C12 = Total de haberes remunerativos del mes; Parametros!$B$1 = Tope base imponible previsional.",
        },
      ],
    },
    {
      id: "neto-a-cobrar-y-sac-proporcional",
      titulo: "Neto a cobrar y SAC proporcional",
      esPasoHowTo: true,
      resumenHowTo:
        "Calculá el sueldo de bolsillo final y dejá prevista la cuota mensual devengada de aguinaldo.",
      parrafos: [
        "El neto a cobrar resulta de sumar Total Remunerativo + Total No Remunerativo y restar Total Deducciones (`=C12+D12-E12`). Paralelamente, para control financiero de la empresa conviene calcular una columna informativa con la provisión mensual de SAC (`8,33 %`, es decir un doceavo del mejor haber remunerativo del semestre) y validar el cálculo semestral completo en nuestra guía de [cómo calcular el aguinaldo (SAC) en Excel](/ar/guias/calcular-aguinaldo-excel), además de liquidar el descanso anual en [vacaciones en Excel Argentina](/ar/guias/calcular-vacaciones-excel-argentina).",
        "Si querés armar plantillas profesionales de RR. HH., tablas dinámicas y reportes automáticos en vivo con profesor, revisá el [curso de Excel en Argentina](/ar/cursos/excel) (clase gratis disponible y 3 cuotas sin interés) o su guía dedicada de [curso de Excel en Argentina](/ar/guias/curso-excel-argentina).",
      ],
    },
    {
      id: "plantilla-descargable-xlsx",
      titulo: "Plantilla descargable (.xlsx)",
      esPasoHowTo: false,
      parrafos: [
        "Descargá gratis el archivo base con la estructura del recibo de sueldo argentino, hoja de parámetros editable (11 %, 3 %, 3 % y cuota sindical) y el cálculo automático del neto.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Aplicar el 17 % de aportes también sobre ítems no remunerativos",
      causa: "Sumar todo en una única columna de Bruto Total sin distinguir naturaleza salarial.",
      solucion: "Separá siempre columnas Remunerativo y No Remunerativo antes de calcular Jubilación y PAMI.",
    },
    {
      error: "No actualizar el tope de base imponible previsional",
      causa: "Dejar fijo un valor viejo de meses anteriores en sueldos gerenciales o altos.",
      solucion: "Centralizá el tope en una sola celda de la hoja Parametros y actualizalo con cada resolución de ANSES.",
    },
    {
      error: "Omitir la provisión mensual de SAC en el costo laboral proyectado",
      causa: "Presupuestar solo los 12 sueldos brutos sin el devengamiento del aguinaldo.",
      solucion: "Sumá un 8,33 % mensual informativo sobre haberes remunerativos para anticipar junio y diciembre.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de recibo de sueldo en Excel Argentina (haberes, 17 % y neto)",
    descripcion:
      "Descargá la planilla CSV/Excel con haberes remunerativos y no remunerativos, descuentos de ley (11 %, 3 %, 3 %) y cálculo de neto.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.reciboSueldoAr,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Qué porcentaje se descuenta del sueldo bruto en Argentina?",
      a: "Los descuentos de ley obligatorios suman 17 % sobre haberes remunerativos: 11 % Jubilación, 3 % Obra Social y 3 % PAMI, más cuota sindical si corresponde al convenio.",
    },
    {
      q: "¿Los viáticos o sumas no remunerativas pagan aportes?",
      a: "Por regla general no pagan Jubilación ni PAMI, aunque ciertos acuerdos paritarios establecen aportes específicos a Obra Social o sindicato.",
    },
    {
      q: "¿Este Excel reemplaza al Libro de Sueldos Digital de ARCA?",
      a: "No. Funciona como herramienta de cálculo, simulación y auditoría interna previa a la carga oficial en el sistema de ARCA.",
    },
    {
      q: "¿Cómo se calcula el SAC proporcional en el recibo?",
      a: "Se toma la mitad de la mayor remuneración mensual devengada en el semestre, proporcional al tiempo trabajado en días del semestre.",
    },
  ],
  relacionadas: [
    "calcular-aguinaldo-excel",
    "cuanto-gana-un-analista-de-datos-argentina",
    "formulas-de-excel-mas-usadas",
  ],
  enlacesExternos: [
    {
      label: "Ley de Contrato de Trabajo 20.744 — InfoLEG Argentina",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
      fuente: "InfoLEG",
    },
  ],
  enlacesInternosExtra: [
    { label: "Calcular aguinaldo (SAC) en Excel", href: "/ar/guias/calcular-aguinaldo-excel" },
    { label: "Curso de Excel en vivo en Argentina", href: "/ar/cursos/excel" },
    { label: "Guía del curso de Excel en Argentina", href: "/ar/guias/curso-excel-argentina" },
  ],
};

export default guia;
