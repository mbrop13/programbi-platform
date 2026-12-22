"use client";

import { useEffect, useRef } from "react";

/**
 * Las marcas de datos (barras, trazos, cifras) atadas al scroll quedarían a medio largo si la persona se
 * detiene, y mostrarían una escala falsa. Aquí cada una pasa a correr completa, una sola vez, al entrar en
 * pantalla. Sin JavaScript sigue la versión CSS; con movimiento reducido no hay animaciones que convertir.
 * `exponer` (la aparición de bloques) no representa datos y sigue atada al scroll.
 */
export function Arranque() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const raiz = ref.current?.parentElement;
    // TypeScript aún no trae el tipo de ViewTimeline.
    const LineaVista = (window as unknown as { ViewTimeline?: new () => AnimationTimeline }).ViewTimeline;
    if (!raiz || !LineaVista) return;
    const porCaja = new Map<Element, Animation[]>();
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        obs.unobserve(e.target);
        porCaja.get(e.target)?.forEach((a) => a.play());
      }
    }, { rootMargin: "0px 0px -10% 0px" });

    const alto = window.innerHeight;
    // Primero se mide todo y después se escribe, para no forzar un cálculo de estilos por elemento.
    const marcas = raiz.getAnimations({ subtree: true }).flatMap((a) => {
      const efecto = a.effect;
      if (!(a instanceof CSSAnimation) || !(efecto instanceof KeyframeEffect)) return [];
      const el = efecto.target;
      if (!(a.timeline instanceof LineaVista) || a.animationName.includes("exponer")) return [];
      if (efecto.pseudoElement || !(el instanceof HTMLElement || el instanceof SVGElement)) return [];
      const caja = el instanceof SVGElement ? (el.closest("svg") ?? el) : (el.parentElement ?? el);
      return [{
        el, caja, cuadros: efecto.getKeyframes(), trazo: a.animationName.includes("trazar"),
        orden: Number(getComputedStyle(el).getPropertyValue("--i")) || 0,
        pendiente: caja.getBoundingClientRect().top > alto * 0.9,
      }];
    });
    for (const m of marcas) {
      m.el.style.animation = "none";
      if (!m.pendiente) continue;
      const nueva = m.el.animate(m.cuadros, {
        duration: m.trazo ? 1500 : 850, delay: Math.min(m.orden * 40, 700),
        easing: "cubic-bezier(.2,.75,.22,1)", fill: "backwards",
      });
      nueva.pause();
      const lista = porCaja.get(m.caja);
      if (lista) lista.push(nueva);
      else { porCaja.set(m.caja, [nueva]); obs.observe(m.caja); }
    }
    return () => {
      obs.disconnect();
      // Si el componente se desmonta (o en modo estricto), nada queda detenido en su estado inicial.
      porCaja.forEach((lista) => lista.forEach((a) => a.cancel()));
      marcas.forEach((m) => m.el.style.removeProperty("animation"));
    };
  }, []);
  return <span ref={ref} hidden />;
}
