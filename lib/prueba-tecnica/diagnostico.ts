/**
 * Motor determinista de evaluación y recomendación de curso para
 * /herramientas/prueba-tecnica-datos.
 *
 * REGLAS DE NIVEL (explícitas y auditables):
 *   - "inicial":   puntaje total < 50%  (0 a 7 aciertos de 15)
 *   - "operativo": puntaje total 50–79% (8 a 11 aciertos de 15)
 *   - "listo":     puntaje total >= 80% (12 a 15 aciertos de 15)
 *
 * REGLAS DE RECOMENDACIÓN DE CURSO:
 *   1. Si las 3 áreas están >= 80% (perfil sólido), se recomienda
 *      `/cursos/analisis-de-datos` para consolidar el nivel avanzado y sumar Python.
 *   2. Si las 3 áreas están < 60%, o la brecha entre el área más alta y la más
 *      baja es <= 20 puntos porcentuales (brechas repartidas), se recomienda
 *      `/cursos/analisis-de-datos`.
 *   3. En caso contrario, se recomienda el curso del área con menor puntaje
 *      (desempate por peso en entrevistas técnicas: sql -> power_bi -> excel):
 *        - excel    -> /cursos/excel
 *        - sql      -> /cursos/sql-server
 *        - power_bi -> /cursos/power-bi
 */

import {
  AREAS_META,
  PREGUNTAS_PRUEBA_TECNICA,
  type AreaId,
  type OpcionId,
  type PreguntaTecnica,
} from "./preguntas";

export type NivelId = "inicial" | "operativo" | "listo";

export interface ResultadoArea {
  area: AreaId;
  label: string;
  shortLabel: string;
  color: string;
  aciertos: number;
  total: number;
  porcentaje: number;
  fortalezas: string[];
  brechas: string[];
}

export interface RevisionPregunta {
  pregunta: PreguntaTecnica;
  respuestaUsuario: OpcionId | null;
  esCorrecta: boolean;
}

export interface CursoRecomendado {
  slug: string;
  nombre: string;
  href: string;
  motivo: string;
  areaEnfoque: AreaId | "integral";
}

export interface PlanEstudioPaso {
  orden: number;
  areaLabel: string;
  prioridad: "Alta" | "Media" | "Refuerzo";
  foco: string;
  acciones: string[];
  enlaces: { label: string; href: string }[];
}

export interface DiagnosticoResultado {
  aciertosTotal: number;
  totalPreguntas: number;
  porcentajeTotal: number;
  nivel: {
    id: NivelId;
    label: string;
    resumen: string;
  };
  areas: ResultadoArea[];
  cursoRecomendado: CursoRecomendado;
  planEstudio: PlanEstudioPaso[];
  revision: RevisionPregunta[];
}

const AREA_ORDER: AreaId[] = ["excel", "sql", "power_bi"];
const TIE_BREAKER: Record<AreaId, number> = {
  sql: 0,
  power_bi: 1,
  excel: 2,
};

function calcularNivel(porcentajeTotal: number): DiagnosticoResultado["nivel"] {
  if (porcentajeTotal >= 80) {
    return {
      id: "listo",
      label: "Analista listo para entrevista",
      resumen:
        "Resuelves con criterio la mayoría de los casos prácticos de Excel, SQL y Power BI/DAX. Conviene pulir los temas que fallaste y practicar casos de negocio con tiempo.",
    };
  }
  if (porcentajeTotal >= 50) {
    return {
      id: "operativo",
      label: "Operativo",
      resumen:
        "Tienes base útil para trabajar con reportes y consultas, pero aparecieron brechas puntuales que suelen evaluarse en pruebas técnicas reales.",
    };
  }
  return {
    id: "inicial",
    label: "Inicial",
    resumen:
      "Conviene fortalecer fundamentos prácticos en orden antes de postular a cargos analíticos: primero limpieza y lógica en Excel, luego consultas SQL y modelado en Power BI.",
  };
}

function recomendarCurso(areas: ResultadoArea[], porcentajeTotal: number): CursoRecomendado {
  const pcts = areas.map((a) => a.porcentaje);
  const maxPct = Math.max(...pcts);
  const minPct = Math.min(...pcts);
  const todasAltas = pcts.every((p) => p >= 80);
  const todasBajas = pcts.every((p) => p < 60);
  const brechaPareja = maxPct - minPct <= 20;

  if (todasAltas) {
    return {
      slug: "analisis-de-datos",
      nombre: "Análisis de Datos (SQL Server, Power BI y Python)",
      href: "/cursos/analisis-de-datos",
      motivo:
        "Superaste el 80% en las tres áreas. El siguiente salto natural es consolidar el nivel avanzado de SQL Server y Power BI e incorporar Python en el mismo programa en vivo.",
      areaEnfoque: "integral",
    };
  }

  if (todasBajas || (brechaPareja && porcentajeTotal < 80)) {
    return {
      slug: "analisis-de-datos",
      nombre: "Análisis de Datos (SQL Server, Power BI y Python)",
      href: "/cursos/analisis-de-datos",
      motivo:
        "Tus brechas están repartidas entre Excel, SQL y Power BI/DAX. Un programa integrador en vivo te permite avanzar con orden y resolver un proyecto completo de extremo a extremo.",
      areaEnfoque: "integral",
    };
  }

  const areaMasDebil = [...areas].sort(
    (a, b) => a.porcentaje - b.porcentaje || TIE_BREAKER[a.area] - TIE_BREAKER[b.area]
  )[0];
  const meta = AREAS_META[areaMasDebil.area];

  return {
    slug: meta.courseSlug,
    nombre: meta.courseName,
    href: `/cursos/${meta.courseSlug}`,
    motivo: `Tu brecha principal está en ${meta.label} (${areaMasDebil.aciertos}/${areaMasDebil.total}, ${areaMasDebil.porcentaje}%). Cerrar esa área primero es la forma más directa de subir tu puntaje en una prueba técnica.`,
    areaEnfoque: areaMasDebil.area,
  };
}

