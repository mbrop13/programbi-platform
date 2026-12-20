"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trackCourseCardClick } from "@/lib/analytics/marketing";
import { rutaLocal } from "@/lib/paises/rutas";
import { SymbolMark } from "./SymbolMark";
import s from "./Home.module.css";

const examples = [
  { tool: "Power BI", slug: "power-bi", file: "05", subject: "Modelo de datos" },
  { tool: "Python", slug: "python", file: "02", subject: "Mapa de calor" },
  { tool: "SQL Server", slug: "sql-server", file: "03", subject: "Consultas con filtros" },
  { tool: "Python", slug: "python", file: "07", subject: "Mapa de árbol" },
];

export function Projects({ pais }: { pais: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [nearby, setNearby] = useState(false);

  // Precargar el grupo al acercarse para que el gesto no adelante a la imagen.
  // La galería oculta de escritorio nunca intersecta el área visible.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: "900px 0px" });
    observer.observe(rail.current!);
    return () => observer.disconnect();
  }, []);

  function step(delta: number) {
    const list = rail.current!;
    const slide = list.children[index + delta];
    if (!slide) return;
    const left = slide.getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    list.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <section id="ejemplos" className={s.projects} aria-label="Ejemplos de los cursos">
      <h2>De una tabla a una decisión. <span>Así se trabaja en clase.</span></h2>
      <p aria-live="polite" aria-atomic="true">
        <Search aria-hidden size={24} strokeWidth={2.5} />
        <span key={index}>{examples[index].subject}</span>
      </p>
      <div ref={rail} className={s.rail} onScroll={event => {
        const list = event.currentTarget;
        const max = list.scrollWidth - list.clientWidth;
        if (max > 0) setIndex(Math.max(0, Math.min(examples.length - 1, Math.round(list.scrollLeft / max * (examples.length - 1)))));
      }}>
        {examples.map(({ tool, slug, file, subject }, i) => (
          <Link key={subject} href={rutaLocal(pais, "/cursos/" + slug)} prefetch={false}
            onClick={() => trackCourseCardClick(slug, "home_projects")}>
            <div>
              <Image src={`/images/courses/galeria/${slug}/${file}.webp`} alt={subject}
                width={1280} height={678} unoptimized loading={nearby ? "eager" : "lazy"} />
              <span><SymbolMark slug={slug} id={"project-" + i} /></span>
            </div>
            <strong>{tool}<ArrowUpRight size={18} aria-hidden /></strong>
          </Link>
        ))}
      </div>
      <div className={s.controls}>
        <span>{String(index + 1).padStart(2, "0")} / {String(examples.length).padStart(2, "0")}</span>
        <button type="button" aria-label="Ejemplo anterior" onClick={() => step(-1)} disabled={!index}><ChevronLeft /></button>
        <button type="button" aria-label="Ejemplo siguiente" onClick={() => step(1)} disabled={index === examples.length - 1}><ChevronRight /></button>
      </div>
    </section>
  );
}
