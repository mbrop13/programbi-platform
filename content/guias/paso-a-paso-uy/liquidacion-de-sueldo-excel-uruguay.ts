import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "liquidacion-de-sueldo-excel-uruguay",
  pais: "uy",
  title: "Liquidación de sueldo en Uruguay: BPS, FONASA e IRPF",
  meta: "Calcula el sueldo líquido en Uruguay: aportes a BPS, FONASA y FRL e IRPF por franjas. Calculadora y plantilla Excel gratis con fórmulas paso a paso.",
  h1: "Liquidación de sueldo en Uruguay: calculadora y Excel (BPS, FONASA, IRPF)",
  subtitle:
    "Calcula tu sueldo líquido en Uruguay con los aportes personales vigentes (BPS 15 %, FONASA por situación familiar y FRL 0,10 %) e IRPF 2026 por franjas en BPC ($6.864).",
  keywordPrincipal: "liquidacion de sueldo uruguay",
  keywords: [
    "liquidacion de sueldo uruguay excel",
    "calcular sueldo liquido uruguay bps fonasa irpf",
    "tabla irpf 2026 bpc uruguay",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT25M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "sueldo-uy",
  en30Segundos: {
    queLogras: "Calcular aportes personales (BPS, FONASA, FRL), IRPF por franjas en BPC y sueldo líquido en Excel.",
    herramienta: "Excel (desktop o web)",
    tiempo: "25 min",
    bullets: [
      "Aporte jubilatorio personal (15 %) y FRL (0,10 %) según BPS",
      "Tasas FONASA según umbral de 2,5 BPC, hijos y cónyuge a cargo",
      "Escala mensual de IRPF 2026 con BPC oficial = $6.864 (Decreto 11/026)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Descuentos", resumen: "BPS, FONASA, FRL, IRPF", anchorId: "paso-1-descuentos", icono: "table" },
    { numero: 2, titulo: "Parametros", resumen: "Tasas y BPC 2026", anchorId: "paso-2-parametros", icono: "settings" },
    { numero: 3, titulo: "BPS y FRL", resumen: "15 % + 0,10 %", anchorId: "paso-3-bps-frl", icono: "code" },
    { numero: 4, titulo: "FONASA", resumen: "Situación familiar", anchorId: "paso-4-fonasa", icono: "shield" },
    { numero: 5, titulo: "IRPF BPC", resumen: "Franjas con BUSCARX", anchorId: "paso-5-irpf-buscarx", icono: "layers" },
    { numero: 6, titulo: "Sueldo líquido", resumen: "Neto y empleador", anchorId: "paso-6-sueldo-liquido", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Sueldo nominal mensual en pesos uruguayos", "Situación familiar para FONASA (hijos o cónyuge a cargo)"],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-descuentos",
      titulo: "Qué descuentos tiene un sueldo en Uruguay",
      esPasoHowTo: true,
      parrafos: [
        "En el régimen general de Industria y Comercio, todo sueldo nominal mensual tiene tres aportes personales obligatorios de seguridad social (jubilatorio BPS, FONASA y FRL) más el IRPF cuando la remuneración supera el mínimo no imponible de 7 BPC.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-parametros",
      titulo: "Hoja Parametros: tasas y franjas con fuente oficial",
      esPasoHowTo: true,
      parrafos: [
        "Guarda en Parametros la BPC 2026 oficial ($6.864 según Decreto N.° 11/026), el aporte jubilatorio (15 %), el FRL (0,10 %) y las tasas de FONASA e IRPF publicadas por BPS y DGI.",
      ],
      tabla: {
        caption: "Aportes personales y franjas IRPF 2026 (BPC = $6.864, fuente: BPS / DGI).",
        encabezados: ["Concepto", "Tasa / Tramo", "Observación"],
        filas: [
          ["Jubilatorio BPS", "15 %", "Sobre sueldo nominal"],
          ["FRL", "0,10 %", "Fondo de Reconversión Laboral"],
          ["FONASA (≤ 2,5 BPC)", "3 % / 5 %", "Según cónyuge a cargo"],
          ["FONASA (> 2,5 BPC)", "4,5 % / 6 % / 6,5 % / 8 %", "Según hijos y/o cónyuge a cargo"],
          ["IRPF Cat. II", "0 % a 36 %", "Exento hasta 7 BPC ($48.048)"],
        ],
      },
    },
    {
      id: "paso-3-bps-frl",
      titulo: "Aporte jubilatorio (BPS) y Fondo de Reconversión Laboral",
      esPasoHowTo: true,
      parrafos: [
        "El aporte jubilatorio personal equivale al 15 % del nominal y el FRL al 0,10 %. Ambos se calculan multiplicando directamente el nominal por la celda de Parametros.",
      ],
      codigos: [
        {
          titulo: "BPS y FRL en Excel",
          lenguaje: "excel",
          codigo: "BPS: =REDONDEAR(B2*Parametros!B2;2)\nFRL: =REDONDEAR(B2*Parametros!B3;2)",
          codigoEn: "BPS: =ROUND(B2*Parametros!B2,2)\nFRL: =ROUND(B2*Parametros!B3,2)",
        },
      ],
    },
    {
      id: "paso-4-fonasa",
      titulo: "FONASA según tu situación familiar",
      esPasoHowTo: true,
      parrafos: [
        "Para remuneraciones superiores a 2,5 BPC ($17.160), la tasa de FONASA es 4,5 % sin carga familiar, 6 % con hijos a cargo, 6,5 % con cónyuge sin hijos y 8 % con hijos y cónyuge.",
      ],
    },
    {
      id: "paso-5-irpf-buscarx",
      titulo: "IRPF por franjas en BPC con BUSCARX",
      esPasoHowTo: true,
      parrafos: [
        "El IRPF es un impuesto progresivo por tramos medidos en BPC (hasta 7 BPC es 0 %, de 7 a 10 BPC 10 %, de 10 a 15 BPC 15 %, y así hasta 36 %). Sobre el impuesto primario se descuentan las deducciones proporcionales por aportes personales e hijos a cargo.",
      ],
    },
    {
      id: "paso-6-sueldo-liquido",
      titulo: "Sueldo líquido y costo para el empleador",
      esPasoHowTo: true,
      parrafos: [
        "El sueldo líquido resulta de restar BPS, FONASA, FRL e IRPF al nominal. Para calcular también tu licencia anual y el pago adicional de descanso, revisa nuestra guía de [salario vacacional en Excel para Uruguay](/uy/guias/salario-vacacional-excel-uruguay).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Aplicar una tasa fija de FONASA del 4,5 % a toda la nómina", causa: "Omitir hijos o cónyuge a cargo declarados ante BPS.", solucion: "Usa un selector de situación familiar en la planilla." },
    { error: "Calcular IRPF directo sobre el total en lugar de hacerlo por franjas", causa: "Multiplicar todo el nominal por la tasa marginal.", solucion: "Calcula cada tramo progresivo por separado y resta el crédito de deducciones." },
    { error: "Usar la BPC del año anterior", causa: "No actualizar la constante en la hoja Parametros.", solucion: "Actualiza la BPC en Parametros ($6.864 para 2026) cada enero." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de liquidación (.xlsx)",
    descripcion: "Incluye hoja Parametros con tasas BPS, FONASA, FRL y BPC 2026, más cálculo automático por trabajador.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.liquidacionSueldoUy,
  faqs: [
    { q: "¿Cuánto se descuenta del sueldo en Uruguay?", a: "Como mínimo se descuenta 15 % de aporte jubilatorio BPS, 0,10 % de FRL y entre 3 % y 8 % de FONASA, más IRPF si superas 7 BPC." },
    { q: "¿Qué es el aporte a FONASA y cuánto es?", a: "Es el aporte al Fondo Nacional de Salud; para sueldos mayores a 2,5 BPC va de 4,5 % (sin cargas) a 8 % (con hijos y cónyuge)." },
    { q: "¿Cómo se calcula el IRPF sobre el sueldo?", a: "Se aplica la escala progresiva por franjas en BPC (0 % hasta 7 BPC) y se restan las deducciones por aportes personales y cargas." },
    { q: "¿Qué es el FRL?", a: "Es el Fondo de Reconversión Laboral, con un aporte personal del 0,10 % sobre el sueldo nominal." },
    { q: "¿Cómo se calcula el salario vacacional?", a: "Equivale al 100 % del jornal líquido de vacaciones multiplicado por los días de licencia generados." },
  ],
  relacionadas: [
    "salario-vacacional-excel-uruguay",
    "liquidacion-de-sueldo-en-excel-chile",
    "recibo-de-sueldo-excel-argentina",
  ],
  enlacesExternos: [
    { label: "Aportes personales y tasas FONASA", url: "https://www.bps.gub.uy", fuente: "BPS Uruguay" },
    { label: "IRPF y valor vigente de la BPC", url: "https://www.gub.uy/direccion-general-impositiva", fuente: "DGI Uruguay" },
    { label: "Normativa laboral (Leyes 12.590 y 16.101)", url: "https://www.impo.com.uy", fuente: "IMPO" },
  ],
  enlacesInternosExtra: [
    { label: "Calculadoras laborales de Uruguay", href: "/uy/calculadoras", descripcion: "Liquidación de sueldo y salario vacacional en Excel." },
  ],
  herramientasHowTo: ["Microsoft Excel o Google Sheets"],
};
