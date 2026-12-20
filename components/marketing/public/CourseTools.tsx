"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import s from "./Detail.module.css";

export function BackToCourses({ href }: { href: string }) {
  return <Link className={s.back} href={href}><ArrowLeft size={17} aria-hidden /> Cursos</Link>;
}

const targets = [
  { id: "inscripcion", text: "Fechas" },
  { id: "detalle-curso", text: "Detalles" },
  { id: "temario", text: "Temario" },
];

export function CourseSections() {
  const [current, setCurrent] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = matchMedia("(width < 768px)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!media.matches || !ref.current) {
        setCurrent(null);
        return;
      }
      const boundary = ref.current.getBoundingClientRect().bottom + 36;
      let index = 0;
      targets.forEach(({ id }, i) => {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= boundary) index = i;
      });
      setCurrent(index);
    }
    function schedule() {
      if (!frame && media.matches) frame = requestAnimationFrame(update);
    }
    schedule();
    media.addEventListener("change", update);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <nav className={s.jumps} aria-label="Secciones del curso" ref={ref}>
      <div style={{ "--index": current ?? 0 } as CSSProperties}>
        {targets.map(({ id, text }, i) => (
          <a href={"#" + id} key={id} aria-current={current === i ? "location" : undefined}>
            {text}
          </a>
        ))}
      </div>
    </nav>
  );
}
