"use client";

import { useEffect } from "react";
import { trackDatosEmbedView } from "@/lib/analytics/marketing";

export function EmbedCarrerasAnalytics({ rankingSlug }: { rankingSlug: string }) {
  useEffect(() => {
    let referrer_host: string | undefined;
    try {
      if (document.referrer) referrer_host = new URL(document.referrer).hostname;
    } catch {
      referrer_host = undefined;
    }
    trackDatosEmbedView({ seccion: "carreras", recurso: rankingSlug, referrer_host });
  }, [rankingSlug]);

  return null;
}
