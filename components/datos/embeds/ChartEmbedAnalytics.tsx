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

export function ChartEmbedAnalytics({
  chartId,
  dataset,
  country,
  recurso,
}: {
  chartId: string;
  dataset: string;
  country: string;
  recurso?: string;
}) {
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
      referrer_host = document.referrer
        ? new URL(document.referrer).hostname
        : "";
    } catch {
      referrer_host = "";
    }
    trackDatosEmbedView({
      seccion: dataset,
      recurso: recurso ?? chartId,
      chart_id: chartId,
      dataset,
      country,
      referrer_host,
    });
  }, [allowAnalytics, chartId, dataset, country, recurso]);

  if (!allowAnalytics) return null;
  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      strategy="afterInteractive"
    />
  );
}
