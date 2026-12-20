"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  GA_MEASUREMENT_ID,
  isAnalyticsDisabledPath,
  isProductionAnalyticsHost,
  trackEvent,
} from "@/lib/analytics/marketing";

const emptySubscribe = () => () => {};

export function EmbedAnalytics({ territorio }: { territorio: string }) {
  const allowAnalytics = useSyncExternalStore(
    emptySubscribe,
    () => isProductionAnalyticsHost() && !isAnalyticsDisabledPath(window.location.pathname),
    () => false
  );

  useEffect(() => {
    if (!allowAnalytics) return;
    let referrer_host = "";
    try { referrer_host = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* no referrer */ }
    trackEvent("datos_embed_view", {
      territorio,
      recurso: territorio,
      chart_id: `desempleo-${territorio}`,
      dataset: "desempleo",
      country: "CL",
      referrer_host,
    });
  }, [allowAnalytics, territorio]);

  if (!allowAnalytics) return null;
  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />;
}
