import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "reajuste-sueldo-ipc-excel",
  pais: "cl",
  title: "Reajuste de sueldos por IPC en Excel (plantilla RR. HH.)",
  meta: "Calcula el reajuste de sueldos por IPC en Excel: variación acumulada, nuevo sueldo y diferencia por trabajador. Calculadora y plantilla gratis para RR. HH.",
  h1: "Reajuste de sueldos por IPC en Excel: calculadora y plantilla para RR. HH.",
  subtitle:
    "Calcula la variación acumulada del IPC oficial del INE entre dos meses, aplica topes o pisos si tu convenio lo exige y proyecta el costo total para tu nómina.",
  keywordPrincipal: "reajuste de sueldo por ipc",
  keywords: [
    "reajuste sueldo ipc excel",
    "calcular reajuste sueldo ipc chile",
    "planilla rrhh reajuste ipc",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT15M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "reajuste-sueldo-ipc-cl",
  en30Segundos: {
    queLogras: "Reajustar sueldos individuales o una nómina completa en Excel usando la serie oficial del IPC del INE.",
    herramienta: "Excel (desktop o web)",
    tiempo: "15 min",
    bullets: [
      "Fórmula de variación acumulada: (IPC_término ÷ IPC_inicio) − 1",
      "Aplicación de tope máximo o piso mínimo porcentual por trabajador",
      "Resumen del costo mensual y anual del reajuste para Recursos Humanos",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "IPC acumulado", resumen: "Razón entre índices", anchorId: "paso-1-ipc-acumulado", icono: "chart" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "Serie INE con fecha", anchorId: "paso-2-parametros", icono: "database" },
    { numero: 3, titulo: "Tope o piso", resumen: "MIN y MAX en %", anchorId: "paso-3-tope-piso", icono: "settings" },
    { numero: 4, titulo: "Nómina completa", resumen: "Fórmula masiva", anchorId: "paso-4-nomina-masiva", icono: "table" },
    { numero: 5, titulo: "Costo empresa", resumen: "Diferencia mensual/anual", anchorId: "paso-5-costo-empresa", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Serie mensual del IPC del INE (Base 2023 = 100)", "Sueldo base actual de cada trabajador"],
    compatibilidadMacWeb: "Compatible con Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-ipc-acumulado",
      titulo: "Qué IPC usar y cómo se acumula entre dos meses",
      esPasoHowTo: true,
      parrafos: [
        "Para reajustar sueldos entre dos fechas no se suman las variaciones mensuales simples: se divide el índice IPC del mes de término por el índice IPC del mes de inicio y se resta 1. Puedes consultar la serie oficial actualizada en nuestra [calculadora de IPC Chile](/datos/inflacion).",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-parametros",
      titulo: "Hoja Parametros con la serie del INE y su fecha",
      esPasoHowTo: true,
      parrafos: [
        "Coloca el IPC de inicio y el IPC de término publicados por el INE en Parametros junto a su fecha de referencia. El mismo método sirve para contratos inmobiliarios como explicamos en [reajuste de arriendo por IPC](/guias/reajuste-arriendo-ipc-excel).",
      ],
    },
    {
      id: "paso-3-tope-piso",
      titulo: "Reajuste de un sueldo con tope o piso",
      esPasoHowTo: true,
      parrafos: [
        "Si tu política o convenio colectivo fija un tope máximo o un piso mínimo de reajuste, envuelve el porcentaje calculado con MIN y MAX antes de multiplicarlo por el sueldo actual.",
      ],
      codigos: [
        {
          titulo: "Nuevo sueldo con tope opcional",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B2*(1+MIN(Parametros!$B$4;Parametros!$B$5));0)",
          codigoEn: "=ROUND(B2*(1+MIN(Parametros!$B$4,Parametros!$B$5)),0)",
        },
      ],
    },
    {
      id: "paso-4-nomina-masiva",
      titulo: "Reajuste masivo de una nómina completa",
      esPasoHowTo: true,
      parrafos: [
        "Convierte la tabla de trabajadores en Tabla oficial (Ctrl + T) para que cada fila tome automáticamente el porcentaje desde Parametros y luego actualiza tus [liquidaciones de sueldo en Excel](/guias/liquidacion-de-sueldo-en-excel-chile).",
      ],
    },
    {
      id: "paso-5-costo-empresa",
      titulo: "Costo total del reajuste para la empresa",
      esPasoHowTo: true,
      parrafos: [
        "Suma la columna de diferencia mensual (nuevo sueldo menos sueldo anterior) y multiplícala por 12 para presupuestar el impacto anual en remuneraciones.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Sumar variaciones mensuales en vez de multiplicar factores", causa: "Ignorar el efecto compuesto de la inflación.", solucion: "Usa (IPC_fin / IPC_inicio) - 1 directamente sobre el índice base 2023=100." },
    { error: "Olvidar referencias absolutas ($) en la tasa de Parametros", causa: "Al arrastrar la fórmula hacia abajo apunta a celdas vacías.", solucion: "Fija la celda de porcentaje con $B$4." },
    { error: "Usar el IPC de 12 meses cuando el trabajador ingresó hace 6 meses", causa: "Aplicar un periodo distinto al pactado.", solucion: "Ajusta el mes de inicio al mes de ingreso o último reajuste." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de reajuste por IPC (.xlsx)",
    descripcion: "Incluye hoja Parametros con variación INE y tabla de nómina con tope opcional y costo total mensual.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.reajusteSueldoIpcCl,
  faqs: [
    { q: "¿Cómo se calcula el reajuste de un sueldo por IPC?", a: "Multiplicando el sueldo actual por (IPC_término / IPC_inicio) y redondeando al peso entero." },
    { q: "¿Qué IPC se usa para reajustar, el de 12 meses o el del periodo?", a: "El del periodo pactado en tu contrato o convenio colectivo (anual, semestral o desde el ingreso)." },
    { q: "¿Se puede reajustar solo cuando el IPC supera un monto?", a: "Sí, usando la función SI() en Excel para activar el reajuste solo cuando la variación acumulada supere el umbral definido." },
    { q: "¿Cómo reajusto la nómina de toda la empresa en Excel?", a: "Centraliza la variación en la hoja Parametros y referencia esa celda con $ en toda la tabla de trabajadores." },
    { q: "¿Dónde veo el IPC oficial?", a: "En el Instituto Nacional de Estadísticas (ine.gob.cl) o en nuestra calculadora de inflación actualizada." },
  ],
  relacionadas: [
    "reajuste-arriendo-ipc-excel",
    "liquidacion-de-sueldo-en-excel-chile",
    "uf-utm-ipc-en-excel-automatico",
  ],
  enlacesExternos: [
    { label: "Índice de Precios al Consumidor (IPC)", url: "https://www.ine.gob.cl", fuente: "INE Chile" },
  ],
  enlacesInternosExtra: [
    { label: "Calculadora de IPC Chile", href: "/datos/inflacion", descripcion: "Consulta variaciones acumuladas con la serie oficial del INE." },
  ],
  herramientasHowTo: ["Microsoft Excel o Google Sheets"],
};

export default guia;
