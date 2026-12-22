"use client";

import * as React from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { BuscadorCarreras } from "@/components/datos/BuscadorCarreras";
import { trackDatosCarreraClick } from "@/lib/analytics/marketing";
import { TIPO_ETIQUETAS, type TipoIesKey } from "@/lib/datos/carreras-tipos";
import { expandirConsulta, SINONIMOS_CARRERAS } from "@/lib/datos/carreras-sinonimos";
import { anosDesdeSemestres, pesos, porcentaje } from "@/lib/datos/formato";
import b from "./vivo/Bloques.module.css";
import s from "./vivo/RankingLista.module.css";
import { VerTodas } from "./vivo/VerTodas";

/** Qué cifra ordena el ranking. Decide la columna con barra y cuál secundaria se omite. */
export type MetricaPreset = "ing4" | "emp1" | "ratio" | "arancel" | "crec";

export interface FilaRankingPreset {
  /** Posición original en el ranking (por tipo si el ranking va separado por tipo). */
  pos: number;
  slug: string;
  tipo: TipoIesKey;
  nombre: string;
  area: string;
  valor: number | null;
  texto: string;
  ing4: number | null;
  emp1: number | null;
  arancel: number | null;
  dur: number | null;
}

type FiltroTipo = TipoIesKey | "todas";
type Orden = "pos" | "ing4" | "emp1" | "arancel" | "dur";

const ETIQUETA_FILTRO: Record<TipoIesKey, string> = {
  u: "Universidades",
  ip: "Institutos (IP)",
  cft: "CFT",
};

const ORDENES: { key: Orden; label: string }[] = [
  { key: "pos", label: "Posición en el ranking" },
  { key: "ing4", label: "Mayor sueldo al 4.º año" },
  { key: "emp1", label: "Mayor empleabilidad" },
  { key: "arancel", label: "Menor arancel" },
  { key: "dur", label: "Menor duración real" },
];

interface Columna {
  key: "ing4" | "emp1" | "arancel" | "dur";
  label: string;
  corto: string;
  formato: (f: FilaRankingPreset) => string;
}

const COLUMNAS: Columna[] = [
  { key: "ing4", label: "Sueldo 4.º año", corto: "Sueldo 4.º", formato: (f) => pesos(f.ing4) },
  { key: "emp1", label: "Empleabilidad 1.er año", corto: "Empleo 1.er", formato: (f) => porcentaje(f.emp1) },
  { key: "arancel", label: "Arancel anual", corto: "Arancel", formato: (f) => pesos(f.arancel) },
  {
    key: "dur",
    label: "Duración real",
    corto: "Duración",
    formato: (f) => (f.dur !== null ? anosDesdeSemestres(f.dur) : "Sin dato"),
  },
];

function coincide(fila: FilaRankingPreset, q: string): boolean {
  if (!q) return true;
  const nombre = expandirConsulta(fila.nombre);
  const area = expandirConsulta(fila.area);
  if (nombre.includes(q) || area.includes(q)) return true;
  const sinonimos = SINONIMOS_CARRERAS[fila.slug] ?? [];
  if (sinonimos.some((s) => expandirConsulta(s).includes(q))) return true;
  const tokens = q.split(" ").filter((t) => t.length > 1);
  return tokens.length > 1 && tokens.every((t) => nombre.includes(t));
}

function ordenar(filas: FilaRankingPreset[], orden: Orden): FilaRankingPreset[] {
  if (orden === "pos") return filas;
  const valor = (f: FilaRankingPreset) => f[orden];
  const desc = orden === "ing4" || orden === "emp1";
  return [...filas].sort((a, b) => {
    const va = valor(a);
    const vb = valor(b);
    if (va === null && vb === null) return a.pos - b.pos;
    if (va === null) return 1;
    if (vb === null) return -1;
    return desc ? vb - va : va - vb;
  });
}

