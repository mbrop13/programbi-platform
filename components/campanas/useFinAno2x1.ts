"use client";

import { useSyncExternalStore } from "react";
import { cierreFinAno2x1, inicioFinAno2x1, finAno2x1Activa } from "@/lib/campanas/fin-ano-2x1";

function subscribe(notify: () => void) {
  let timer: number | undefined;

  function refresh() {
    window.clearTimeout(timer);
    const now = Date.now();
    const next = now < inicioFinAno2x1 ? inicioFinAno2x1 : cierreFinAno2x1;
    if (now < next) {
      timer = window.setTimeout(refresh, Math.min(next - now, 2_147_483_647));
    }
    notify();
  }

  if (Date.now() >= cierreFinAno2x1) return () => {};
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
const ended = () => Date.now() >= cierreFinAno2x1;

export function useFinAno2x1Cerrada(enabled: boolean) {
  return useSyncExternalStore(enabled ? subscribe : skip, enabled ? ended : inactive, inactive);
}

export function useFinAno2x1(enabled = true) {
  return useSyncExternalStore(
    enabled ? subscribe : skip,
    enabled ? finAno2x1Activa : inactive,
    inactive
  );
}
