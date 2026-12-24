"use client";

import { useSyncExternalStore } from "react";
import { cierreNavidad2x1, inicioNavidad2x1, navidad2x1Activa } from "@/lib/campanas/navidad-2x1";

function subscribe(notify: () => void) {
  let timer: number | undefined;

  function refresh() {
    window.clearTimeout(timer);
    const now = Date.now();
    const next = now < inicioNavidad2x1 ? inicioNavidad2x1 : cierreNavidad2x1;
    if (now < next) {
      timer = window.setTimeout(refresh, Math.min(next - now, 2_147_483_647));
    }
    notify();
  }

  if (Date.now() >= cierreNavidad2x1) return () => {};
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("pageshow", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}

// El HTML cacheado no debe anunciar una promoción vencida.
const inactive = () => false;
const skip = () => () => {};
const ended = () => Date.now() >= cierreNavidad2x1;

export function useNavidad2x1Cerrada(enabled: boolean) {
  return useSyncExternalStore(enabled ? subscribe : skip, enabled ? ended : inactive, inactive);
}

export function useNavidad2x1(enabled = true) {
  return useSyncExternalStore(
    enabled ? subscribe : skip,
    enabled ? navidad2x1Activa : inactive,
    inactive
  );
}
