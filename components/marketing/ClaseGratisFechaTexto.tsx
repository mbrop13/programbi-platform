"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import {
  CLASES_GRATIS,
  formatearProximaClaseGratis,
  proximaClaseGratis,
} from "@/config/clases-gratis";
import { getCourseBySlug } from "@/lib/data/courses";

const noopSubscribe = () => () => {};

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
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  if (!isClient || CLASES_GRATIS.length === 0) {
    return <>{fallback}</>;
  }

  const clase = proximaClaseGratis({ curso, pais, ahora: new Date() });
  if (!clase) {
    return <>{fallback}</>;
  }

  const cursoTitulo =
    clase.curso === curso && nombreCurso
      ? nombreCurso
      : getCourseBySlug(clase.curso)?.title || nombreCurso || clase.curso;
  const texto = formatearProximaClaseGratis(clase, pais, cursoTitulo);

  return <span className={className}>{texto}</span>;
}
