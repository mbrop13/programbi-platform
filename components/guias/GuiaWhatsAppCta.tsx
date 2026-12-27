"use client";

import type { ReactNode } from "react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import {
  trackClickCtaGuiaCurso,
  type GuiaCursoCtaPlacement,
} from "@/lib/analytics/marketing";

export function GuiaWhatsAppCta({
  page,
  course,
  courseSlug,
  guideSlug,
  country,
  ctaPosition,
  placement,
  customText,
  className,
  children,
}: {
  page: string;
  course: string;
  courseSlug: string;
  guideSlug: string;
  country: string;
  ctaPosition: string;
  placement: GuiaCursoCtaPlacement;
  customText: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <WhatsAppCta
      page={page}
      intent="curso"
      course={course}
      courseSlug={courseSlug}
      country={country}
      ctaPosition={ctaPosition}
      customText={customText}
      className={className}
      onClick={() =>
        trackClickCtaGuiaCurso({
          course_slug: courseSlug,
          guide_slug: guideSlug,
          country,
          placement,
        })
      }
    >
      {children}
    </WhatsAppCta>
  );
}
