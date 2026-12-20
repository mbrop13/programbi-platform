/**
 * Datos de la matriz de decisión interactiva para
 * /guias/power-bi-vs-excel-vs-sql-por-donde-empezar
 * y proyección como TarjetaGuia para el hub /guias.
 */

import type { TarjetaGuia } from "@/lib/guias/hub";

export type RolId =
  | "planillas"
  | "postular_analista"
  | "finanzas"
  | "operaciones"
  | "cambio_carrera"
  | "tech_bd";

export type ObjetivoId =
  | "conseguir_trabajo"
  | "automatizar_reportes"
  | "analizar_ventas"
  | "crecer_puesto";

export interface OpcionMatriz<T extends string> {
  id: T;
  label: string;
  detalle: string;
}

export interface PasoRutaMatriz {
  herramienta: "Excel" | "SQL" | "Power BI";
  porQue: string;
}

export interface RecomendacionMatriz {
  orden: [PasoRutaMatriz, PasoRutaMatriz, PasoRutaMatriz];
  resumen: string;
  curso: {
    slug: "excel" | "sql-server" | "power-bi" | "analisis-de-datos";
    nombre: string;
    href: string;
  };
  codigoClave: string;
}

export const ROLES_MATRIZ: OpcionMatriz<RolId>[] = [
  {
    id: "planillas",
    label: "Trabajo con planillas y reportes",
    detalle: "Ya usas Excel en el día a día",
  },
  {
    id: "postular_analista",
    label: "Quiero postular a Analista de Datos",
    detalle: "Busco entrar a mi primer rol de datos",
  },
  {
    id: "finanzas",
    label: "Finanzas o contabilidad",
    detalle: "Cierres, presupuestos, KPIs y flujo de caja",
  },
  {
    id: "operaciones",
    label: "Operaciones o logística",
    detalle: "Inventarios, despachos y tableros diarios",
  },
  {
    id: "cambio_carrera",
    label: "Cambio a datos desde otra área",
    detalle: "Partiendo casi desde cero en BI",
  },
  {
    id: "tech_bd",
    label: "Programo o trabajo con bases de datos",
    detalle: "Ya conozco tablas, scripts o ERP",
  },
];

export const OBJETIVOS_MATRIZ: OpcionMatriz<ObjetivoId>[] = [
  {
    id: "conseguir_trabajo",
    label: "Conseguir trabajo en datos",
    detalle: "Pasar filtros y pruebas técnicas",
  },
  {
    id: "automatizar_reportes",
    label: "Automatizar reportes",
    detalle: "Dejar de copiar y pegar archivos",
  },
  {
    id: "analizar_ventas",
    label: "Analizar ventas y negocio",
    detalle: "Dashboards claros para gerencia",
  },
  {
    id: "crecer_puesto",
    label: "Crecer en mi puesto actual",
    detalle: "Entregar mejores análisis sin cambiar de área",
  },
];

const CURSOS_MATRIZ = {
  excel: {
    slug: "excel" as const,
    nombre: "Excel en vivo",
    href: "/cursos/excel",
  },
  sql: {
    slug: "sql-server" as const,
    nombre: "SQL Server en vivo",
    href: "/cursos/sql-server",
  },
  powerBi: {
    slug: "power-bi" as const,
    nombre: "Power BI en vivo",
    href: "/cursos/power-bi",
  },
  analisis: {
    slug: "analisis-de-datos" as const,
    nombre: "Análisis de Datos (SQL, Power BI y Python)",
    href: "/cursos/analisis-de-datos",
  },
};

