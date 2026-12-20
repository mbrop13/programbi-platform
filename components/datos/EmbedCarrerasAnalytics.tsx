"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  GA_MEASUREMENT_ID,
  isAnalyticsDisabledPath,
  isProductionAnalyticsHost,
  trackDatosEmbedView,
} from "@/lib/analytics/marketing";

const emptySubscribe = () => () => {};

export function EmbedCarrerasAnalytics({ rankingSlug }: { rankingSlug: string }) {
  const allowAnalytics = useSyncExternalStore(
    emptySubscribe,
    () =>
      isProductionAnalyticsHost() &&
      !isAnalyticsDisabledPath(window.location.pathname),
    () => false
  );

  useEffect(() => {
    if (!allowAnalytics) return;
    let referrer_host = "";
    try {
      if (document.referrer) referrer_host = new URL(document.referrer).hostname;
    } catch {
      referrer_host = "";
    }
    trackDatosEmbedView({
      seccion: "carreras",
      recurso: rankingSlug,
      chart_id: `carreras-ranking-${rankingSlug}`,
      dataset: "carreras",
      country: "CL",
      referrer_host,
    });
  }, [allowAnalytics, rankingSlug]);

  if (!allowAnalytics) return null;
  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      strategy="afterInteractive"
    />
  );
}
