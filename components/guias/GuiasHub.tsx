"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import GuiaCard, { MarcaCurso, nombreCorto, PORTADAS } from "./GuiaCard";
import { GuiaBreadcrumbs, type GuiaBreadcrumbItem } from "./GuiaEditorialPrimitives";
import s from "./GuiasHub.module.css";
import { ISO_CHILE } from "@/config/paises";
import { agruparPorCurso, filtrarGuias, type Opcion, type TarjetaGuia } from "@/lib/guias/hub";
import { rutaLocal } from "@/lib/paises/rutas";

const TODOS = "todos";

const HERRAMIENTAS_ORDEN = [
  "Datos",
  "IA",
  "Excel",
  "Power BI",
  "Power Automate",
  "SQL",
  "Python",
  "Google Sheets",
  "Carrera",
];
const NIVELES_ORDEN = ["Básico", "Intermedio", "Avanzado", "Decisión"];

/** Lee los filtros de la URL. Solo se llama en efectos, nunca en SSR. */
function leerFiltros(
  mostrarPais: boolean,
  paises: Opcion[],
  cursos: Opcion[],
  herramientas: string[],
  niveles: string[],
) {
  const params = new URLSearchParams(window.location.search);
  const paisUrl = params.get("pais");
  const cursoUrl = params.get("curso");
  const herramientaUrl = params.get("herramienta");
  const nivelUrl = params.get("nivel");
  return {
    pais:
      mostrarPais && paisUrl && (paisUrl === TODOS || paises.some((opcion) => opcion.valor === paisUrl))
        ? paisUrl
        : TODOS,
    curso:
      cursoUrl && (cursoUrl === TODOS || cursos.some((opcion) => opcion.valor === cursoUrl))
        ? cursoUrl
        : TODOS,
    herramienta:
      herramientaUrl && (herramientaUrl === TODOS || herramientas.includes(herramientaUrl))
        ? herramientaUrl
        : TODOS,
    nivel: nivelUrl && (nivelUrl === TODOS || niveles.includes(nivelUrl)) ? nivelUrl : TODOS,
    texto: params.get("q") ?? "",
  };
}

export interface GuiasHubProps {
  guias: TarjetaGuia[];
  paises: Opcion[];
  cursos: Opcion[];
  /** En las páginas de país no tiene sentido filtrar por país. */
  mostrarPais?: boolean;
  /** Mercado de la página, para enlazar ficha de curso y precios. */
  iso?: string;
  /** Título principal del Hero de Biblioteca. */
  titulo?: string;
  /** Subtítulo descriptivo del Hero de Biblioteca. */
  subtitulo?: string;
  /** Migas de pan opcionales integradas dentro del Hero. */
  breadcrumbs?: GuiaBreadcrumbItem[];
}

const INICIO = { pais: TODOS, curso: TODOS, herramienta: TODOS, nivel: TODOS, texto: "" };
const GUARDADAS = "programbi.guias.guardadas.v1";

function leerGuardadas() {
  const data: unknown = JSON.parse(localStorage.getItem(GUARDADAS) ?? "[]");
  return new Set<string>(Array.isArray(data) ? data.filter((v) => typeof v === "string") : []);
}