export function evaluarMatrizDecision(
  rol: RolId,
  objetivo: ObjetivoId
): RecomendacionMatriz {
  // Prioridad: si el rol ya es técnico en bases de datos
  if (rol === "tech_bd") {
    if (objetivo === "conseguir_trabajo") {
      return {
        orden: [
          { herramienta: "SQL", porQue: "Profundiza CTE, window functions y optimización para entrevistas." },
          { herramienta: "Power BI", porQue: "Traduce tus consultas en modelos estrella y tableros ejecutivos." },
          { herramienta: "Excel", porQue: "Úsalo como capa rápida de validación y entrega puntual a negocio." },
        ],
        resumen:
          "Ya tienes ventaja en el acceso a los datos. El salto más rentable es combinar SQL analítico con modelado en Power BI para mostrar impacto de negocio.",
        curso: CURSOS_MATRIZ.analisis,
        codigoClave: "sql-powerbi-excel",
      };
    }
    return {
      orden: [
        { herramienta: "Power BI", porQue: "Conecta tus bases existentes y publica reportes interactivos automáticos." },
        { herramienta: "SQL", porQue: "Crea vistas limpias para simplificar el trabajo de DAX." },
        { herramienta: "Excel", porQue: "Mantén compatibilidad para exportaciones puntuales de finanzas o gerencia." },
      ],
      resumen:
        "Como ya te manejas con bases de datos, empezar por Power BI te permite convertir datos crudos en tableros listos para decisión en poco tiempo.",
      curso: CURSOS_MATRIZ.powerBi,
      codigoClave: "powerbi-sql-excel",
    };
  }

  // Si quiere postular específicamente a Analista de Datos
  if (rol === "postular_analista" || objetivo === "conseguir_trabajo") {
    return {
      orden: [
        { herramienta: "SQL", porQue: "Es el filtro técnico más habitual en procesos de selección de datos." },
        { herramienta: "Power BI", porQue: "Te permite construir un portafolio visual con modelo estrella y DAX." },
        { herramienta: "Excel", porQue: "Cubre validaciones rápidas y pruebas prácticas de tablas dinámicas y búsquedas." },
      ],
      resumen:
        "Para postular a roles de Analista de Datos, el orden más efectivo es asegurar SQL primero, sumar Power BI para mostrar entregables y reforzar Excel para el trabajo diario.",
      curso: rol === "postular_analista" ? CURSOS_MATRIZ.analisis : CURSOS_MATRIZ.sql,
      codigoClave: "sql-powerbi-excel",
    };
  }

  // Quien ya trabaja con planillas o en finanzas/operaciones y quiere automatizar o analizar ventas
  if (
    (rol === "planillas" || rol === "finanzas" || rol === "operaciones") &&
    (objetivo === "automatizar_reportes" || objetivo === "analizar_ventas")
  ) {
    return {
      orden: [
        { herramienta: "Power BI", porQue: "Automatiza consolidaciones con Power Query y reemplaza archivos pesados." },
        { herramienta: "Excel", porQue: "Pule las bases y fórmulas que todavía alimentan cierres o plantillas." },
        { herramienta: "SQL", porQue: "Te da independencia cuando necesites consultar el ERP o base de datos sin pedir reportes." },
      ],
      resumen:
        "Si ya usas planillas cada semana, partir por Power BI te da retorno inmediato: conectas tus archivos actuales, automatizas la limpieza y publicas tableros actualizables.",
      curso: CURSOS_MATRIZ.powerBi,
      codigoClave: "powerbi-excel-sql",
    };
  }

  // Quien parte desde otra área o quiere crecer desde base en planillas
  if (rol === "cambio_carrera") {
    return {
      orden: [
        { herramienta: "Excel", porQue: "Construye la lógica tabular, fórmulas condicionales y lectura de KPIs." },
        { herramienta: "SQL", porQue: "Aprende a extraer y cruzar tablas reales de negocio sin depender de terceros." },
        { herramienta: "Power BI", porQue: "Integra todo en un modelo de datos y tableros interactivos." },
      ],
      resumen:
        "Si vienes de otra área, empezar por Excel te da una base tangible sin barrera técnica, luego SQL ordena cómo piensas en tablas y Power BI corona tu flujo de reporte.",
      curso: objetivo === "crecer_puesto" ? CURSOS_MATRIZ.excel : CURSOS_MATRIZ.analisis,
      codigoClave: "excel-sql-powerbi",
    };
  }

  // Default: finanzas / operaciones / planillas con objetivo crecer en el puesto
  return {
    orden: [
      { herramienta: "Excel", porQue: "Domina búsquedas, tablas dinámicas y control de errores en reportes diarios." },
      { herramienta: "Power BI", porQue: "Da el salto a tableros dinámicos conectados a múltiples fuentes." },
      { herramienta: "SQL", porQue: "Incorpora consultas directas cuando tus volúmenes de datos crezcan." },
    ],
    resumen:
      "Para crecer dentro de tu puesto actual conviene consolidar Excel primero, dar luego el paso a Power BI para mejorar la visibilidad de tus reportes y sumar SQL al escalar el volumen.",
    curso: CURSOS_MATRIZ.excel,
    codigoClave: "excel-powerbi-sql",
  };
}

/**
 * Tarjetas de las 2 guías comparativas para incluirlas en el hub /guias
 * con el mismo formato que el resto del catálogo.
 */
export const TARJETAS_GUIAS_COMPARATIVAS: TarjetaGuia[] = [
  {
    path: "/guias/cursos-datos-en-vivo-vs-grabados",
    title: "Cursos de datos en vivo vs grabados: cuál elegir | ProgramBI",
    h1: "Cursos de datos en vivo vs grabados: cuál te conviene según cómo aprendes",
    description:
      "Compara clases en vivo con profesor y cursos grabados para aprender Power BI, SQL, Excel o Python: dudas, ritmo, proyectos y forma de pago.",
    course: "analisis-de-datos",
    courseName: "Análisis de Datos",
    country: "cl",
    countryName: "Chile",
    countryOrder: 0,
    updated: "2026-12-20",
    updatedLabel: "20 dic 2026",
    accentColor: "#1890FF",
    readingMinutes: 6,
    herramienta: "Datos",
    nivel: "Decisión",
  },
  {
    path: "/guias/power-bi-vs-excel-vs-sql-por-donde-empezar",
    title: "Power BI vs Excel vs SQL: por dónde empezar | ProgramBI",
    h1: "Power BI vs Excel vs SQL: por dónde empezar según tu rol y objetivo",
    description:
      "Matriz de decisión para elegir por dónde empezar entre Excel, SQL y Power BI según tu rol y objetivo laboral, con una ruta de aprendizaje sugerida.",
    course: "power-bi",
    courseName: "Power BI",
    country: "cl",
    countryName: "Chile",
    countryOrder: 0,
    updated: "2026-12-20",
    updatedLabel: "20 dic 2026",
    accentColor: "#d97706",
    readingMinutes: 6,
    herramienta: "Power BI",
    nivel: "Decisión",
  },
];
