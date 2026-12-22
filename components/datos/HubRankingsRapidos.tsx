"use client";

import * as React from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trackDatosCarreraClick } from "@/lib/analytics/marketing";
import { normalizarTexto } from "@/lib/datos/formato";
import { TitularDoble } from "./vivo/Vivo";
import s from "./vivo/CarrerasHub.module.css";

export interface FilaMiniRanking {
  slug: string;
  tipo: string;
  tipoCorto: string;
  nombre: string;
  area: string;
  metricaTexto: string;
  /** Valor numérico de la métrica: largo de la barra, desde 0. */
  valor: number | null;
}

export interface GrupoMiniRanking {
  id: string;
  tabLabel: string;
  titulo: string;
  subtitulo: string;
  hrefVerMas: string;
  filas: FilaMiniRanking[];
}

export function HubRankingsRapidos({ grupos }: { grupos: GrupoMiniRanking[] }) {
  // En móvil se ven los 5 primeros; los demás siguen en el HTML.
  const [completo, setCompleto] = React.useState(false);
  if (grupos.length === 0) return null;

  return (
    <>
      <TitularDoble gris="por categoría">Rankings rápidos</TitularDoble>
      <Tabs defaultValue={grupos[0].id} className={s.rankings}>
        <div className={s.categorias}>
          <TabsList className={s.tabs} aria-label="Categoría del ranking">
            {grupos.map((g) => (
              <TabsTrigger key={g.id} value={g.id} className={s.tab}>
                {g.tabLabel}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className={s.tablero}>
          {grupos.map((g) => {
            const max = Math.max(...g.filas.map((f) => f.valor ?? 0)) || 1;
            return (
              <TabsContent key={g.id} value={g.id} keepMounted className="mt-0 data-[hidden]:hidden">
                <h3>{g.titulo}</h3>
                <p>{g.subtitulo}</p>

                <ol className={completo ? undefined : s.recortada}>
                  {g.filas.map((r, i) => (
                    <li key={`${g.id}-${r.slug}-${r.tipo}`}>
                      <span className={s.num}>{i + 1}</span>
                      <Link
                        href={`/datos/carreras/${r.slug}${r.tipo !== "u" ? `#tipo-${r.tipo}` : ""}`}
                        prefetch={false}
                        onClick={() =>
                          trackDatosCarreraClick({
                            ranking: g.id,
                            carrera_slug: r.slug,
                            posicion: i + 1,
                            tipo: r.tipo,
                          })
                        }
                      >
                        <span>{r.nombre}</span>
                        <small>
                          {r.tipoCorto} · {r.area}
                        </small>
                      </Link>
                      <b>{r.metricaTexto}</b>
                      <span className={s.pista} aria-hidden="true">
                        <i style={{ width: `${((r.valor ?? 0) / max) * 100}%`, "--i": i } as React.CSSProperties} />
                      </span>
                    </li>
                  ))}
                </ol>

                <div className={s.pie}>
                  {g.filas.length > 5 ? (
                    <button type="button" className={s.mas} aria-expanded={completo} onClick={() => setCompleto((v) => !v)}>
                      {completo ? "Ver sólo 5" : `Ver los ${g.filas.length}`}
                    </button>
                  ) : null}
                  <Link href={g.hrefVerMas} className={s.completo}>
                    Ver ranking completo
                  </Link>
                </div>
              </TabsContent>
            );
          })}
        </div>
      </Tabs>
    </>
  );
}

export interface GrupoDirectorioArea {
  area: string;
  areaSlug: string;
  carreras: { slug: string; nombre: string }[];
}

export function HubDirectorioAreas({
  grupos,
  totalCarreras,
  edicion,
}: {
  grupos: GrupoDirectorioArea[];
  totalCarreras: number;
  edicion: string;
}) {
  const [filtro, setFiltro] = React.useState("");
  const [abiertas, setAbiertas] = React.useState<ReadonlySet<string>>(new Set());
  const q = normalizarTexto(filtro);
  const coincide = (nombre: string) => !q || normalizarTexto(nombre).includes(q);
  const sinResultados = !grupos.some((g) => g.carreras.some((c) => coincide(c.nombre)));
  const max = Math.max(1, ...grupos.map((g) => g.carreras.length));

  return (
    <>
      <TitularDoble id="directorio-carreras-titulo" gris="por área del conocimiento">
        Directorio completo
      </TitularDoble>
      <div className={s.dirCabeza}>
        <p>
          Acceso directo a las {totalCarreras} fichas oficiales de mifuturo.cl (edición {edicion}).
        </p>
        <input
          type="search"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Filtrar directorio..."
          aria-label="Filtrar directorio de carreras"
        />
      </div>

      <div className={s.directorio}>
        {grupos.map(({ area, areaSlug, carreras }) => {
          const visibles = carreras.filter((c) => coincide(c.nombre)).length;

          return (
            <details
              key={area}
              hidden={visibles === 0}
              open={q ? visibles > 0 : abiertas.has(area)}
              onToggle={(e) => {
                if (q) return;
                const abierta = e.currentTarget.open;
                setAbiertas((previas) => {
                  if (previas.has(area) === abierta) return previas;
                  const nuevas = new Set(previas);
                  if (abierta) nuevas.add(area);
                  else nuevas.delete(area);
                  return nuevas;
                });
              }}
            >
              <summary>
                <h3>{area}</h3>
                <span className={s.pista} aria-hidden="true">
                  <i style={{ width: `${(visibles / max) * 100}%` }} />
                </span>
                <b>
                  {visibles}
                  <span className="sr-only"> carreras</span>
                </b>
              </summary>
              <div>
                <Link href={`/datos/carreras/areas/${areaSlug}`} className={s.verArea}>
                  Ver el área {area}
                </Link>
                <ul>
                  {carreras.map((c) => (
                    <li key={c.slug} hidden={!coincide(c.nombre)}>
                      <Link
                        href={`/datos/carreras/${c.slug}`}
                        prefetch={false}
                        onClick={() =>
                          trackDatosCarreraClick({
                            ranking: "directorio_areas",
                            carrera_slug: c.slug,
                          })
                        }
                      >
                        {c.nombre}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })}
      </div>
      {sinResultados ? <p role="status">Ninguna carrera coincide con la búsqueda.</p> : null}
    </>
  );
}
