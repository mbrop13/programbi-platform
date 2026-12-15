import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const tasas = PARAMETROS_CL.retencionHonorariosPorAnio.valor;

const guia: GuiaPasoAPaso = {
  slug: "boleta-de-honorarios-2027-calculadora-excel",
  pais: "cl",
  title: "Boleta de honorarios 2027: calculadora y retención 16 %",
  meta: "Calculadora de boleta de honorarios 2027: de bruto a líquido y de líquido a bruto con retención del 16 %. Plantilla Excel gratis, según el SII.",
  h1: "Boleta de honorarios 2027: calcula la retención del 16 % (bruto y líquido)",
  subtitle:
    "Calcula al instante cuánto retiene el SII en 2027 según la Ley 21.133, convierte de líquido a bruto sin errores y lleva el registro mensual en Excel.",
  keywordPrincipal: "boleta de honorarios 2027",
  keywords: [
    "boleta de honorarios 2027",
    "retencion boleta honorarios 2027 16%",
    "calcular boleta de honorarios bruto a liquido",
    "de liquido a bruto boleta honorarios",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT15M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "boleta-honorarios-cl",
  en30Segundos: {
    queLogras: "Calcular boletas brutas y líquidas en 2027 con la tasa oficial del 16 % y registrar tus retenciones en Excel.",
    herramienta: "Excel (desktop o web)",
    tiempo: "15 min",
    bullets: [
      "Tasa de retención 2027 confirmada en 16 % según la escala gradual de la Ley 21.133 (SII)",
      "Fórmula exacta para pasar de líquido pactado a monto bruto: bruto = líquido ÷ (1 − tasa)",
      "Reglas sobre quién retiene (emisor vs. receptor) y cómo se refleja en la Operación Renta",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Retención 2027", resumen: "Escala gradual 2025–2028", anchorId: "paso-1-retencion-2027", icono: "table" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Tabla por año", anchorId: "paso-2-hoja-parametros", icono: "settings" },
    { numero: 3, titulo: "Bruto a líquido", resumen: "Retención y pago", anchorId: "paso-3-bruto-a-liquido", icono: "code" },
    { numero: 4, titulo: "Líquido a bruto", resumen: "Cálculo inverso", anchorId: "paso-4-liquido-a-bruto", icono: "refresh" },
    { numero: 5, titulo: "Quién retiene", resumen: "Emisor vs receptor", anchorId: "paso-5-quien-retiene", icono: "shield" },
    { numero: 6, titulo: "Operación Renta", resumen: "Uso de retenciones", anchorId: "paso-6-operacion-renta", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Excel Web",
    lista: [
      "Microsoft Excel o Google Sheets",
      "Monto bruto o líquido acordado con tu cliente",
      "Año tributario de emisión de la boleta (2025, 2026, 2027 o 2028)",
    ],
    compatibilidadMacWeb: "Todas las fórmulas (INDICE, COINCIDIR, REDONDEAR) funcionan en Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-retencion-2027",
      titulo: "Cuánto se retiene en 2027 y cómo sube cada año (aumento gradual)",
      esPasoHowTo: true,
      resumenHowTo: "Verifica la tasa de retención vigente por año según la Ley 21.133 publicada por el SII.",
      parrafos: [
        "La Ley 21.133 estableció un aumento gradual de la retención de impuestos en las boletas de honorarios para financiar las cotizaciones previsionales obligatorias de trabajadores independientes. Cada 1 de enero sube 0,75 puntos porcentuales hasta llegar al 17 % en 2028.",
        "Para el año comercial 2027 la tasa oficial es del 16 %. Si necesitas revisar cómo se aplica esta retención junto con un contrato dependiente, revisa también nuestra guía de [liquidación de sueldo en Excel](/guias/liquidacion-de-sueldo-en-excel-chile).",
      ],
      tabla: {
        caption: "Escala oficial de retención en boletas de honorarios según Ley 21.133 (SII).",
        encabezados: ["Año", "Tasa de retención", "Ejemplo bruto $1.000.000", "Líquido recibido"],
        filas: [
          ["2025", `${(tasas[2025] * 100).toFixed(2).replace(".", ",")} %`, "$145.000", "$855.000"],
          ["2026", `${(tasas[2026] * 100).toFixed(2).replace(".", ",")} %`, "$152.500", "$847.500"],
          ["2027", `${(tasas[2027] * 100).toFixed(0)} %`, "$160.000", "$840.000"],
          ["2028 (final)", `${(tasas[2028] * 100).toFixed(0)} %`, "$170.000", "$830.000"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "paso-2-hoja-parametros",
      titulo: "Hoja Parametros con la tasa por año y su fuente",
      esPasoHowTo: true,
      resumenHowTo: "Crea una hoja Parametros con el año, la tasa y la URL oficial del SII.",
      parrafos: [
        "En lugar de escribir 0,16 dentro de cada celda, guarda la escala de años en una hoja llamada Parametros. Así tu planilla sirve tanto para revisar boletas de 2026 (15,25 %) como para emitir en 2027 (16 %) y 2028 (17 %).",
        "En la hoja de cálculo busca la tasa según el año de la boleta con INDICE y COINCIDIR (o BUSCARX si usas Microsoft 365).",
      ],
      codigos: [
        {
          titulo: "Buscar tasa por año en Parametros",
          lenguaje: "excel",
          codigo: "=INDICE(Parametros!$B$2:$B$5;COINCIDIR(C2;Parametros!$A$2:$A$5;0))",
          codigoEn: "=INDEX(Parametros!$B$2:$B$5,MATCH(C2,Parametros!$A$2:$A$5,0))",
          nota: "C2 contiene el año de emisión (por ejemplo, 2027).",
        },
      ],
    },
    {
      id: "paso-3-bruto-a-liquido",
      titulo: "De bruto a líquido",
      esPasoHowTo: true,
      resumenHowTo: "Multiplica el bruto por la tasa de retención y réstalo para obtener el líquido.",
      parrafos: [
        "Cuando pactas honorarios brutos (por ejemplo $1.000.000 en 2027), la retención se calcula multiplicando el bruto por 16 % y redondeando al peso entero: $1.000.000 × 0,16 = $160.000. El líquido a recibir es $840.000.",
      ],
      codigos: [
        {
          titulo: "Retención y líquido desde monto bruto",
          lenguaje: "excel",
          codigo: "F2: =REDONDEAR(D2*E2;0)\nG2: =D2-F2",
          codigoEn: "F2: =ROUND(D2*E2,0)\nG2: =D2-F2",
          nota: "D2 es el monto bruto y E2 es la tasa traída desde Parametros.",
        },
      ],
    },
    {
      id: "paso-4-liquido-a-bruto",
      titulo: "De líquido a bruto: bruto = líquido ÷ (1 − tasa)",
      esPasoHowTo: true,
      resumenHowTo: "Divide el monto líquido por (1 menos la tasa) para obtener el bruto exacto.",
      parrafos: [
        "Un error muy frecuente es sumar 16 % al líquido. Si quieres recibir $840.000 líquidos en 2027 y multiplicas por 1,16 obtendrás $974.400, lo que tras retener el 16 % deja solo $818.496.",
        "La fórmula correcta divide por el complemento de la tasa: bruto = líquido ÷ (1 − 0,16) = $840.000 ÷ 0,84 = $1.000.000.",
      ],
      codigos: [
        {
          titulo: "Cálculo inverso de líquido a bruto",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B3/(1-B4);0)",
          codigoEn: "=ROUND(B3/(1-B4),0)",
          nota: "B3 es el líquido pactado y B4 es la tasa de retención (0,16 en 2027).",
        },
      ],
    },
    {
      id: "paso-5-quien-retiene",
      titulo: "Quién retiene y quién no (según el emisor y el receptor de la boleta)",
      esPasoHowTo: true,
      resumenHowTo: "Identifica si corresponde retención del receptor (empresa) o pago provisional del emisor.",
      parrafos: [
        "Según las reglas publicadas por el SII en su [portal de boletas de honorarios](https://www.sii.cl/destacados/boletas_honorarios/), cuando emites una boleta a una empresa o contribuyente de Primera Categoría que lleva contabilidad, el receptor actúa como agente retenedor: te descuenta el 16 % y lo declara en su Formulario 29.",
        "En cambio, si emites la boleta a una persona natural no obligada a retener (o eliges la opción de pago por el emisor), recibes el monto íntegro y eres tú quien debe declarar y pagar ese 16 % mensual como Pago Provisional Mensual (PPM) en el portal del SII, cálculo que puedes simular en [F29 en Excel](/guias/f29-iva-excel).",
      ],
    },
    {
      id: "paso-6-operacion-renta",
      titulo: "Cómo se usa la retención en la Operación Renta",
      esPasoHowTo: true,
      resumenHowTo: "Conecta las retenciones acumuladas del año con la declaración anual en abril.",
      parrafos: [
        "Todas las retenciones acumuladas entre enero y diciembre de 2027 se imputan primero al pago de tus cotizaciones previsionales obligatorias y al Impuesto Global Complementario en la [Operación Renta](/guias/operacion-renta-2027-excel) de abril del año siguiente.",
        "Si la suma retenida supera tus cotizaciones e impuesto determinado, la diferencia se devuelve; si falta, se paga el saldo.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Sumar 16 % al líquido en lugar de dividir por 0,84",
      causa: "Aplicar una regla directa de recargo en vez del despeje algebraico de bruto × (1 − tasa) = líquido.",
      solucion: "Usa siempre =REDONDEAR(liquido/(1-tasa);0) para que al retener el 16 % recibas exactamente el líquido pactado.",
    },
    {
      error: "Confundir la retención del 16 % con el IVA del 19 %",
      causa: "Las boletas de honorarios pertenecen a Segunda Categoría y no están afectas a IVA.",
      solucion: "Aplica únicamente la tasa vigente de la Ley 21.133 (16 % en 2027) publicada por el SII.",
    },
    {
      error: "No declarar el PPM cuando el cliente es persona natural",
      causa: "Asumir que toda boleta queda retenida automáticamente sin importar quién la recibe.",
      solucion: "Verifica en el encabezado de la boleta si figura «Con retención del emisor» y declárala mensualmente en el F29.",
    },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de boletas de honorarios (.xlsx)",
    descripcion:
      "Incluye hoja Parametros con la escala oficial 2025–2028 del SII, registro mensual automático y hoja de cálculo inverso de líquido a bruto.",
  },
  plantillaVistaPrevia: {
    hoja: "Liquido_a_Bruto",
    otrasHojas: ["Parametros", "Boletas_Mensuales"],
    filas: [
      ["B2", "Año de la boleta", "2027", "dato"],
      ["B3", "Líquido deseado (CLP)", "$840.000", "dato"],
      ["B4", "Tasa retención SII", "16,00%", "calculo"],
      ["B5", "Monto bruto a emitir", "$1.000.000", "resultado"],
      ["B6", "Retención en pesos", "$160.000", "resultado"],
    ],
  },
  plantillaArchivo: PLANTILLAS_GUIAS.boletasHonorarios2027Cl,
  faqs: [
    {
      q: "¿Cuánto retienen las boletas de honorarios en 2027?",
      a: "En 2027 la retención es del 16 % sobre el monto bruto, de acuerdo con la escala de aumento gradual de la Ley 21.133 publicada por el SII.",
    },
    {
      q: "¿Cómo calculo el monto bruto si quiero recibir un líquido exacto?",
      a: "Divide el monto líquido por (1 menos la tasa). En 2027, divide el líquido por 0,84 y redondea al entero más cercano.",
    },
    {
      q: "¿Por qué sube la retención cada año?",
      a: "La Ley 21.133 dispuso un incremento anual gradual desde 2020 hasta llegar al 17 % en 2028 para cubrir de forma progresiva las cotizaciones previsionales de independientes.",
    },
    {
      q: "¿Quién debe retener, yo o quien me paga?",
      a: "Si emites la boleta a una empresa o contribuyente de Primera Categoría, retiene quien paga. Si emites a una persona natural no obligada a retener, declaras y pagas el 16 % tú mismo en tu F29.",
    },
    {
      q: "¿Cómo se recupera la retención en la Operación Renta?",
      a: "Las retenciones acumuladas durante el año cubren primero tus cotizaciones previsionales obligatorias y el Impuesto Global Complementario; si sobra saldo, el SII solicita la devolución a Tesorería.",
    },
  ],
  relacionadas: [
    "operacion-renta-2027-excel",
    "liquidacion-de-sueldo-en-excel-chile",
    "calcular-finiquito-chile-excel",
  ],
  enlacesExternos: [
    {
      label: "Aumento gradual de retención de boletas de honorarios (Ley 21.133)",
      url: "https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html",
      fuente: "SII",
    },
    {
      label: "Portal de boletas de honorarios y reglas de retención",
      url: "https://www.sii.cl/destacados/boletas_honorarios/",
      fuente: "SII",
    },
    {
      label: "Texto oficial Ley 21.133 en Biblioteca del Congreso Nacional",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=1128420",
      fuente: "BCN",
    },
  ],
  enlacesInternosExtra: [
    {
      label: "Operación Renta 2027 en Excel",
      href: "/guias/operacion-renta-2027-excel",
      descripcion: "Simula cómo se cruzan tus retenciones anuales con cotizaciones e impuesto.",
    },
    {
      label: "Más calculadoras laborales y tributarias de Chile",
      href: "/calculadoras",
      descripcion: "Revisa todas las calculadoras con plantilla Excel gratuita.",
    },
  ],
  herramientasHowTo: ["Microsoft Excel o Google Sheets"],
};

export default guia;
