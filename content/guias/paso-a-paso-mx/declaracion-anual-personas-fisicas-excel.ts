import { PARAMETROS_MX } from "@/config/parametros-temporada/mx";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_MX } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "declaracion-anual-personas-fisicas-excel",
  pais: "mx",
  title: "Declaración anual 2027 personas físicas en Excel",
  meta: "Calcula tu declaración anual de personas físicas en Excel: ingresos, deducciones personales, ISR del ejercicio 2026 y saldo. Plantilla gratis.",
  h1: "Declaración anual de personas físicas en Excel: calcula tu ISR (México)",
  subtitle:
    "Prepara tu declaración anual que se presenta en abril de 2027 (correspondiente al ejercicio fiscal 2026): suma de ingresos, deducciones personales (Art. 151 LISR) con tope de 5 UMA o 15 %, tarifa anual del Art. 152 (Anexo 8 RMF 2026) y cálculo de saldo a favor o a cargo.",
  keywordPrincipal: "declaracion anual personas fisicas excel",
  keywords: [
    "declaracion anual personas fisicas excel",
    "calcular isr anual 2026 excel",
    "deducciones personales 5 uma 15 por ciento",
    "plantilla declaracion anual sat mexico",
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
      "Una plantilla de Excel con hojas Declaracion_Anual y Parametros para calcular tu base gravable del ejercicio 2026, aplicar el tope de deducciones personales y estimar tu saldo a favor o a cargo.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Web)",
    tiempo: "30 minutos",
    bullets: [
      "Aclaración clave: la declaración de abril 2027 corresponde al ejercicio 2026 (usa tarifa y UMA 2026).",
      "Tope global de deducciones personales (Art. 151): el menor entre 5 UMA anuales ($213,973.20) y 15 % de ingresos.",
      "Tarifa anual del Art. 152 LISR (Anexo 8 RMF 2026) automatizada con BUSCARX (-1).",
      "Cálculo directo del saldo a favor o a cargo contra ISR retenido.",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Obligados y plazos", resumen: "Quién presenta y fecha límite SAT.", anchorId: "obligados-plazos-sat", icono: "calendar" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Tarifa Art. 152 y UMA 2026.", anchorId: "hoja-parametros-anual-2026", icono: "database" },
    { numero: 3, titulo: "Ingresos 2026", resumen: "Sueldos, otros acumulables y exentos.", anchorId: "ingresos-sueldos-ejercicio-2026", icono: "table" },
    { numero: 4, titulo: "Deducciones Art. 151", resumen: "Límite global 5 UMA vs. 15 %.", anchorId: "deducciones-personales-limite", icono: "shield" },
    { numero: 5, titulo: "ISR anual BUSCARX", resumen: "Calcula el ISR causado en el ejercicio.", anchorId: "isr-anual-buscarx", icono: "code" },
    { numero: 6, titulo: "Saldo a favor/cargo", resumen: "Resta retenciones y pagos provisionales.", anchorId: "isr-retenido-saldo-anual", icono: "check" },
  ],
  requisitos: {
    version: "Excel 365 o Excel 2021 (con BUSCARX; incluye alternativa BUSCARV)",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "CFDI de nómina o constancia de ingresos y retenciones del ejercicio fiscal 2026.",
      "Facturas (CFDI) de deducciones personales pagadas por medios electrónicos en 2026.",
    ],
    compatibilidadMacWeb:
      "Todas las fórmulas (MIN, MAX, BUSCARX, REDONDEAR) operan igual en Windows, macOS y Excel Web.",
    avisoEducativo:
      "Guía educativa de modelado en Excel. La declaración anual que se presenta en abril de 2027 corresponde al ejercicio 2026 (tarifa y UMA 2026). Verifica el calendario definitivo en sat.gob.mx.",
  },
  herramientasHowTo: ["Microsoft Excel", "Ley del ISR (Arts. 150 a 152)", "SAT / Anexo 8 RMF 2026"],
  insumosHowTo: ["Ingresos acumulados e ISR retenido 2026", "Deducciones personales facturadas 2026"],
  secciones: [
    {
      id: "obligados-plazos-sat",
      titulo: "1. Quién debe presentar la declaración anual y plazos del SAT",
      esPasoHowTo: true,
      resumenHowTo: "Revisa los supuestos de obligatoriedad del Art. 150 de la LISR y el plazo habitual hasta el 30 de abril.",
      parrafos: [
        "La declaración anual de personas físicas que se presenta en abril de 2027 corresponde al **ejercicio fiscal 2026** (por eso utiliza la tarifa anual y la UMA de 2026). Están obligados quienes obtuvieron ingresos anuales por sueldos superiores a $400,000 MXN, tuvieron dos o más patrones simultáneos, prestaron servicios profesionales o dejaron de laborar antes del 31 de diciembre. El plazo legal vence el 30 de abril (Art. 150 LISR; verificar calendario oficial en sat.gob.mx).",
      ],
    },
    {
      id: "hoja-parametros-anual-2026",
      titulo: "2. Hoja Parametros: tarifa anual del art. 152 y UMA del ejercicio 2026",
      esPasoHowTo: true,
      resumenHowTo: "Centraliza la UMA anual 2026 ($42,794.64 MXN) y los 11 tramos de la tarifa anual del Anexo 8 de la RMF 2026.",
      parrafos: [
        `Registra en \`Parametros\` la UMA anual 2026 de INEGI ($${PARAMETROS_MX.umaAnual2026.valor.toLocaleString("es-MX")} MXN), el tope de 5 UMA ($213,973.20 MXN) y la tarifa anual del artículo 152 (Anexo 8 de la RMF 2026). Puedes revisar la versión mensual en nuestra guía de [tabla ISR 2026 en Excel](/mx/guias/tabla-isr-2026-excel).`,
      ],
    },
    {
      id: "ingresos-sueldos-ejercicio-2026",
      titulo: "3. Suma ingresos por sueldos y otros ingresos del ejercicio 2026",
      esPasoHowTo: true,
      resumenHowTo: "Separa ingresos acumulables (gravados) de ingresos exentos (ej. 30 UMA de aguinaldo, 15 UMA de PTU).",
      parrafos: [
        "Suma tus ingresos gravables por sueldos y otros capítulos, y registra por separado los ingresos exentos (como la parte exenta de aguinaldo o de [PTU en Excel](/mx/guias/calcular-ptu-excel)). Los ingresos exentos no pagan ISR, pero sí se suman al total de ingresos para calcular el tope del 15 % de deducciones personales.",
      ],
    },
    {
      id: "deducciones-personales-limite",
      titulo: "4. Deducciones personales (art. 151) y su límite global",
      esPasoHowTo: true,
      resumenHowTo: "Aplica el menor valor entre 5 UMA anuales ($213,973.20) y el 15 % del total de tus ingresos.",
      parrafos: [
        "El artículo 151 último párrafo de la LISR establece que el monto total de deducciones personales (honorarios médicos, dentales, gastos hospitalarios, intereses reales hipotecarios, colegiaturas según decreto) no puede exceder el menor entre 5 UMA anuales y el 15 % del total de ingresos del contribuyente:",
      ],
      codigos: [
        {
          titulo: "Tope global de deducciones personales",
          lenguaje: "excel",
          codigo: `=REDONDEAR(MIN(5 * Parametros!B2; B7 * Parametros!B3); 2)`,
          codigoEn: `=ROUND(MIN(5 * Parametros!B2, B7 * Parametros!B3), 2)`,
          nota: "Parametros!B2 = UMA anual 2026 ($42,794.64), B7 = total ingresos (gravados + exentos), Parametros!B3 = 15 %.",
        },
      ],
    },
    {
      id: "isr-anual-buscarx",
      titulo: "5. ISR anual con la tarifa y BUSCARX",
      esPasoHowTo: true,
      resumenHowTo: "Resta las deducciones aceptadas para obtener la base gravable anual y aplica la tarifa del Art. 152 con BUSCARX (-1).",
      parrafos: [
        "Ejemplo práctico: con ingresos gravables de `$480,000`, exentos de `$3,519.30` (total `$483,519.30`) y deducciones personales de `$45,000` (dentro del tope 15 % = `$72,527.90`), la base gravable anual es `$435,000`.",
      ],
      codigos: [
        {
          titulo: "ISR anual con BUSCARX (-1)",
          lenguaje: "excel",
          codigo: `=REDONDEAR((B10 - BUSCARX(B10; Parametros!$A$6:$A$16; Parametros!$A$6:$A$16; 0; -1)) * BUSCARX(B10; Parametros!$A$6:$A$16; Parametros!$D$6:$D$16; 0; -1) + BUSCARX(B10; Parametros!$A$6:$A$16; Parametros!$C$6:$C$16; 0; -1); 2)`,
          codigoEn: `=ROUND((B10 - XLOOKUP(B10, Parametros!$A$6:$A$16, Parametros!$A$6:$A$16, 0, -1)) * XLOOKUP(B10, Parametros!$A$6:$A$16, Parametros!$D$6:$D$16, 0, -1) + XLOOKUP(B10, Parametros!$A$6:$A$16, Parametros!$C$6:$C$16, 0, -1), 2)`,
        },
      ],
    },
    {
      id: "isr-retenido-saldo-anual",
      titulo: "6. Impuesto retenido, pagos provisionales y saldo a favor o a cargo",
      esPasoHowTo: true,
      resumenHowTo: "Resta el ISR retenido por tu patrón al ISR causado para determinar tu devolución o pago.",
      parrafos: [
        "Si el ISR anual causado es menor que el ISR retenido durante 2026 (`ISR_Causado - ISR_Retenido < 0`), obtienes un saldo a favor para solicitar devolución en el portal del SAT. Si quieres dominar fórmulas fiscales y tablas dinámicas, revisa nuestro [curso de Excel en vivo](/mx/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Usar la tarifa o UMA 2027 para la declaración que se presenta en abril de 2027",
      causa: "Confundir el año de presentación con el ejercicio fiscal declarado.",
      solucion: "En abril de 2027 se declara el ejercicio 2026: usa siempre la tarifa y UMA de 2026.",
    },
    {
      error: "Olvidar incluir los ingresos exentos al calcular el tope del 15 %",
      causa: "Aplicar 15 % solo sobre ingresos gravables.",
      solucion: "El Art. 151 calcula el 15 % sobre el total de ingresos, incluidos los exentos.",
    },
    {
      error: "Deducciones personales pagadas en efectivo",
      causa: "No validar el método de pago en el CFDI.",
      solucion: "Las deducciones personales deben pagarse con transferencia, tarjeta o cheque nominativo.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de Declaración Anual Personas Físicas en Excel (México)",
    descripcion:
      "Libro con hojas Declaracion_Anual y Parametros (Anexo 8 RMF 2026, UMA anual 2026 y tope Art. 151).",
  },
  plantillaVistaPrevia: {
    hoja: "Declaracion_Anual",
    otrasHojas: ["Parametros"],
    filas: [
      ["B2", "Ingresos acumulables sueldos", "$480,000", "dato"],
      ["B5", "Deducciones personales", "$45,000", "dato"],
      ["B8", "Tope Art. 151 (MIN 5 UMA / 15 %)", "$72,528", "calculo"],
      ["B10", "Base gravable anual", "$435,000", "calculo"],
      ["B12", "Saldo (- a favor / + a cargo)", "Calculado", "resultado"],
    ],
  },
  plantillaArchivo: {
    ...PLANTILLAS_MX.declaracionAnual,
    etiquetaBoton: "Descargar plantilla (.xlsx)",
  },
  faqs: [
    {
      q: "¿Quién está obligado a presentar la declaración anual en México?",
      a: "Personas físicas con ingresos anuales por sueldos mayores a $400,000 MXN, dos o más patrones simultáneos, servicios profesionales, arrendamiento, actividad empresarial o quienes dejaron de trabajar antes del 31 de diciembre (Art. 150 LISR).",
    },
    {
      q: "¿Cuándo vence la declaración anual de personas físicas?",
      a: "Conforme al artículo 150 de la Ley del ISR se presenta en el mes de abril (habitualmente hasta el 30 de abril, sujeto a confirmación del SAT).",
    },
    {
      q: "¿Qué gastos son deducibles como persona física?",
      a: "Honorarios médicos, dentales, psicología, nutrición, gastos hospitalarios, lentes ópticos graduados, primas de seguros de gastos médicos, intereses reales hipotecarios, donativos y aportaciones complementarias de retiro (Art. 151 LISR).",
    },
    {
      q: "¿Cuál es el límite de deducciones personales?",
      a: "El monto total no puede exceder la cantidad que resulte menor entre 5 UMA anuales ($213,973.20 MXN con UMA 2026 de $42,794.64) y el 15 % del total de ingresos del contribuyente, incluidos los exentos.",
    },
    {
      q: "¿Cómo sé si tengo saldo a favor?",
      a: "Cuando el ISR retenido por tus empleadores y pagos provisionales del ejercicio supera el ISR anual determinado tras aplicar tus deducciones personales.",
    },
  ],
  relacionadas: [
    "tabla-isr-2026-excel",
    "calcular-ptu-excel",
    "calcular-nomina-excel-mexico",
  ],
  enlacesExternos: [
    {
      label: "Ley del ISR (Arts. 150 a 152) — Cámara de Diputados",
      url: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf",
      fuente: "Congreso de México",
    },
    {
      label: "SAT — Declaración anual de personas físicas",
      url: "https://www.sat.gob.mx",
      fuente: "SAT México",
    },
    {
      label: "INEGI — Valor de la UMA",
      url: "https://www.inegi.org.mx/temas/uma/",
      fuente: "INEGI",
    },
  ],
};

export default guia;
