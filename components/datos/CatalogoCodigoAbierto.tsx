"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  HERRAMIENTAS_CODIGO,
  type HerramientaCodigo,
  type RepositorioGithub,
  esRepositorioPublicado,
  tieneColabDisponible,
} from "@/lib/datos/repositorios-github";
import { cn } from "@/lib/utils";

const PAGE_PATH = "/datos/codigo";

function normalizarTexto(valor: string): string {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export interface CatalogoCodigoAbiertoProps {
  repositorios: readonly RepositorioGithub[];
}

export function CatalogoCodigoAbierto({
  repositorios,
}: CatalogoCodigoAbiertoProps) {
  const [herramientaActiva, setHerramientaActiva] = useState<
    "Todas" | HerramientaCodigo
  >("Todas");
  const [busqueda, setBusqueda] = useState("");
  const ultimaBusquedaEnviada = useRef<string>("");

  const filtrados = useMemo(() => {
    const query = normalizarTexto(busqueda.trim());
    return repositorios.filter((repo) => {
      if (
        herramientaActiva !== "Todas" &&
        !repo.herramientas.includes(herramientaActiva)
      ) {
        return false;
      }
      if (!query) return true;
      const campos = [
        repo.titulo,
        repo.descripcion,
        repo.fuente?.nombre ?? "",
        repo.fuente?.licencia ?? "",
        ...repo.herramientas,
        ...repo.entregables,
        ...repo.tecnologias,
      ];
      return campos.some((c) => normalizarTexto(c).includes(query));
    });
  }, [repositorios, herramientaActiva, busqueda]);

  // Evento GA4 con debounce para la búsqueda (se envía una sola vez por término).
  useEffect(() => {
    const termino = busqueda.trim();
    if (!termino || termino === ultimaBusquedaEnviada.current) return;
    const timer = window.setTimeout(() => {
      ultimaBusquedaEnviada.current = termino;
      trackEvent("datos_codigo_filter", {
        busqueda: termino,
        resultados: filtrados.length,
        page_path: PAGE_PATH,
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [busqueda, filtrados.length]);

  const seleccionarHerramienta = (opcion: "Todas" | HerramientaCodigo) => {
    if (opcion === herramientaActiva) return;
    setHerramientaActiva(opcion);
    const query = normalizarTexto(busqueda.trim());
    const count = repositorios.filter((repo) => {
      if (opcion !== "Todas" && !repo.herramientas.includes(opcion)) return false;
      if (!query) return true;
      const campos = [
        repo.titulo,
        repo.descripcion,
        repo.fuente?.nombre ?? "",
        ...repo.herramientas,
        ...repo.entregables,
        ...repo.tecnologias,
      ];
      return campos.some((c) => normalizarTexto(c).includes(query));
    }).length;
    trackEvent("datos_codigo_filter", {
      herramienta: opcion,
      resultados: count,
      page_path: PAGE_PATH,
    });
  };

  const limpiarFiltros = () => {
    setHerramientaActiva("Todas");
    setBusqueda("");
    ultimaBusquedaEnviada.current = "";
  };

  const filtros: readonly ("Todas" | HerramientaCodigo)[] = [
    "Todas",
    ...HERRAMIENTAS_CODIGO,
  ];

  return (
    <section aria-labelledby="titulo-repositorios" className="mt-10 lg:mt-14">
      <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="titulo-repositorios" className="h2-datos text-foreground">
            Repositorios abiertos
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            Filtra por herramienta o busca por tema, tecnología o fuente oficial.
          </p>
        </div>

        <div className="w-full max-w-sm">
          <label
            htmlFor="buscador-codigo-abierto"
            className="mb-1.5 block text-xs font-semibold text-muted-foreground"
          >
            Buscar repositorio
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="buscador-codigo-abierto"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Ej: INE, pandas, DuckDB, Power BI..."
              className="h-11 rounded-xl border-line-strong bg-white pr-9 pl-9 text-sm"
            />
            {busqueda ? (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-wash hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filtrar por herramienta"
          className="flex flex-wrap gap-2"
        >
          {filtros.map((opcion) => {
            const activo = herramientaActiva === opcion;
            return (
              <button
                key={opcion}
                type="button"
                aria-pressed={activo}
                onClick={() => seleccionarHerramienta(opcion)}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-xl border px-3.5 text-sm font-medium transition-colors",
                  activo
                    ? "border-foreground bg-foreground text-white"
                    : "border-line-strong bg-white text-foreground hover:bg-wash"
                )}
              >
                {opcion}
              </button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground tabular-nums"
        >
          {filtrados.length === 1
            ? "1 repositorio disponible"
            : `${filtrados.length} repositorios disponibles`}
        </p>
      </div>

      {filtrados.length === 0 ? (
        <Card className="mt-6 rounded-[1.5rem] border border-line bg-white py-0 shadow-none ring-0">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              No encontramos repositorios con ese filtro
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Prueba con otra herramienta o borra el texto de búsqueda para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={limpiarFiltros}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-10 rounded-xl border-line-strong px-4 text-sm font-semibold"
              )}
            >
              Limpiar filtros
            </button>
          </CardContent>
        </Card>
      ) : (
        <ul className="mt-6 grid gap-6">
          {filtrados.map((repo) => {
            const publicado = esRepositorioPublicado(repo);
            const conColab = tieneColabDisponible(repo);

            return (
              <li key={repo.slug}>
                <Card className="gap-0 rounded-[1.75rem] border border-line bg-white py-0 shadow-xs ring-0">
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="max-w-3xl space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {publicado ? (
                            <Badge className="h-6 rounded-lg bg-empleo-suave px-2.5 text-xs font-semibold text-empleo">
                              Publicado
                            </Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="h-6 rounded-lg bg-wash px-2.5 text-xs font-semibold text-foreground"
                            >
                              Próximamente
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className="h-6 rounded-lg border-line-strong px-2.5 text-xs font-medium text-muted-foreground"
                          >
                            Nivel {repo.nivel}
                          </Badge>
                          {repo.licenciaCodigo ? (
                            <Badge
                              variant="outline"
                              className="h-6 rounded-lg border-line px-2.5 text-xs font-medium text-muted-foreground"
                            >
                              Licencia {repo.licenciaCodigo}
                            </Badge>
                          ) : null}
                        </div>

                        <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                          {repo.titulo}
                        </h3>

                        <p className="text-[15px] leading-relaxed text-slate-700 sm:text-base">
                          {repo.descripcion}
                        </p>
                      </div>

                      {publicado ? (
                        <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row lg:flex-col">
                          <a
                            href={repo.repoUrl!}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent("click_github_repo", {
                                repo: repo.slug,
                                herramienta: repo.herramientas[0],
                                page_path: PAGE_PATH,
                              })
                            }
                            className={cn(
                              buttonVariants({ variant: "default", size: "lg" }),
                              "min-h-11 justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
                            )}
                          >
                            <Code2 className="size-4" aria-hidden="true" />
                            Ver en GitHub
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>

                          {conColab ? (
                            <a
                              href={repo.colabUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent("click_colab_repo", {
                                  repo: repo.slug,
                                  page_path: PAGE_PATH,
                                })
                              }
                              className={cn(
                                buttonVariants({ variant: "outline", size: "lg" }),
                                "min-h-11 justify-center gap-2 rounded-xl border-line-strong px-4 text-sm font-semibold"
                              )}
                            >
                              <Sparkles className="size-4 text-carreras" aria-hidden="true" />
                              Abrir en Colab
                              <ExternalLink className="size-3.5" aria-hidden="true" />
                            </a>
                          ) : null}
                        </div>
                      ) : (
                        <div className="shrink-0 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-muted-foreground lg:max-w-[230px]">
                          <p className="font-semibold text-foreground">
                            Próximamente en GitHub
                          </p>
                          <p className="mt-1 text-xs leading-relaxed">
                            Estamos finalizando la publicación pública del repositorio y el cuaderno de Colab.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 space-y-4">
                      <div>
                        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          Incluye
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {repo.entregables.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center rounded-lg bg-carreras-suave px-2.5 py-1 text-xs font-semibold text-blue-800"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {repo.fuente ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Database className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                            <span>
                              <strong className="font-semibold text-foreground">Fuente:</strong>{" "}
                              {repo.fuente.nombre} ({repo.fuente.licencia})
                            </span>
                          </span>
                        ) : null}
                        <span>
                          <strong className="font-semibold text-foreground">Tecnologías:</strong>{" "}
                          {repo.tecnologias.join(", ")}
                        </span>
                      </div>
                    </div>

                    <Separator className="my-6 bg-line" />

                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          <BookOpen className="size-3.5" aria-hidden="true" />
                          Cursos relacionados
                        </p>
                        <ul className="space-y-1.5">
                          {repo.cursosRelacionados.map((curso) => (
                            <li key={curso.href}>
                              <Link
                                href={curso.href}
                                onClick={() =>
                                  trackEvent("click_repo_relacionado", {
                                    repo: repo.slug,
                                    destino: curso.href,
                                    page_path: PAGE_PATH,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-sm font-semibold text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
                              >
                                {curso.label}
                                <ArrowUpRight className="size-3.5" aria-hidden="true" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {repo.guiasRelacionadas.length > 0 ? (
                        <div>
                          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            Guías relacionadas
                          </p>
                          <ul className="space-y-1.5">
                            {repo.guiasRelacionadas.map((guia) => (
                              <li key={guia.href}>
                                <Link
                                  href={guia.href}
                                  onClick={() =>
                                    trackEvent("click_repo_relacionado", {
                                      repo: repo.slug,
                                      destino: guia.href,
                                      page_path: PAGE_PATH,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 underline decoration-line-strong underline-offset-4 hover:text-foreground hover:decoration-foreground"
                                >
                                  {guia.label}
                                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {repo.datosRelacionados.length > 0 ? (
                        <div>
                          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            Observatorio de datos
                          </p>
                          <ul className="space-y-1.5">
                            {repo.datosRelacionados.map((dato) => (
                              <li key={dato.href}>
                                <Link
                                  href={dato.href}
                                  onClick={() =>
                                    trackEvent("click_repo_relacionado", {
                                      repo: repo.slug,
                                      destino: dato.href,
                                      page_path: PAGE_PATH,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 underline decoration-line-strong underline-offset-4 hover:text-foreground hover:decoration-foreground"
                                >
                                  {dato.label}
                                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
