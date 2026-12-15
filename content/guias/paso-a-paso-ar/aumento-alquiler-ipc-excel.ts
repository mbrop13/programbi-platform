import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "aumento-alquiler-ipc-excel",
  pais: "ar",
  title: "Aumento de alquiler por IPC en Excel (Argentina)",
  meta: "Calculá el aumento de tu alquiler por IPC u otro índice en Excel: ajuste mensual, trimestral o semestral. Calculadora y plantilla gratis para Argentina.",
  h1: "Cómo calcular el aumento de un alquiler por IPC en Excel (Argentina)",
  subtitle:
    "Calculá el porcentaje acumulado entre ajustes según las variaciones mensuales del índice que pactaste en tu contrato y armá un cronograma claro en Excel.",
  keywordPrincipal: "aumento de alquiler por ipc excel",
  keywords: [
    "aumento alquiler ipc argentina excel",
    "calcular ajuste alquiler trimestral ipc",
    "plantilla alquiler dnu 70 2023",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT15M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "alquiler-ipc-ar",
  en30Segundos: {
    queLogras: "Calcular el aumento acumulado de un alquiler en Argentina por IPC u otro índice pactado y proyectar próximos períodos.",
    herramienta: "Excel (desktop o web)",
    tiempo: "15 min",
    bullets: [
      "Marco vigente bajo DNU 70/2023: índice y frecuencia definidos por contrato entre las partes",
      "Fórmula compuesta exacta para acumular variaciones mensuales: (1+r1)×(1+r2)×… − 1",
      "Plantilla configurable para ajustes mensuales, trimestrales, cuatrimestrales o semestrales",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Contrato", resumen: "Índice y frecuencia", anchorId: "paso-1-contrato", icono: "settings" },
    { numero: 2, titulo: "Parametros", resumen: "Fuente INDEC / BCRA", anchorId: "paso-2-parametros", icono: "database" },
    { numero: 3, titulo: "Acumulado", resumen: "Variación compuesta", anchorId: "paso-3-variacion-acumulada", icono: "code" },
    { numero: 4, titulo: "Nuevo alquiler", resumen: "Cálculo por período", anchorId: "paso-4-nuevo-alquiler", icono: "table" },
    { numero: 5, titulo: "Proyección", resumen: "Próximos meses", anchorId: "paso-5-proyeccion", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Valor actual del alquiler", "Variaciones mensuales oficiales publicadas por el INDEC (IPC) o BCRA (ICL)"],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-contrato",
      titulo: "Qué índice y qué frecuencia de ajuste dice tu contrato",
      esPasoHowTo: true,
      parrafos: [
        "Para los contratos celebrados bajo el DNU 70/2023 rige la libertad de contratación entre las partes: el contrato define qué índice se aplica (por ejemplo IPC del INDEC o ICL del BCRA) y cada cuántos meses se actualiza (mensual, trimestral, cuatrimestral, semestral o anual).",
        "Los contratos firmados antes de la derogación de la ley anterior mantienen el índice y periodicidad estipulados en su texto original.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-parametros",
      titulo: "Hoja Parametros con la fuente oficial del índice",
      esPasoHowTo: true,
      parrafos: [
        "Cargá en Parametros las variaciones mensuales oficiales tomadas directamente de INDEC (para IPC) o del BCRA (para ICL), anotando el mes al que corresponde cada porcentaje.",
      ],
    },
    {
      id: "paso-3-variacion-acumulada",
      titulo: "Variación acumulada entre dos fechas",
      esPasoHowTo: true,
      parrafos: [
        "Nunca sumes porcentajes mensuales de forma lineal. Para obtener la inflación acumulada de un trimestre multiplicá los factores: (1 + r1) × (1 + r2) × (1 + r3) − 1.",
      ],
      codigos: [
        {
          titulo: "Factor compuesto en Excel",
          lenguaje: "excel",
          codigo: "=(1+Parametros!B3)*(1+Parametros!B4)*(1+Parametros!B5)-1",
          codigoEn: "=(1+Parametros!B3)*(1+Parametros!B4)*(1+Parametros!B5)-1",
        },
      ],
    },
    {
      id: "paso-4-nuevo-alquiler",
      titulo: "Nuevo alquiler con ajuste mensual, trimestral, semestral o anual",
      esPasoHowTo: true,
      parrafos: [
        "Multiplicá el alquiler vigente por (1 + variación acumulada) y redondeá al peso entero. El método es equivalente al que usamos en Chile en [reajuste de arriendo por IPC](/guias/reajuste-arriendo-ipc-excel).",
      ],
    },
    {
      id: "paso-5-proyeccion",
      titulo: "Proyección de los próximos meses",
      esPasoHowTo: true,
      parrafos: [
        "Podés armar una columna con escenarios mensuales para presupuestar el flujo de gastos del hogar o de tu empresa.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Sumar los porcentajes mensuales en vez de componerlos", causa: "Sumar 2,4 % + 2,7 % + 2,5 % da 7,60 % en lugar de 7,79 % compuesto.", solucion: "Multiplicá (1 + tasa) por cada mes del período." },
    { error: "Aplicar un índice distinto al firmado en el contrato", causa: "Confundir IPC con ICL.", solucion: "Revisá la cláusula de actualización de tu contrato vigente." },
    { error: "Redondear la variación antes de multiplicarla por el alquiler", causa: "Pérdida de precisión en decimales.", solucion: "Mantené la fórmula encadenada y redondeá recién en el monto final en pesos." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de ajuste de alquiler (.xlsx)",
    descripcion: "Planilla editable con hoja Parametros para cargar el IPC oficial de cada mes y proyectar el nuevo valor.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.aumentoAlquilerIpcAr,
  faqs: [
    { q: "¿Cómo se calcula el aumento de un alquiler por IPC?", a: "Componiendo las variaciones mensuales del período ((1+r1)×(1+r2)×… − 1) y multiplicando por el alquiler vigente." },
    { q: "¿Cada cuánto se actualiza un alquiler?", a: "Según lo pactado en tu contrato bajo el DNU 70/2023 (habitualmente trimestral o cuatrimestral)." },
    { q: "¿Qué índice se puede usar para actualizar un alquiler?", a: "Las partes pueden acordar IPC (INDEC), ICL (BCRA) u otro índice público definido en el contrato." },
    { q: "¿Dónde consulto el IPC oficial?", a: "En el sitio oficial del INDEC (indec.gob.ar) y, para el ICL, en el Banco Central (bcra.gob.ar)." },
    { q: "¿Cómo hago la proyección de mi alquiler en Excel?", a: "Aplicando el factor estimado en cada período de ajuste dentro de una tabla de meses consecutivos." },
  ],
  relacionadas: [
    "recibo-de-sueldo-excel-argentina",
    "calcular-aguinaldo-excel",
    "calcular-vacaciones-excel-argentina",
  ],
  enlacesExternos: [
    { label: "IPC oficial de Argentina", url: "https://www.indec.gob.ar", fuente: "INDEC" },
    { label: "Índice para Contratos de Locación (ICL)", url: "https://www.bcra.gob.ar", fuente: "BCRA" },
  ],
  enlacesInternosExtra: [
    { label: "Calculadoras laborales de Argentina", href: "/ar/calculadoras", descripcion: "Aguinaldo, recibo de sueldo, vacaciones y alquiler en Excel." },
  ],
  herramientasHowTo: ["Microsoft Excel o Google Sheets"],
};
