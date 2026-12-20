"use client";

import { createContext, useContext, useEffect, useLayoutEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CONTROL, type AbVariant, type Assignments } from "@/lib/ab/experiments";
import { firstExposure, measurable, registerAssignments } from "@/lib/ab/analytics";
import {
  initGa4, isAnalyticsDisabledPath, isInternalTraffic, isProductionAnalyticsHost, trackEvent,
} from "@/lib/analytics/marketing";

const Context = createContext<Assignments>({});

export function useExperimentVariant(id: string) {
  return useContext(Context)[id] ?? CONTROL;
}

function device() {
  return window.innerWidth < 768 ? "mobile" : "desktop";
}

export function AbProvider({ assignments, children, checkout = false }: {
  assignments: Assignments; children: ReactNode; checkout?: boolean;
}) {
  const pathname = usePathname();
  useLayoutEffect(() => registerAssignments(assignments), [assignments]);
  useEffect(() => {
    const active = measurable(assignments);
    if (!active.length) return;
    if (!checkout) {
      const rememberDevice = () => {
        try {
          document.cookie = "pbi_device=" + device() + "; Path=/; SameSite=Lax; Max-Age=2592000" +
            (location.protocol === "https:" ? "; Secure" : "");
        } catch { /* Cookies deshabilitadas. */ }
      };
      rememberDevice();
      const media = window.matchMedia("(min-width: 768px)");
      media.addEventListener("change", rememberDevice);
      return () => media.removeEventListener("change", rememberDevice);
    }
  }, [assignments, checkout]);

  useEffect(() => {
    if (checkout || !isProductionAnalyticsHost() || isAnalyticsDisabledPath(pathname) || isInternalTraffic()) return;
    const active = measurable(assignments);
    if (!active.length) return;
    function expose() {
      if (document.visibilityState !== "visible" || document.querySelector('meta[name="next-error"]')) return;
      initGa4();
      for (const exp of active) {
        const { variant } = assignments[exp.id];
        window.gtag?.("set", "user_properties", { [exp.ga4UserProperty]: variant });
        if (!firstExposure(exp.id)) continue;
        trackEvent("ab_exposure", {
          experiment_id: exp.id, ab_experiment: exp.id, ab_variant: variant, device_category: device(),
        });
        void fetch("/api/ab/exposure", {
          method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ experiment_id: exp.id, device_type: device(), pathname }),
        }).catch(() => {});
      }
    }
    expose();
    document.addEventListener("visibilitychange", expose);
    return () => document.removeEventListener("visibilitychange", expose);
  }, [pathname, assignments, checkout]);

  return checkout ? children : <Context.Provider value={assignments}>{children}</Context.Provider>;
}

export function PreviewPill({ variant }: { variant: AbVariant }) {
  return (
    <aside data-ab-preview={variant} aria-live="polite" style={{
      position: "fixed", zIndex: 60, top: "calc(5.5rem + env(safe-area-inset-top))", right: 12,
      font: "500 12px/1.5 system-ui", color: "white", background: "#19243a",
      padding: "6px 12px", borderRadius: 24, boxShadow: "0 2px 8px #0002",
    }}>
      Preview Variante {variant} · <a style={{ color: "inherit", textDecoration: "underline" }}
        href="?ab_preview=reset" onClick={event => {
          const url = new URL(location.href);
          url.searchParams.set("ab_preview", "reset");
          event.currentTarget.href = url.href;
        }}>Salir</a>
    </aside>
  );
}
