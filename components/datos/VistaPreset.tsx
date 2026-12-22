import Link from "@/components/datos/EnlaceNavegacionDatos";
import { getMetaCarreras } from "@/lib/datos/carreras";
import { fechaCorta } from "@/lib/datos/formato";
import {
  filasPreset,
  PRESETS_MAP,
  PRESET_SLUGS,
  respuestaDirectaPreset,
  resumenPreset,
  type PresetRow,
  type PresetSlug,
} from "@/lib/datos/presets";
import {
  breadcrumbsSchema,
  datasetCarrerasSchema,
  faqPageSchema,
  itemListSchema,
  MIGAS_BASE,
} from "@/lib/datos/seo-carreras";
import { comparativaEdicionCarreras } from "@/lib/datos/textos-carreras";
import { cn } from "@/lib/utils";
import { CarrerasAltaAfinidad } from "./CarrerasAltaAfinidad";
import { ComparadorCarrerasLeadBox } from "./ComparadorCarrerasLeadBox";
import { CtaContextualRanking } from "./CtaContextualRanking";
import { CtaDatos } from "./CtaDatos";
import { EnResumen } from "./EnResumen";
import { FaqDatos } from "./FaqDatos";
import { FuenteLinea } from "./FuenteLinea";
import { DatosViewTracker } from "./HubCarrerasExtras";
import { MetodologiaRanking } from "./MetodologiaRanking";
import { MigasDatos } from "./MigasDatos";
import { PorQueCambianRankings } from "./PorQueCambianRankings";
import { RankingPreset, type FilaRankingPreset, type MetricaPreset } from "./RankingPreset";
import { RecursoCitableRanking } from "./RecursoCitableRanking";
import { Top10Directo } from "./Top10Directo";
import s from "./vivo/Ranking.module.css";
import { RankingArranque } from "./vivo/RankingArranque";
import { RankingNav } from "./vivo/RankingNav";
import { VerTodas } from "./vivo/VerTodas";
import { ConTema, TitularDoble } from "./vivo/Vivo";
import b from "./vivo/Bloques.module.css";
import v from "./vivo/vivo.module.css";

/** Cifra que ordena cada ranking: define la barra de cada fila y qué columna no se repite. */
const METRICA: Record<PresetSlug, MetricaPreset> = {
  "mejor-pagadas": "ing4",
  "mas-empleabilidad": "emp1",
  "peor-sueldo": "ing4",
  "menor-empleabilidad": "emp1",
  "perdieron-empleabilidad": "crec",
  "tecnicas-mejor-pagadas": "ing4",
  "crecieron-en-sueldo-real": "crec",
  "bajaron-sueldo-real": "crec",
  "mejor-pagadas-alta-empleabilidad": "ing4",
  "mejor-sueldo-por-arancel": "ratio",
  "baratas-con-buena-empleabilidad": "arancel",
  "mejor-pagadas-vespertinas": "ing4",
};

function aFilas(filas: PresetRow[]): FilaRankingPreset[] {
  return filas.map((r, idx) => ({
    pos: idx + 1,
    slug: r.slug,
    tipo: r.tipo,
    nombre: r.nombre,
    area: r.area,
    valor: r.valorMetrica,
    texto: r.textoMetrica,
    ing4: r.ing4,
    emp1: r.emp1,
    arancel: r.arancel_med,
    dur: r.dur_real,
  }));
}

function TituloConMarcador({ texto, marcador }: { texto: string; marcador: string }) {
  const i = texto.indexOf(marcador);
  if (i < 0) return <>{texto}</>;
  return (
    <>
      {texto.slice(0, i)}
      <span className={s.marca}>{marcador}</span>
      {texto.slice(i + marcador.length)}
    </>
  );
}

