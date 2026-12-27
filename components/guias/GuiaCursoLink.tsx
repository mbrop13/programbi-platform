"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  trackClickCtaGuiaCurso,
  trackGuiaCursoClick,
  type GuiaCursoCtaPlacement,
} from "@/lib/analytics/marketing";

export function GuiaCursoLink({
  href,
  guiaSlug,
  courseSlug,
  ctaLocation,
  pais,
  placement,
  className,
  children,
}: {
  href: string;
  guiaSlug: string;
  courseSlug: string;
  ctaLocation: string;
  pais: string;
  placement?: GuiaCursoCtaPlacement;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={() => {
        trackGuiaCursoClick({
          guia_slug: guiaSlug,
          course_slug: courseSlug,
          cta_location: ctaLocation,
          pais,
        });
        if (placement) {
          trackClickCtaGuiaCurso({
            course_slug: courseSlug,
            guide_slug: guiaSlug,
            country: pais,
            placement,
          });
        }
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
