"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  CLASES_GRATIS,
  formatearProximaClaseGratis,
  proximaClaseGratis,
} from "@/config/clases-gratis";
import { getCourseBySlug } from "@/lib/data/courses";

interface Props {
  curso: string;
  nombreCurso?: string;
  pais: string;
  className?: string;
  fallback?: ReactNode;
}

/**
 * Resuelve en el cliente si existe una clase gratis futura en `CLASES_GRATIS`
 * para que el HTML estático no dependa de la hora de la petición.
 * Si la lista está vacía o la fecha ya pasó, renderiza `fallback` sin cambios.
 */
export function ClaseGratisFechaTexto({
  curso,
  nombreCurso,
  pais,
  className,
  fallback = null,
}: Props) {
  const [texto, setTexto] = useState<string | null>(null);

  useEffect(() => {
    if (CLASES_GRATIS.length === 0) {
      setTexto(null);
      return;
    }
    const clase = proximaClaseGratis({ curso, pais, ahora: new Date() });
    if (!clase) {
      setTexto(null);
      return;
    }
    const cursoTitulo =
      clase.curso === curso && nombreCurso
        ? nombreCurso
        : getCourseBySlug(clase.curso)?.title || nombreCurso || clase.curso;
    setTexto(formatearProximaClaseGratis(clase, pais, cursoTitulo));
  }, [curso, nombreCurso, pais]);

  if (!texto) return <>{fallback}</>;
  return <span className={className}>{texto}</span>;
}
