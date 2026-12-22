"use client";

import type { ReactNode } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { trackDatosCarreraClick } from "@/lib/analytics/marketing";

/** Enlace a una ficha que registra el clic desde el ranking. */
export function RankingEnlace({
  href,
  className,
  children,
  ranking,
  slug,
  posicion,
  tipo,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  ranking: string;
  slug: string;
  posicion: number;
  tipo: string;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackDatosCarreraClick({
          ranking,
          carrera_slug: slug,
          posicion,
          tipo,
          page_path: window.location.pathname,
        })
      }
    >
      {children}
    </Link>
  );
}
