"use client";

import { useEffect } from "react";
import { captureAndReadAttribution } from "@/lib/utm";
import { normalizeReferralCode, writeBrowserReferralCode } from "@/lib/referrals/cookie";

/** Persiste UTM first-touch y cookie/localStorage ?ref= (90 días) en páginas públicas. */
export default function AttributionCapture() {
  useEffect(() => {
    captureAndReadAttribution();
    const params = new URLSearchParams(window.location.search);
    const code = normalizeReferralCode(params.get("ref"));
    if (!code) return;

    writeBrowserReferralCode(code);
    const clickKey = `pb_ref_click:${code}`;
    try {
      if (sessionStorage.getItem(clickKey)) return;
      sessionStorage.setItem(clickKey, "1");
    } catch {
      /* modo privado: igual se intenta registrar */
    }
    void fetch("/api/referrals/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ code, path: window.location.pathname }),
    }).catch(() => {});
  }, []);
  return null;
}
