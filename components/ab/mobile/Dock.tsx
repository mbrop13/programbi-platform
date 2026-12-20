"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PublicPage } from "../Slots";
import { ArrowUpRight, BookOpen, ChartNoAxesColumn, GraduationCap, House, Search, X } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import WhatsAppGlyph from "@/components/marketing/WhatsAppGlyph";
import { rutaLocal } from "@/lib/paises/rutas";
import styles from "./Dock.module.css";

type Course = { slug: string; title: string };
const sections = [
  { path: "/", label: "Inicio", Icon: House },
  { path: "/cursos", label: "Cursos", Icon: GraduationCap },
  { path: "/guias", label: "Guías", Icon: BookOpen },
  { path: "/datos", label: "Datos", Icon: ChartNoAxesColumn },
  { path: "", label: "Buscar", Icon: Search },
];

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function SearchSheet({ courses, pais, close, navigate }: {
  courses: Course[]; pais: string; close: () => void; navigate: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const term = normalize(query.trim());
  const results = courses.filter(c => normalize(c.title + " " + c.slug).includes(term));

  useEffect(() => {
    const sheet = dialog.current!;
    sheet.showModal();
    sheet.querySelector("input")?.focus();
    const desktop = matchMedia("(min-width: 768px)");
    const onChange = () => { if (desktop.matches) sheet.close(); };
    desktop.addEventListener("change", onChange);
    return () => {
      desktop.removeEventListener("change", onChange);
      sheet.close();
    };
  }, []);

  return (
    <dialog ref={dialog} aria-label="Buscar en ProgramBI" className={styles.sheet}
      onClose={event => { if (!event.currentTarget.open) close(); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div>
        <div className={styles.field}>
          <Search size={22} aria-hidden />
          <input type="search" aria-label="Buscar cursos o guías" placeholder="Buscar cursos o guías"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Escape") {
                e.preventDefault();
                dialog.current?.close();
              }
              if (e.key === "Enter") dialog.current?.querySelector("a")?.click();
            }} />
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar búsqueda"><X size={20} /></button>
        </div>
        <div className={styles.results}>
          <p aria-live="polite">{results.length ? "Cursos" : "No encontramos ese curso"}</p>
          {results.map(c => (
            <Link key={c.slug} prefetch={false} href={rutaLocal(pais, "/cursos/" + c.slug)} onNavigate={navigate}>
              <GraduationCap size={20} />{c.title}<ArrowUpRight size={16} />
            </Link>
          ))}
        </div>
        <Link className={styles.guides} href={rutaLocal(pais, "/guias") + (term ? "?q=" + encodeURIComponent(query.trim()) : "")}
          prefetch={false} onNavigate={navigate}>
          <BookOpen size={20} /><span>{term ? "Buscar en guías" : "Explorar todas las guías"}</span><ArrowUpRight size={17} />
        </Link>
      </div>
    </dialog>
  );
}

// El movimiento horizontal arrastra la lente. Un desplazamiento vertical
// sigue perteneciendo al navegador y cancela el gesto sin abrir un enlace.
function useLens() {
  const origin = useRef<number | null>(null);
  const suppressTap = useRef(false);
  const [drag, setDrag] = useState<number | null>(null);
  function position(e: PointerEvent<HTMLDivElement>) {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(sections.length - 1, (e.clientX - left) / width * sections.length - .5));
  }
  function cancel() {
    origin.current = null;
    setDrag(null);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || origin.current === null) return;
    if (!suppressTap.current && Math.abs(e.clientX - origin.current) < 9) return;
    suppressTap.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(position(e));
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || origin.current === null) return;
    cancel();
    if (!suppressTap.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    if (e.clientY < bounds.top - 20 || e.clientY > bounds.bottom + 20) return;
    const index = Math.round(position(e));
    e.currentTarget.querySelectorAll<HTMLElement>("a,button")[index]?.click();
  }
  return {
    drag, move, finish, cancel, suppressTap,
    start(e: PointerEvent<HTMLDivElement>) {
      if (e.isPrimary && e.button === 0) {
        suppressTap.current = false;
        origin.current = e.clientX;
      }
    },
  };
}