function useGuardadas() {
  const [guardadas, setGuardadas] = useState(new Set<string>());
  const [aviso, setAviso] = useState("");
  const [temporal, setTemporal] = useState(false);
  useEffect(() => {
    function leer() {
      try {
        setGuardadas(leerGuardadas());
      } catch {
        setTemporal(true);
      }
    }
    function sync(e: StorageEvent) {
      if (e.key === GUARDADAS || e.key === null) leer();
    }
    leer();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function guardar(path: string) {
    const nuevas = new Set(guardadas);
    if (nuevas.has(path)) nuevas.delete(path);
    else nuevas.add(path);
    setGuardadas(nuevas);
    setAviso(nuevas.has(path) ? "Guía guardada" : "Guía eliminada de guardadas");
    try {
      localStorage.setItem(GUARDADAS, JSON.stringify([...nuevas]));
    } catch {
      setTemporal(true);
    }
  }
  return { guardadas, guardar, temporal, aviso };
}

function recomendar(guias: TarjetaGuia[]) {
  const elegidas: TarjetaGuia[] = [];
  const vistos = new Set<string>();
  function agregar(g?: TarjetaGuia) {
    if (!g || vistos.has(g.path) || elegidas.length >= PORTADAS.length) return;
    vistos.add(g.path);
    elegidas.push(g);
  }
  for (const { slug } of PORTADAS) agregar(guias.find((g) => g.path.endsWith("/" + slug)));
  for (const g of guias) if (!elegidas.some((e) => e.course === g.course)) agregar(g);
  for (const g of guias) agregar(g);
  return elegidas;
}

function Estante({
  guias,
  guardadas,
  guardar,
}: {
  guias: TarjetaGuia[];
  guardadas: Set<string>;
  guardar: (path: string) => void;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [bordes, setBordes] = useState({ inicio: true, fin: false });
  useEffect(() => {
    const el = rail.current!;
    function medir() {
      const inicio = el.scrollLeft < 2;
      const fin = el.scrollWidth - el.clientWidth - el.scrollLeft < 2;
      setBordes((prev) => (prev.inicio === inicio && prev.fin === fin ? prev : { inicio, fin }));
    }
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    el.addEventListener("scroll", medir, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, []);
  function mover(dir: number) {
    const el = rail.current!;
    if (el.children.length < 2) return;
    const paso = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    el.scrollBy({
      left: paso * dir,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <section aria-labelledby="guias-destacadas">
      <div className={s.row}>
        <h2 id="guias-destacadas">Guías destacadas</h2>
        {!(bordes.inicio && bordes.fin) && guias.length > 1 && (
          <div className={s.arrows}>
            <button aria-label="Guía anterior" disabled={bordes.inicio} onClick={() => mover(-1)}>
              <ChevronLeft size={20} />
            </button>
            <button aria-label="Guía siguiente" disabled={bordes.fin} onClick={() => mover(1)}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      <ul className={s.rail} ref={rail}>
        {guias.map((guia, i) => (
          <li key={guia.path}>
            <GuiaCard guia={guia} numero={i} guardada={guardadas.has(guia.path)} guardar={guardar} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function GuiasHub({
  guias,
  paises,
  cursos,
  mostrarPais = true,
  iso = ISO_CHILE,
  titulo = "Guías prácticas de datos e IA",
  subtitulo,
  breadcrumbs,
}: GuiasHubProps) {
  const [filtros, setFiltros] = useState(INICIO);
  const { pais, curso, herramienta, nivel, texto } = filtros;
  const [listo, setListo] = useState(false);
  const [panel, setPanel] = useState(false);
  const [soloGuardadas, setSoloGuardadas] = useState(false);
  const { guardadas, guardar, temporal, aviso } = useGuardadas();
  const [expandir, setExpandir] = useState<string[]>([]);
  const [todosGrupos, setTodosGrupos] = useState(false);
  const [limite, setLimite] = useState(12);
  const resultados = useRef<HTMLDivElement>(null);
  const buscador = useRef<HTMLInputElement>(null);
  const filtrosBtn = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const herramientas = useMemo(
    () => HERRAMIENTAS_ORDEN.filter((h) => guias.some((g) => g.herramienta === h)),
    [guias],
  );
  const niveles = useMemo(() => NIVELES_ORDEN.filter((n) => guias.some((g) => g.nivel === n)), [guias]);
  const destacadas = useMemo(() => recomendar(guias), [guias]);
  const grupos = useMemo(() => agruparPorCurso(guias, cursos), [guias, cursos]);
  const biblioteca = useMemo(() => guias.filter((g) => guardadas.has(g.path)), [guardadas, guias]);
  const visibles = useMemo(
    () => filtrarGuias(soloGuardadas ? biblioteca : guias, { pais, curso, herramienta, nivel, q: texto }),
    [soloGuardadas, biblioteca, guias, pais, curso, herramienta, nivel, texto],
  );

  useEffect(() => {
    function leer() {
      setFiltros(leerFiltros(mostrarPais, paises, cursos, herramientas, niveles));
      setListo(true);
    }
    leer();
    window.addEventListener("popstate", leer);
    return () => window.removeEventListener("popstate", leer);
  }, [mostrarPais, paises, cursos, herramientas, niveles]);

  useEffect(() => {
    if (!listo) return;
    const url = new URL(location.href);
    for (const [nombre, valor] of Object.entries({ pais, curso, herramienta, nivel, q: texto.trim() })) {
      if (!valor || (nombre !== "q" && valor === TODOS)) url.searchParams.delete(nombre);
      else url.searchParams.set(nombre, valor);
    }
    if (url.href !== location.href) history.replaceState(history.state, "", url.href);
  }, [listo, pais, curso, herramienta, nivel, texto]);

  const opciones = [
    { key: "pais", label: "País", todos: "Todos", items: mostrarPais ? paises : [] },
    { key: "curso", label: "Curso", todos: "Todos", items: cursos },
    {
      key: "herramienta",
      label: "Herramienta",
      todos: "Todas",
      items: herramientas.map((h) => ({ valor: h, etiqueta: h })),
    },
    {
      key: "nivel",
      label: "Nivel",
      todos: "Todos",
      items: niveles.map((n) => ({ valor: n, etiqueta: n })),
    },
  ] as const;
  const activos = opciones.filter((op) => filtros[op.key] !== TODOS);
  const filtrando = !!texto.trim() || activos.length > 0 || soloGuardadas;
  function cambiar(cambio: Partial<typeof INICIO>) {
    setFiltros((prev) => ({ ...prev, ...cambio }));
    setLimite(12);
  }
  function limpiar() {
    cambiar(INICIO);
    setSoloGuardadas(false);
    setPanel(false);
  }
  function irAResultados() {
    setPanel(false);
    requestAnimationFrame(() => {
      resultados.current?.focus({ preventScroll: true });
      resultados.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    });
  }
  const tabs = ["excel", "claude", "power-bi", "python", "sql-server", "ia-productividad"].flatMap(
    (valor) => cursos.filter((c) => c.valor === valor),
  );
  const tarjeta = (guia: TarjetaGuia) => (
    <li key={guia.path}>
      <GuiaCard guia={guia} guardada={guardadas.has(guia.path)} guardar={guardar} />
    </li>
  );
  return (
    <div className={s.hub}>
      {breadcrumbs && <GuiaBreadcrumbs className={s.crumbs} items={breadcrumbs} />}
      <div
        className={s.hero}
        onKeyDown={(e) => {
          if (e.key === "Escape" && panel) {
            e.preventDefault();
            setPanel(false);
            filtrosBtn.current?.focus();
          }
        }}
      >
        <h1>{titulo}</h1>
        <p>{subtitulo}</p>
        <form
          role="search"
          aria-label="Buscar en las guías"
          className={s.search}
          onSubmit={(e) => {
            e.preventDefault();
            irAResultados();
          }}
        >
          <Search size={22} strokeWidth={1.85} aria-hidden />
          <input
            ref={buscador}
            type="search"
            aria-label="Buscar en las guías"
            value={texto}
            onChange={(e) => cambiar({ texto: e.target.value })}
            placeholder="Buscar guías o temas"
            aria-controls="resultados-guias"
            autoComplete="off"
            enterKeyHint="search"
          />
          {texto && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                cambiar({ texto: "" });
                buscador.current?.focus();
              }}
            >
              <X size={18} />
            </button>
          )}
          <button
            type="button"
            className={s.filterButton}
            aria-label="Filtros"
            ref={filtrosBtn}
            aria-expanded={panel}
            aria-controls={panelId}
            onClick={() => setPanel(!panel)}
          >
            <SlidersHorizontal size={17} />
            <span>Filtros</span>
            {activos.length > 0 && <b>{activos.length}</b>}
          </button>
        </form>
        <div id={panelId} className={s.panel} hidden={!panel}>
          {opciones
            .filter((op) => op.items.length)
            .map((op) => (
              <label key={op.key}>
                {op.label}
                <select
                  id={"filtro-" + op.key}
                  value={filtros[op.key]}
                  onChange={(e) => cambiar({ [op.key]: e.target.value })}
                >
                  <option value={TODOS}>{op.todos}</option>
                  {op.items.map((item) => (
                    <option key={item.valor} value={item.valor}>
                      {item.etiqueta}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          <div>
            <button onClick={limpiar}>Limpiar filtros</button>
            <button onClick={irAResultados}>
              Ver {visibles.length} {visibles.length === 1 ? "guía" : "guías"}
            </button>
          </div>
        </div>
      </div>
      <div className={s.bar}>
        <div role="group" aria-label="Temas" className={s.tabs}>
          <button aria-pressed={curso === TODOS && !soloGuardadas} onClick={limpiar}>
            Todas
          </button>
          {tabs.map((c) => (
            <button
              key={c.valor}
              aria-pressed={curso === c.valor}
              onClick={() => cambiar({ curso: curso === c.valor ? TODOS : c.valor })}
            >
              <MarcaCurso curso={c.valor} id={"guia-tab-" + c.valor} />
              {nombreCorto(c.valor, c.etiqueta)}
            </button>
          ))}
        </div>
        <button
          aria-label="Guardadas"
          className={s.saved}
          aria-pressed={soloGuardadas}
          onClick={() => {
            setSoloGuardadas(!soloGuardadas);
            setLimite(12);
          }}
        >
          <Bookmark size={18} fill={soloGuardadas ? "currentColor" : "none"} />
          <span>Guardadas</span>
          {biblioteca.length > 0 && <b>{biblioteca.length}</b>}
        </button>
      </div>
      <span role="status" className="sr-only">
        {aviso}
      </span>
      {temporal && <p role="status">El navegador no permite guardar la selección al cerrar esta página.</p>}
      <div
        ref={resultados}
        className={s.results}
        id="resultados-guias"
        role="region"
        aria-label="Resultados de guías"
        tabIndex={-1}
      >
        <span className="sr-only" role="status">
          {visibles.length} guías
        </span>
        {filtrando ? (
          <>
            <div className={s.row}>
              <h2>
                {soloGuardadas ? "Guardadas" : "Resultados"} <small>{visibles.length}</small>
              </h2>
              <button className={s.clear} onClick={limpiar}>
                Limpiar filtros
              </button>
            </div>
            {(activos.length > 0 || texto.trim()) && (
              <div className={s.chips}>
                {texto.trim() && (
                  <button onClick={() => cambiar({ texto: "" })}>
                    <span className="sr-only">Quitar búsqueda</span>
                    <span>«{texto.trim()}»</span>
                    <X size={14} />
                  </button>
                )}
                {activos.map((op) => (
                  <button key={op.key} onClick={() => cambiar({ [op.key]: TODOS })}>
                    <span className="sr-only">Quitar filtro</span>
                    <span className={s.filterName}>{op.label}</span>
                    {op.items.find((item) => item.valor === filtros[op.key])?.etiqueta}
                    <X size={14} />
                  </button>
                ))}
              </div>
            )}
            {visibles.length === 0 ? (
              <div className={s.empty}>
                {soloGuardadas && !biblioteca.length ? (
                  <>
                    <Bookmark />
                    <h3>Aún no has guardado guías</h3>
                    <p>Usa el marcador de cada guía para volver a encontrarla en este navegador.</p>
                  </>
                ) : (
                  <>
                    <Search />
                    <h3>No encontramos guías para esta búsqueda</h3>
                    <p>Prueba con otra palabra o quita algún filtro.</p>
                  </>
                )}
                <button onClick={limpiar}>Explorar todas las guías</button>
              </div>
            ) : (
              <>
                <ul className={s.grid}>{visibles.slice(0, limite).map(tarjeta)}</ul>
                {visibles.length > limite && (
                  <button className={s.more} onClick={() => setLimite((l) => l + 12)}>
                    Ver más guías <ChevronDown size={16} />
                  </button>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {destacadas.length > 0 && (
              <Estante guias={destacadas} guardadas={guardadas} guardar={guardar} />
            )}
            {(todosGrupos ? grupos : grupos.slice(0, 6)).map((grupo) => {
              const abierto = expandir.includes(grupo.curso);
              return (
                <section className={s.group} key={grupo.curso} aria-labelledby={"curso-" + grupo.curso}>
                  <div className={s.row}>
                    <h2 id={"curso-" + grupo.curso}>
                      <MarcaCurso curso={grupo.curso} id={"guia-grupo-" + grupo.curso} />
                      {nombreCorto(grupo.curso, grupo.nombre)} <small>{grupo.guias.length}</small>
                    </h2>
                    {grupo.curso !== "general" && (
                      <Link href={rutaLocal(iso, "/cursos/" + grupo.curso)}>
                        Ver curso <ArrowUpRight size={16} />
                      </Link>
                    )}
                  </div>
                  <ul className={s.grid}>
                    {(abierto ? grupo.guias : grupo.guias.slice(0, 3)).map(tarjeta)}
                  </ul>
                  {grupo.guias.length > 3 && (
                    <button
                      className={s.more}
                      aria-expanded={abierto}
                      onClick={() => {
                        setExpandir((prev) =>
                          abierto ? prev.filter((c) => c !== grupo.curso) : [...prev, grupo.curso],
                        );
                        if (abierto) document.getElementById("curso-" + grupo.curso)?.scrollIntoView();
                      }}
                    >
                      {abierto ? "Ver menos" : `Ver las ${grupo.guias.length} guías`}{" "}
                      <ChevronDown size={16} />
                    </button>
                  )}
                </section>
              );
            })}
            {grupos.length > 6 && !todosGrupos && (
              <button className={s.all} onClick={() => setTodosGrupos(true)}>
                Ver {grupos.length - 6} temas más <ChevronDown size={18} />
              </button>
            )}
          </>
        )}
      </div>
      <section className={s.directory} aria-labelledby="indice-completo-guias">
        <div className={s.row}>
          <h2 id="indice-completo-guias">Índice completo de guías</h2>
          <Link href={rutaLocal(iso, "/precios")}>
            Precios <ArrowUpRight size={15} />
          </Link>
        </div>
        {grupos.map((grupo) => (
          <details key={grupo.curso}>
            <summary>
              {nombreCorto(grupo.curso, grupo.nombre)} <small>{grupo.guias.length}</small>
              <ChevronDown size={18} />
            </summary>
            <ul>
              {grupo.guias.map((g) => (
                <li key={g.path}>
                  <Link href={g.path} prefetch={false}>
                    {mostrarPais && <span>{g.countryName}</span>}
                    {g.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </div>
  );
}