export function VistaPreset({ slug }: { slug: PresetSlug }) {
  const def = PRESETS_MAP[slug];
  const meta = getMetaCarreras();
  const metrica = METRICA[slug];
  const esMejorPagadas = slug === "mejor-pagadas";

  const filasU = esMejorPagadas ? filasPreset(slug, "u") : [];
  const filasIp = esMejorPagadas ? filasPreset(slug, "ip") : [];
  const filasCft = esMejorPagadas ? filasPreset(slug, "cft") : [];
  const filasUnicas = esMejorPagadas ? filasU : filasPreset(slug);

  const resumen = resumenPreset(slug, filasUnicas);

  const migas = [
    ...MIGAS_BASE,
    { label: def.tituloCorto, path: `/datos/carreras/${slug}` },
  ];

  const itemsSchema = esMejorPagadas ? [...filasU, ...filasIp, ...filasCft] : filasUnicas;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      datasetCarrerasSchema({
        path: `/datos/carreras/${slug}`,
        name: def.h1,
        description: def.descriptionSeo,
        csvPath: def.csvPath,
        csvName: `${def.tituloCorto} (CSV)`,
      }),
      itemListSchema(
        def.h1,
        itemsSchema.map((r) => ({ nombre: r.nombre, slug: r.slug, tipo: r.tipo }))
      ),
      faqPageSchema(def.faqs),
      breadcrumbsSchema(migas),
    ],
  };

  // Mejor pagadas: cada tipo es su propio ranking, así que se muestra al primero de cada uno.
  const lideres = esMejorPagadas
    ? [filasU[0], filasIp[0], filasCft[0]].filter((f): f is PresetRow => Boolean(f))
    : undefined;
  const maxTipos = Math.max(0, ...[...filasIp, ...filasCft].map((r) => r.ing4 ?? 0)) || 1;

  const filasCliente = esMejorPagadas
    ? [...aFilas(filasU), ...aFilas(filasIp), ...aFilas(filasCft)]
    : aFilas(filasUnicas);

  return (
    <ConTema tema="carreras" className={s.pagina}>
      <DatosViewTracker evento="datos_preset_view" params={{ preset: slug }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <MigasDatos migas={migas} />

      <header className={v.portada}>
        <h1 className={s.titulo}>
          <TituloConMarcador texto={def.h1} marcador={def.h1Marcador} />
        </h1>
        <p className={v.bajada}>{def.descriptionSeo}</p>
        <p className={v.fuente}>
          Edición {meta.edicion} · pesos de septiembre de 2026 · fuente mifuturo.cl (SIES, Mineduc) ·
          revisado el <span className="whitespace-nowrap">{fechaCorta(meta.fetched_at)}</span>
        </p>
      </header>

      <RankingNav
        actual={`/datos/carreras/${slug}`}
        items={PRESET_SLUGS.map((p) => ({
          href: `/datos/carreras/${p}`,
          label: PRESETS_MAP[p].tituloCorto,
        }))}
      />

      <div className={s.escena}>
        <Top10Directo
          filas={filasUnicas.slice(0, 10)}
          fraseRespuesta={respuestaDirectaPreset(slug, filasUnicas)}
          tipoColumna={def.metrica}
          rankingSlug={slug}
          lideres={lideres}
          tituloLista={esMejorPagadas ? "Las 10 primeras en Universidades" : undefined}
          medida={
            metrica === "ratio"
              ? {
                  label: def.columnaExtraLabel,
                  datos: filasUnicas.map((r) => ({ valor: r.valorMetrica, texto: r.textoMetrica })),
                }
              : undefined
          }
        />
      </div>

      <div className={s.sec}>
        <CtaContextualRanking areaContexto={def.areaContexto} rankingSlug={slug} />
      </div>

      {slug === "mas-empleabilidad" ? (
        <p className={cn(s.guia, "mt-8")}>
          ¿Buscas entrar a un área con alta demanda laboral sin cursar otra carrera larga? Revisa nuestra guía sobre{" "}
          <Link href="/guias/como-ser-analista-de-datos">cómo ser analista de datos</Link>{" "}
          y conoce el{" "}
          <Link href="/cursos/analisis-de-datos">curso de análisis de datos en vivo</Link>.
        </p>
      ) : null}

      <section aria-labelledby="ranking-titulo" className={s.sec}>
        <div className={s.intro}>
          <TitularDoble id="ranking-titulo" gris="Filtra, busca y ordena.">
            Ranking completo
          </TitularDoble>
          <p>
            Abre cualquier carrera para ver su sueldo año a año, las instituciones que la dictan y
            sus aranceles.
          </p>
        </div>
        <RankingPreset
          filas={filasCliente}
          metrica={metrica}
          metricaLabel={def.columnaExtraLabel}
          separadoPorTipo={esMejorPagadas}
          hrefExplorador={`/datos/carreras${def.queryFiltros}`}
          rankingSlug={slug}
        />
      </section>

      {esMejorPagadas && (filasIp.length > 0 || filasCft.length > 0) ? (
        <div className={cn(s.sec, s.tipos)}>
          {[
            { id: "top-ip-ssr", titulo: `Top ${filasIp.length} en Institutos Profesionales (IP)`, filas: filasIp },
            { id: "top-cft-ssr", titulo: `Top ${filasCft.length} en Centros de Formación Técnica (CFT)`, filas: filasCft },
          ]
            .filter((bloque) => bloque.filas.length > 0)
            .map((bloque, n) => (
              <section key={bloque.id} aria-labelledby={bloque.id} className={s.tipo} data-plano={n > 0 || undefined}>
                <RankingArranque />
                <h3 id={bloque.id}>{bloque.titulo}</h3>
                <ol className={b.corta}>
                  {bloque.filas.map((r, idx) => (
                    <li key={`${bloque.id}-${r.slug}`} data-carrera>
                      <span>{idx + 1}.</span>
                      <div>
                        <Link href={`/datos/carreras/${r.slug}#tipo-${r.tipo}`} prefetch={false}>
                          {r.nombre}
                        </Link>
                        <small>{r.area}</small>
                      </div>
                      <b>{r.textoMetrica}</b>
                      <i aria-hidden="true" style={{ width: `${(((r.ing4 ?? 0) / maxTipos) * 100).toFixed(1)}%` }} />
                    </li>
                  ))}
                </ol>
                {bloque.filas.length > 10 ? <VerTodas total={bloque.filas.length} /> : null}
              </section>
            ))}
        </div>
      ) : null}

      <div className={s.sec}>
        <EnResumen
          frases={resumen}
          fuente={`Fuente: www.mifuturo.cl (SIES, Mineduc), edición ${meta.edicion}.`}
        />
      </div>

      <section aria-labelledby="metodologia-preset-titulo" className={cn(s.sec, s.metodo)}>
        <TitularDoble id="metodologia-preset-titulo">Cómo se construye este ranking</TitularDoble>
        <div>
          {def.metodologia.map((parrafo) => (
            <p key={parrafo}>{parrafo}</p>
          ))}
        </div>
      </section>

      <div className={cn(s.sec, "space-y-8")}>
        <PorQueCambianRankings comparativa={comparativaEdicionCarreras()} />
        <MetodologiaRanking meta={meta} />
        <RecursoCitableRanking
          rankingSlug={slug}
          titulo={def.h1}
          urlPath={`/datos/carreras/${slug}`}
          csvPath={def.csvPath}
          edicion={meta.edicion}
        />
      </div>

      <div className={s.sec}>
        <CarrerasAltaAfinidad />
      </div>

      <div className={s.sec}>
        <FaqDatos faqs={def.faqs} />
      </div>

      <div className={cn(s.sec, "space-y-8")}>
        {slug === "mejor-pagadas" || slug === "mas-empleabilidad" ? (
          <ComparadorCarrerasLeadBox
            pais="cl"
            pageKey={`/datos/carreras/${slug}`}
            pagina={`/datos/carreras/${slug}`}
          />
        ) : null}
        <CtaDatos pagina={`/datos/carreras/${slug}`} />
        <FuenteLinea edicion={meta.edicion} conAviso />
      </div>
    </ConTema>
  );
}
