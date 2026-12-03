"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackGuiaCursoClick } from "@/lib/analytics/marketing";

export function GuiaCursoLink({
  href,
  guiaSlug,
  courseSlug,
  ctaLocation,
  pais,
  className,
  children,
}: {
  href: string;
  guiaSlug: string;
  courseSlug: string;
  ctaLocation: string;
  pais: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={() =>
        trackGuiaCursoClick({
          guia_slug: guiaSlug,
          course_slug: courseSlug,
          cta_location: ctaLocation,
          pais,
        })
      }
      className={className}
    >
      {children}
    </Link>
  );
}
