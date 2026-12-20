"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ExternalLink, MessageCircle, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { textoCuotas } from "@/config/cuotas";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  HERRAMIENTAS_PROYECTOS,
  type HerramientaProyecto,
  type ProyectoPortafolio,
} from "@/lib/proyectos/egresados";

const PAGE_PATH = "/proyectos";

function normalizarTexto(valor: string): string {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function ProyectosGaleriaClient({
  proyectos,
}: {
  proyectos: readonly ProyectoPortafolio[];
}) {
  const reducedMotion = useReducedMotion();
  const [herramienta, setHerramienta] = React.useState<
    "Todas" | HerramientaProyecto
  >("Todas");
  const [busqueda, setBusqueda] = React.useState("");
  const lastSearchTrackedRef = React.useRef("");

  const filtrados = React.useMemo(() => {
    const q = normalizarTexto(busqueda.trim());
    return proyectos.filter((p) => {
      if (herramienta !== "Todas" && !p.herramientas.includes(herramienta)) {
        return false;
      }
      if (!q) return true;
      const campos = [
        p.titulo,
        p.resumen,
        p.problema,
        p.autorNombre,
        p.fuenteDatos.nombre,
        ...p.herramientas,
        ...p.stack,
      ];
      return campos.some((c) => normalizarTexto(c).includes(q));
    });
  }, [proyectos, herramienta, busqueda]);

  React.useEffect(() => {
    const term = busqueda.trim();
    if (!term || term === lastSearchTrackedRef.current) return;
    const timer = window.setTimeout(() => {
      lastSearchTrackedRef.current = term;
      trackEvent("proyectos_filter", {
        busqueda: term,
        resultados: filtrados.length,
        page_path: PAGE_PATH,
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [busqueda, filtrados.length]);

  const handleSelectTool = (next: "Todas" | HerramientaProyecto) => {
    if (next === herramienta) return;
    setHerramienta(next);
    const q = normalizarTexto(busqueda.trim());
    const count = proyectos.filter((p) => {
      if (next !== "Todas" && !p.herramientas.includes(next)) return false;
      if (!q) return true;
      const campos = [
        p.titulo,
        p.resumen,
        p.problema,
        p.autorNombre,
        ...p.herramientas,
        ...p.stack,
      ];
      return campos.some((c) => normalizarTexto(c).includes(q));
    }).length;
    trackEvent("proyectos_filter", {
      herramienta: next,
      resultados: count,
      page_path: PAGE_PATH,
    });
  };

  const filtros: readonly ("Todas" | HerramientaProyecto)[] = [
    "Todas",
    ...HERRAMIENTAS_PROYECTOS,
  ];
  const cuotas = textoCuotas("cl");

  return (
    <div className="space-y-10">
      {/* Barra de filtros y búsqueda en cliente */}
      <div className="flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filtrar proyectos por herramienta"
          className="flex flex-wrap gap-2"
        >
          {filtros.map((item) => {
            const active = herramienta === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectTool(item)}
                className={`inline-flex min-h-9 cursor-pointer items-center rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink hover:border-ink/40"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="relative w-full max-w-xs">
          <label htmlFor="buscador-proyectos" className="sr-only">
            Buscar proyecto
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <Input
            id="buscador-proyectos"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por tema o stack..."
            className="h-9 bg-paper pl-9 pr-8 text-sm"
          />
          {busqueda ? (
            <button
              type="button"
              onClick={() => setBusqueda("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-faint hover:text-ink"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Grilla de proyectos */}
      {filtrados.length === 0 ? (
        <div className="rounded-2xl border border-line bg-paper p-10 text-center">
          <p className="text-base font-semibold text-ink">
            No encontramos proyectos con ese filtro
          </p>
          <p className="mt-1.5 text-sm text-mute">
            Prueba con otra herramienta o borra la búsqueda para ver todos los proyectos publicados.
          </p>
          <button
            type="button"
            onClick={() => {
              setHerramienta("Todas");
              setBusqueda("");
              lastSearchTrackedRef.current = "";
            }}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-line bg-canvas px-4 text-sm font-medium text-ink hover:border-ink/40"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtrados.map((p, idx) => (
            <motion.article
              key={p.slug}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, delay: idx * 0.04 }}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-colors hover:border-ink/35"
            >
              <Link
                href={`/proyectos/${p.slug}`}
                onClick={() =>
                  trackEvent("click_proyecto", {
                    slug: p.slug,
                    tipo_autor: p.tipoAutor,
                    page_path: PAGE_PATH,
                  })
                }
                className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-canvas"
              >
                <Image
                  src={p.imagenPreview}
                  alt={p.imagenAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority={idx === 0}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="text-[11px] font-medium">
                    {p.etiquetaAutor}
                  </Badge>
                  <span className="font-mono text-xs text-faint tabular-nums">
                    {p.fecha}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight text-ink">
                  <Link
                    href={`/proyectos/${p.slug}`}
                    onClick={() =>
                      trackEvent("click_proyecto", {
                        slug: p.slug,
                        tipo_autor: p.tipoAutor,
                        page_path: PAGE_PATH,
                      })
                    }
                    className="no-underline hover:underline"
                  >
                    {p.titulo}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-mute">
                  {p.resumen}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.herramientas.map((h) => (
                    <Badge
                      key={h}
                      variant="secondary"
                      className="font-mono text-[11px] font-medium"
                    >
                      {h}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <span className="text-xs text-mute">
                    Autor: <strong className="text-ink">{p.autorNombre}</strong>
                  </span>
                  <Link
                    href={`/proyectos/${p.slug}`}
                    onClick={() =>
                      trackEvent("click_proyecto", {
                        slug: p.slug,
                        tipo_autor: p.tipoAutor,
                        page_path: PAGE_PATH,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink no-underline hover:underline"
                  >
                    Ver proyecto
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Bloque honesto sobre próximos proyectos de egresados */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              ¿Terminaste un proyecto en tu curso?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-mute">
              Pronto publicaremos proyectos de egresados con su autorización. Si cursaste con
              nosotros y quieres compartir tu trabajo real (sin datos confidenciales), escríbenos.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/cursos"
              onClick={() =>
                trackEvent("click_cta_proyectos", {
                  page_path: PAGE_PATH,
                  destino: "/cursos",
                  tipo: "ver_cursos",
                })
              }
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-ink no-underline hover:border-ink/40"
            >
              Ver cursos
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <WhatsAppCta
              page={PAGE_PATH}
              intent="pack"
              ctaPosition="proyectos_galeria"
              customText="Hola, quiero consultar por los cursos en vivo y cómo publicar un proyecto en ProgramBI [proyectos]"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Escribir por WhatsApp
            </WhatsAppCta>
          </div>
        </div>
      </section>

      {/* CTA contextual final */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              Formación en vivo
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
              ¿Quieres construir un proyecto así?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-mute">
              Revisa el <strong>temario y precios</strong> del curso en vivo. Puedes tomar una{" "}
              <strong>clase gratis</strong> antes de inscribirte
              {cuotas ? (
                <>
                  {" "}
                  y pagar en <strong>{cuotas}</strong>
                </>
              ) : null}
              .
            </p>
          </div>
          <Link
            href="/cursos/analisis-de-datos"
            onClick={() =>
              trackEvent("click_cta_proyectos", {
                page_path: PAGE_PATH,
                destino: "/cursos/analisis-de-datos",
                tipo: "temario_curso",
              })
            }
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90"
          >
            Ver temario y precios
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
