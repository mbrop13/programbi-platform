"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import s from "./Ranking.module.css";

/** Fila de rankings: centra el actual y ofrece botones cuando no caben todos. */
export function RankingNav({
  items,
  actual,
}: {
  items: { href: string; label: string }[];
  actual: string;
}) {
  const ref = React.useRef<HTMLUListElement>(null);
  const [bordes, setBordes] = React.useState({ izq: false, der: false });

  const medir = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setBordes({
      izq: el.scrollLeft > 4,
      der: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const activo = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (activo) {
      const a = activo.getBoundingClientRect();
      const c = el.getBoundingClientRect();
      el.scrollLeft += a.left - c.left - (c.width - a.width) / 2;
    }
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [medir, actual]);

  const mover = (dir: 1 | -1) =>
    ref.current?.scrollBy({
      left: dir * ref.current.clientWidth * 0.7,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  return (
    <nav aria-label="Rankings de carreras" className={s.nav}>
      <button type="button" className={s.navBoton} onClick={() => mover(-1)} disabled={!bordes.izq} aria-label="Ver rankings anteriores">
        <ChevronLeft aria-hidden="true" />
      </button>
      <ul ref={ref} onScroll={medir} className={s.pildoras} data-izq={bordes.izq || undefined} data-der={bordes.der || undefined}>
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} aria-current={it.href === actual ? "page" : undefined}>
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" className={s.navBoton} onClick={() => mover(1)} disabled={!bordes.der} aria-label="Ver más rankings">
        <ChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}
