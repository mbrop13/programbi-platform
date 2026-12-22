"use client";

import * as React from "react";

/**
 * Da la largada a las barras cuando cada fila entra en pantalla.
 * Sin JavaScript o con movimiento reducido las barras ya están en su valor final.
 */
export function RankingArranque() {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const filas = ref.current?.parentElement?.querySelectorAll("[data-carrera]");
    if (!filas) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-corre", "");
          obs.unobserve(e.target);
        }
      },
      { threshold: 0.35 }
    );
    filas.forEach((f) => obs.observe(f));
    return () => obs.disconnect();
  }, []);
  return <span ref={ref} hidden />;
}