export function Dock({ courses, pais, kind = "home" }: { courses: Course[]; pais: string; kind?: PublicPage | "home" }) {
  const pathname = usePathname();
  const activePath = { home: "/", course: "/cursos", catalog: "/cursos", guide: "/guias", data: "/datos", business: null, resources: null }[kind];
  const active = sections.findIndex(section => section.path === activePath);
  const Current = sections[active]?.Icon ?? House;
  const local = (href: string) => href === "/datos" && ["ar", "co", "pe", "mx"].includes(pais)
    ? "/" + pais + href : rutaLocal(pais, href);
  const [searching, setSearching] = useState(false);
  const [compact, setCompact] = useState(false);
  const [pastIntro, setPastIntro] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const lens = useLens();
  const highlighted = lens.drag ?? active;
  function navigate() {
    setSearching(false);
    setCompact(false);
  }
  const collapsed = compact && !searching;

  useEffect(() => {
    const media = matchMedia("(max-width: 767.98px)");
    const observer = new IntersectionObserver(([entry]) => {
      setPastIntro(entry.boundingClientRect.bottom < 72);
    }, { rootMargin: "-72px 0px 0px" });
    const action = document.querySelector('#inicio a[href="#ejemplos"]');
    if (action) observer.observe(action);
    let anchor = Math.max(0, scrollY);
    function onScroll() {
      if (!media.matches || nav.current?.contains(document.activeElement) &&
          document.activeElement?.matches(":focus-visible")) return;
      const y = Math.max(0, scrollY);
      const dy = y - anchor;
      if (y < 64 || dy < -14 || dy > 32) {
        setCompact(y > 95 && dy > 0);
        anchor = y;
      }
    }
    function reset() {
      setCompact(false);
      anchor = Math.max(0, scrollY);
    }
    reset();
    media.addEventListener("change", reset);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      media.removeEventListener("change", reset);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <Link className={styles.quick} data-show={pastIntro || undefined}
        href={local("/cursos")} prefetch={false}>Ver cursos</Link>
      <div className={styles.dock} data-compact={collapsed || undefined}>
        <nav ref={nav} aria-label="Navegación inferior" className={styles.glass}>
          <div className={styles.tabs} inert={collapsed} style={{ "--selected": Math.max(0, highlighted) } as CSSProperties}
            data-dragging={lens.drag !== null || undefined}
            onPointerDown={lens.start} onPointerMove={lens.move} onPointerUp={lens.finish}
            onPointerCancel={lens.cancel} onClickCapture={event => {
              if (lens.suppressTap.current && event.detail > 0) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}>
            {highlighted >= 0 && <span className={styles.lens} aria-hidden />}
            {sections.map(({ path: route, Icon, label }, index) => {
              const selected = index === active;
              return route ? (
                <Link key={route} aria-label={label} href={local(route)} prefetch={false} draggable={false}
                  data-lit={Math.round(highlighted) === index || undefined}
                  aria-current={selected ? pathname === local(route) ? "page" : "location" : undefined}
                  onNavigate={() => {
                    if (pathname === local(route)) window.scrollTo({ top: 0, behavior: "instant" });
                    else navigate();
                  }}>
                  <Icon aria-hidden size={25} strokeWidth={selected ? 2.35 : 1.85}
                    fill={selected && route === "/" ? "currentColor" : "none"} />
                </Link>
              ) : (
                <button key="search" type="button" aria-label={label} aria-haspopup="dialog" data-lit={Math.round(highlighted) === index || undefined}
                  onClick={() => setSearching(true)}><Search size={25} strokeWidth={1.9} /></button>
              );
            })}
          </div>
          <button className={styles.expand} type="button" aria-label="Expandir navegación"
            disabled={!collapsed} onClick={() => setCompact(false)}>
            <Current size={24} strokeWidth={2.3} fill={Current === House ? "currentColor" : "none"} />
          </button>
        </nav>
        <WhatsAppCta page={pathname} country={pais} intent={kind === "business" || kind === "course" ? "empresas" : "general"}
          ctaPosition="floating" className={styles.whatsapp}>
          <WhatsAppGlyph className={styles.glyph} />
          <span>Hablar por WhatsApp</span>
        </WhatsAppCta>
      </div>
      {searching && <SearchSheet courses={courses} pais={pais} close={() => setSearching(false)} navigate={navigate} />}
    </>
  );
}
