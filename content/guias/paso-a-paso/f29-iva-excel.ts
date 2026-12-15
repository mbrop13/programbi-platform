import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "f29-iva-excel",
  pais: "cl",
  title: "F29 en Excel: calcula el IVA a pagar y el PPM",
  meta: "Calcula el IVA del F29 en Excel: débito, crédito, remanente y PPM antes de declarar. Calculadora y plantilla gratis con fórmulas para pymes en Chile.",
  h1: "F29 en Excel: cuadra el IVA débito, el crédito y el PPM antes de declarar",
  subtitle:
    "Simula tu Formulario 29 mensual en Chile: calcula el IVA débito de ventas (19 %), el IVA crédito de compras, el arrastre de remanente y el PPM antes de entrar al portal del SII.",
  keywordPrincipal: "f29 en excel",
  keywords: [
    "f29 en excel",
    "calcular iva f29 chile excel",
    "plantilla f29 iva ppm chile",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT20M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "f29-iva-cl",
  en30Segundos: {
    queLogras: "Simular el IVA a pagar o remanente y el PPM del Formulario 29 en Excel antes de declarar en el SII.",
    herramienta: "Excel (desktop o web)",
    tiempo: "20 min",
    bullets: [
      "Tasa oficial del IVA en Chile: 19 % sobre ventas y compras netas con derecho a crédito",
      "Cálculo automático de IVA a pagar o remanente de crédito fiscal con MAX(0; ...)",
      "Vencimiento habitual del F29: día 12 del mes siguiente (o día 20 declarando por Internet)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué incluye", resumen: "Débito, crédito y PPM", anchorId: "paso-1-que-incluye", icono: "file" },
    { numero: 2, titulo: "Parametros", resumen: "Tasa IVA 19 % SII", anchorId: "paso-2-parametros", icono: "settings" },
    { numero: 3, titulo: "Débito y crédito", resumen: "Ventas vs compras", anchorId: "paso-3-debito-credito", icono: "code" },
    { numero: 4, titulo: "Remanente", resumen: "Crédito mes anterior", anchorId: "paso-4-remanente", icono: "refresh" },
    { numero: 5, titulo: "PPM", resumen: "Tasa de tu empresa", anchorId: "paso-5-ppm", icono: "table" },
    { numero: 6, titulo: "Total F29", resumen: "A pagar o remanente", anchorId: "paso-6-total", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Total neto de ventas y compras del mes", "Remanente del periodo anterior si existe", "Tasa de PPM vigente de tu empresa"],
    compatibilidadMacWeb: "Compatible con Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-que-incluye",
      titulo: "Qué incluye el F29 y qué se calcula aquí",
      esPasoHowTo: true,
      parrafos: [
        "El Formulario 29 concentra la declaración mensual de IVA y Pagos Provisionales Mensuales (PPM). Esta plantilla estima el débito, crédito, remanente y PPM para tu control previo; siempre debes validar la propuesta final en sii.cl.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-parametros",
      titulo: "Hoja Parametros: tasa de IVA y fuente",
      esPasoHowTo: true,
      parrafos: [
        "Guarda la tasa oficial del IVA (19 %) y la tasa de PPM propia de tu empresa en la hoja Parametros.",
      ],
    },
    {
      id: "paso-3-debito-credito",
      titulo: "IVA débito de las ventas y crédito de las compras",
      esPasoHowTo: true,
      parrafos: [
        "Multiplica las ventas netas por 19 % para el débito y las compras netas con derecho a crédito por 19 % para el crédito. Si necesitas llevar ordenadas tus ventas diarias revisa [control de ventas en Excel](/guias/control-de-ventas-en-excel).",
      ],
      codigos: [
        {
          titulo: "IVA Débito e IVA Crédito en Excel",
          lenguaje: "excel",
          codigo: "B5: =REDONDEAR(B2*Parametros!B2;0)\nB6: =REDONDEAR(B3*Parametros!B2;0)+B4",
          codigoEn: "B5: =ROUND(B2*Parametros!B2,0)\nB6: =ROUND(B3*Parametros!B2,0)+B4",
        },
      ],
    },
    {
      id: "paso-4-remanente",
      titulo: "Remanente de períodos anteriores",
      esPasoHowTo: true,
      parrafos: [
        "Si en el mes anterior el crédito superó al débito, el saldo favorable se arrastra como remanente sumándose al crédito fiscal del mes actual.",
      ],
    },
    {
      id: "paso-5-ppm",
      titulo: "PPM con la tasa de tu empresa",
      esPasoHowTo: true,
      parrafos: [
        "El Pago Provisional Mensual (PPM) es un anticipo mensual contra el impuesto anual a la renta y se calcula aplicando la tasa particular de tu empresa sobre las ventas netas del mes.",
      ],
    },
    {
      id: "paso-6-total",
      titulo: "Total a pagar o remanente",
      esPasoHowTo: true,
      parrafos: [
        "Si IVA débito > crédito + remanente, pagas la diferencia más el PPM. Si crédito + remanente > débito, el IVA queda en $0 y el exceso pasa a remanente para el próximo mes (y solo pagas el PPM). Complementa el cierre mensual con [conciliación bancaria en Excel](/guias/conciliacion-bancaria-excel).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Aplicar el 19 % sobre el total bruto en lugar del monto neto", causa: "Multiplicar facturas con IVA incluido por 0,19.", solucion: "Divide primero el bruto por 1,19 para obtener el neto antes de calcular el IVA." },
    { error: "Olvidar sumar el PPM cuando hay remanente de IVA", causa: "Creer que un F29 con remanente siempre queda en $0 total.", solucion: "El PPM es independiente del IVA y se paga igual si hubo ventas netas." },
    { error: "Confundir fecha límite del día 12 con la prórroga del día 20", causa: "Declarar presencialmente o sin cumplir requisitos de declaración por Internet.", solucion: "Revisa el calendario mensual del SII; por Internet con facturación electrónica el plazo general es el día 20." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla del F29 (.xlsx)",
    descripcion: "Incluye hoja Parametros con IVA 19 % y cálculo automático de débito, crédito, remanente y PPM.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.f29IvaPpmCl,
  faqs: [
    { q: "¿Qué es el formulario 29?", a: "Es la declaración mensual de impuestos donde se declara y paga el IVA, el PPM y retenciones como honorarios ante el SII." },
    { q: "¿Cómo se calcula el IVA a pagar?", a: "Restando el IVA crédito (de compras) y el remanente anterior al IVA débito (de ventas)." },
    { q: "¿Qué es el remanente de crédito fiscal?", a: "Es el saldo a favor que se genera cuando el IVA de tus compras supera al de tus ventas en un mes y se descuenta en los meses siguientes." },
    { q: "¿Qué es el PPM y cómo se calcula?", a: "Es el Pago Provisional Mensual a cuenta del Impuesto a la Renta, calculado multiplicando tus ventas netas por la tasa de PPM de tu empresa." },
    { q: "¿Cuándo vence el F29?", a: "El vencimiento general es el día 12 del mes siguiente, extendiéndose hasta el día 20 para quienes declaran por Internet cumpliendo los requisitos del SII." },
  ],
  relacionadas: [
    "control-de-ventas-en-excel",
    "conciliacion-bancaria-excel",
    "boleta-de-honorarios-2027-calculadora-excel",
  ],
  enlacesExternos: [
    {
      label: "Tasa general del IVA (19 %) — Preguntas frecuentes SII",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0572.htm",
      fuente: "SII Chile (15-12-2026)",
    },
    {
      label: "Declaración mensual y pago simultáneo F29 (IVA y PPM)",
      url: "https://www.sii.cl/servicios_online/1047-declaraciones_impuestos_mensuales-1048.html",
      fuente: "SII Chile (15-12-2026)",
    },
    {
      label: "D.L. 825 — Ley sobre Impuesto a las Ventas y Servicios",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=6369",
      fuente: "BCN (15-12-2026)",
    },
  ],
  enlacesInternosExtra: [
    { label: "Boleta de honorarios 2027", href: "/guias/boleta-de-honorarios-2027-calculadora-excel", descripcion: "Calcula retenciones del 16 % declaradas en el F29." },
  ],
  herramientasHowTo: ["Microsoft Excel"],
};

export default guia;