function construirPlanEstudio(areas: ResultadoArea[]): PlanEstudioPaso[] {
  const ordenadas = [...areas].sort(
    (a, b) => a.porcentaje - b.porcentaje || TIE_BREAKER[a.area] - TIE_BREAKER[b.area]
  );

  const recursosPorArea: Record<AreaId, { label: string; href: string }[]> = {
    excel: [
      { label: "Test de nivel de Excel", href: "/test-nivel/excel" },
      { label: "Plantillas Excel y BI", href: "/plantillas" },
      { label: "Curso Excel en vivo", href: "/cursos/excel" },
    ],
    sql: [
      { label: "Sandbox SQL interactivo", href: "/herramientas/practicar-sql" },
      { label: "Test de nivel de SQL", href: "/test-nivel/sql" },
      { label: "Plantillas y ejemplos SQL", href: "/plantillas" },
      { label: "Curso SQL Server en vivo", href: "/cursos/sql-server" },
    ],
    power_bi: [
      { label: "Conversor Excel a DAX", href: "/herramientas/excel-a-dax" },
      { label: "Guía de funciones DAX", href: "/guias/funciones-dax-mas-importantes" },
      { label: "Simulador PL-300", href: "/simulador-pl-300" },
    ],
  };

  return ordenadas.map((area, index) => {
    const prioridad: PlanEstudioPaso["prioridad"] =
      area.porcentaje < 60 ? "Alta" : area.porcentaje < 80 ? "Media" : "Refuerzo";

    const foco =
      area.brechas.length > 0
        ? `Reforzar: ${area.brechas.join(", ")}.`
        : "Buen dominio en los 5 casos; mantén ritmo con ejercicios de tiempo real.";

    const acciones: string[] = [];
    if (area.brechas.length > 0) {
      acciones.push(
        `Repasa cada concepto fallado (${area.brechas.slice(0, 2).join(" y ")}) replicando el caso sobre una tabla pequeña.`
      );
      if (area.area === "sql") {
        acciones.push("Escribe tus propias consultas probando nulos, LEFT JOIN con filtro en ON y CTE con ROW_NUMBER / LAG.");
      } else if (area.area === "power_bi") {
        acciones.push("Construye un modelo estrella simple y valida cada medida en una matriz filtrada por categoría y fecha.");
      } else {
        acciones.push("Practica fórmulas de búsqueda exacta, resúmenes condicionales y tablas dinámicas evitando distorsiones por ceros.");
      }
    } else {
      acciones.push(
        `Mantén soltura en ${area.label} resolviendo un caso práctico semanal con datos reales de negocio.`
      );
    }

    return {
      orden: index + 1,
      areaLabel: area.label,
      prioridad,
      foco,
      acciones,
      enlaces: recursosPorArea[area.area],
    };
  });
}

export function evaluarPruebaTecnica(
  respuestas: Partial<Record<string, OpcionId>>
): DiagnosticoResultado {
  const revision: RevisionPregunta[] = PREGUNTAS_PRUEBA_TECNICA.map((pregunta) => {
    const respuestaUsuario = respuestas[pregunta.id] ?? null;
    return {
      pregunta,
      respuestaUsuario,
      esCorrecta: respuestaUsuario === pregunta.correcta,
    };
  });

  const areas: ResultadoArea[] = AREA_ORDER.map((areaId) => {
    const meta = AREAS_META[areaId];
    const items = revision.filter((r) => r.pregunta.area === areaId);
    const aciertos = items.filter((r) => r.esCorrecta).length;
    const total = items.length;
    const porcentaje = total > 0 ? Math.round((aciertos / total) * 100) : 0;
    const fortalezas = items.filter((r) => r.esCorrecta).map((r) => r.pregunta.concepto);
    const brechas = items.filter((r) => !r.esCorrecta).map((r) => r.pregunta.concepto);

    return {
      area: areaId,
      label: meta.label,
      shortLabel: meta.shortLabel,
      color: meta.color,
      aciertos,
      total,
      porcentaje,
      fortalezas,
      brechas,
    };
  });

  const aciertosTotal = revision.filter((r) => r.esCorrecta).length;
  const totalPreguntas = revision.length;
  const porcentajeTotal =
    totalPreguntas > 0 ? Math.round((aciertosTotal / totalPreguntas) * 100) : 0;

  return {
    aciertosTotal,
    totalPreguntas,
    porcentajeTotal,
    nivel: calcularNivel(porcentajeTotal),
    areas,
    cursoRecomendado: recomendarCurso(areas, porcentajeTotal),
    planEstudio: construirPlanEstudio(areas),
    revision,
  };
}