export function RankingPreset({
  filas,
  metrica,
  metricaLabel,
  separadoPorTipo,
  hrefExplorador,
  rankingSlug = "preset",
}: {
  filas: FilaRankingPreset[];
  metrica: MetricaPreset;
  metricaLabel: string;
  /** true: cada tipo es un ranking propio (sin opción «Todas»). */
  separadoPorTipo: boolean;
  hrefExplorador: string;
  rankingSlug?: string;
}) {
  const idBase = React.useId();
  const [consulta, setConsulta] = React.useState("");
  const [tipo, setTipo] = React.useState<FiltroTipo>(separadoPorTipo ? "u" : "todas");
  const [orden, setOrden] = React.useState<Orden>("pos");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const q = expandirConsulta(consulta);

  const conteoPorTipo = React.useMemo(() => {
    const c: Record<TipoIesKey, number> = { u: 0, ip: 0, cft: 0 };
    for (const f of filas) c[f.tipo]++;
    return c;
  }, [filas]);

  const opcionesTipo: { key: FiltroTipo; label: string; n: number }[] = [
    ...(separadoPorTipo ? [] : [{ key: "todas" as const, label: "Todas", n: filas.length }]),
    ...(["u", "ip", "cft"] as const)
      .filter((k) => conteoPorTipo[k] > 0)
      .map((k) => ({
        key: k,
        label: ETIQUETA_FILTRO[k],
        n: conteoPorTipo[k],
      })),
  ];

  const delTipo = React.useMemo(
    () => (tipo === "todas" ? filas : filas.filter((f) => f.tipo === tipo)),
    [filas, tipo]
  );

  const visibles = React.useMemo(
    () => ordenar(delTipo.filter((f) => coincide(f, q)), orden),
    [delTipo, q, orden]
  );

  // Con una búsqueda activa se muestran todas las coincidencias, también en móvil.
  const sinPlegar = Boolean(q) || visibles.length <= 10;

  // Si la búsqueda no encuentra nada en el tipo activo, cuenta cuántas hay en los otros.
  const enOtrosTipos = React.useMemo(() => {
    if (!q || visibles.length > 0 || tipo === "todas") return [];
    return (["u", "ip", "cft"] as const)
      .filter((k) => k !== tipo)
      .map((k) => ({
        key: k,
        label: ETIQUETA_FILTRO[k],
        n: filas.filter((f) => f.tipo === k && coincide(f, q)).length,
      }))
      .filter((o) => o.n > 0);
  }, [q, visibles.length, tipo, filas]);

  // La escala incluye siempre el cero; las variaciones negativas crecen hacia la izquierda.
  const escala = React.useMemo(() => {
    const valores = delTipo.map((f) => f.valor ?? 0);
    const lo = Math.min(0, ...valores);
    const hi = metrica === "emp1" ? 1 : Math.max(0, ...valores);
    return { lo, rango: hi - lo || 1 };
  }, [delTipo, metrica]);

  const columnas = COLUMNAS.filter((c) => c.key !== metrica);
  const ordenes = ORDENES.filter((o) => o.key !== metrica);
  const mostrarTipo = !separadoPorTipo;

  const limpiar = () => {
    setConsulta("");
    inputRef.current?.focus();
  };

  const plantilla = { "--sec": columnas.length } as React.CSSProperties;

  const etiquetaTipo = opcionesTipo.find((o) => o.key === tipo)?.label ?? "";

  return (
    <div>
      <div className={s.controles}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor={`${idBase}-q`}
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Busca una carrera en este ranking
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id={`${idBase}-q`}
                type="search"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && consulta) {
                    e.preventDefault();
                    setConsulta("");
                  }
                }}
                placeholder="Nombre, área o apodo (ej. enfermería, tens, informática)"
                autoComplete="off"
                className={s.campo}
              />
              {consulta ? (
                <button
                  type="button"
                  onClick={limpiar}
                  aria-label="Borrar búsqueda"
                  className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground active:bg-secondary"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="lg:w-60">
            <label
              htmlFor={`${idBase}-orden`}
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Ordenar por
            </label>
            <div className="relative">
              <select
                id={`${idBase}-orden`}
                value={orden}
                onChange={(e) => setOrden(e.target.value as Orden)}
                className={s.selector}
              >
                {ordenes.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.key === "pos" ? `Posición (${metricaLabel.toLowerCase()})` : o.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {opcionesTipo.length > 1 ? (
            <div
              role="group"
              aria-label="Tipo de institución"
              className={s.segmentos}
            >
              {opcionesTipo.map((o) => {
                const activo = tipo === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setTipo(o.key)}
                  >
                    {o.label}
                    <span>
                      {o.n}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}

          <Link
            href={hrefExplorador}
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl px-1 text-sm font-medium text-blue-700 underline-offset-4 hover:underline sm:h-9 sm:self-auto"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Más filtros en el explorador de 165 carreras
          </Link>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {visibles.length === delTipo.length
          ? `Mostrando las ${delTipo.length} carreras`
          : `${visibles.length} de ${delTipo.length} carreras coinciden`}
      </p>

      {visibles.length === 0 ? (
        <div className="space-y-4 rounded-[28px] bg-[#f5f5f6] px-5 py-12 text-center sm:px-8">
          <p className="mx-auto max-w-md text-base text-foreground">
            Ninguna carrera de {tipo === "todas" ? "este ranking" : `la lista de ${etiquetaTipo}`}{" "}
            coincide con <strong className="font-semibold">«{consulta.trim()}»</strong>.
          </p>
          {enOtrosTipos.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-2">
              {enOtrosTipos.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setTipo(o.key)}
                  className="inline-flex h-11 items-center rounded-full border border-foreground bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/85"
                >
                  Ver {o.n} en {o.label}
                </button>
              ))}
            </div>
          ) : (
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Puede que no entre en este top 25. Búscala entre todas las carreras para ver su
              sueldo, empleabilidad y arancel.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={limpiar}
              className="inline-flex h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:border-foreground/40 active:bg-muted"
            >
              Borrar búsqueda
            </button>
            <BuscadorCarreras
              variante="boton"
              atajos={false}
              consultaInicial={consulta.trim()}
              botonClassName="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-blue-700 hover:border-foreground/40 active:bg-muted"
            >
              <Search className="size-4" aria-hidden="true" />
              Buscar en todas las carreras
            </BuscadorCarreras>
          </div>
        </div>
      ) : (
        <>
          <div aria-hidden="true" className={s.encabezado} style={plantilla}>
            <span>#</span>
            <span>Carrera</span>
            <span>{metricaLabel}</span>
            {columnas.map((c) => (
              <span key={c.key}>{c.label}</span>
            ))}
          </div>

          <ol className={sinPlegar ? undefined : b.corta}>
            {visibles.map((f) => {
              const ancho = f.valor !== null ? (Math.abs(f.valor) / escala.rango) * 100 : 0;
              const cero = (-escala.lo / escala.rango) * 100;
              const izq = f.valor !== null && f.valor < 0 ? cero - ancho : cero;
              return (
                <li key={`${f.slug}-${f.tipo}`} className={s.fila} style={plantilla}>
                  <span className={s.num}>
                    <span className="sr-only">Puesto </span>
                    {f.pos}
                  </span>

                  <div className={s.nombre}>
                    <Link
                      href={`/datos/carreras/${f.slug}${f.tipo !== "u" ? `#tipo-${f.tipo}` : ""}`}
                      onClick={() =>
                        trackDatosCarreraClick({
                          ranking: rankingSlug,
                          carrera_slug: f.slug,
                          posicion: f.pos,
                          tipo: f.tipo,
                        })
                      }
                    >
                      {f.nombre}
                    </Link>
                    <span>
                      {f.area}
                      {mostrarTipo ? ` · ${TIPO_ETIQUETAS[f.tipo].corto}` : null}
                    </span>
                  </div>

                  <div className={s.metrica}>
                    <b>
                      <span className="sr-only">{metricaLabel}: </span>
                      {f.texto}
                    </b>
                    <div aria-hidden="true" className={s.fina}>
                      <i style={{ left: `${izq.toFixed(2)}%`, width: `${ancho.toFixed(2)}%` }} />
                      {escala.lo < 0 ? <em style={{ left: `${cero}%` }} /> : null}
                    </div>
                  </div>

                  <dl className={s.datos}>
                    {columnas.map((c, i) => (
                      // En móvil caben tres cifras; la cuarta (duración) se ve en la ficha.
                      <div key={c.key} data-extra={i >= 3 || undefined}>
                        <dt>{c.corto}</dt>
                        <dd>{c.formato(f)}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              );
            })}
          </ol>
          {sinPlegar ? null : <VerTodas key={`${tipo}-${orden}`} total={visibles.length} />}
        </>
      )}
    </div>
  );
}
