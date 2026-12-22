import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { EnjambreCarreras } from "@/components/datos/vivo/EnjambreCarreras";
import { datosEnjambre } from "@/components/datos/vivo/enjambre";
import { ConTema, Reel, TitularDoble } from "@/components/datos/vivo/Vivo";
import { CarrerasHerramientas } from "@/components/datos/vivo/CarrerasHerramientas";
import { CarrerasListas } from "@/components/datos/vivo/CarrerasListas";
import bloques from "@/components/datos/vivo/Bloques.module.css";
import enlaces from "@/components/datos/vivo/CarrerasEnlaces.module.css";
import vivo from "@/components/datos/vivo/vivo.module.css";
import { ComparadorCarrerasLeadBox } from "@/components/datos/ComparadorCarrerasLeadBox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  areasUnicas,
  esFichaIndexable,
  getCarreras,
  getMetaCarreras,
  getRankingCarreras,
  regionesUnicas,
  TIPO_ETIQUETAS,
  type RankingItem,
} from "@/lib/datos/carreras";
import {
  anosDesdeSemestres,
  fechaCorta,
  mesCorto,
  pesos,
  porcentaje,
  variacionPorcentual,
} from "@/lib/datos/formato";
import { getIpcSeries } from "@/lib/datos/ipc";
import {
  breadcrumbsSchema,
  datasetCarrerasSchema,
  faqPageSchema,
  itemListSchema,
  metadataHubCarreras,
  MIGAS_BASE,
} from "@/lib/datos/seo-carreras";
import { faqsHubCarreras, resumenHubCarreras, comparativaEdicionCarreras } from "@/lib/datos/textos-carreras";
import { BuscadorCarreras } from "@/components/datos/BuscadorCarreras";
import { CarrerasAltaAfinidad } from "@/components/datos/CarrerasAltaAfinidad";
import { CtaContextualRanking } from "@/components/datos/CtaContextualRanking";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { EnResumen } from "@/components/datos/EnResumen";
import { FaqDatos } from "@/components/datos/FaqDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import {
  ComoCitarBox,
  CsvDownloadButtons,
  DatosViewTracker,
} from "@/components/datos/HubCarrerasExtras";
import {
  HubDirectorioAreas,
  HubRankingsRapidos,
  type GrupoDirectorioArea,
  type GrupoMiniRanking,
} from "@/components/datos/HubRankingsRapidos";
import { InstitucionesDestacadas } from "@/components/datos/InstitucionesDestacadas";
import { getTarjetasInstituciones } from "@/lib/datos/instituciones-paginas";
import { areaSlugDeNombre } from "@/lib/datos/areas-paginas";
import { getRegionesCarreras } from "@/lib/datos/regiones-paginas";
import { MetodologiaRanking } from "@/components/datos/MetodologiaRanking";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { PorQueCambianRankings } from "@/components/datos/PorQueCambianRankings";
import { RankingCarrerasProgresivo } from "@/components/datos/RankingCarrerasProgresivo";
import { RecursoCitableRanking } from "@/components/datos/RecursoCitableRanking";
import { TablaRankingCarreras } from "@/components/datos/TablaRankingCarreras";
import { Top10Directo } from "@/components/datos/Top10Directo";

export const dynamic = "force-static";
export const revalidate = false;

export function generateMetadata(): Metadata {
  return metadataHubCarreras();
}

const REGIONES_DESTACADAS_SLUGS = [
  "metropolitana",
  "valparaiso",
  "biobio",
  "araucania",
  "los-lagos",
  "maule",
] as const;

const CARRERAS_POPULARES = [
  { slug: "medicina", label: "Medicina" },
  { slug: "ingenieria-comercial", label: "Ing. Comercial" },
  { slug: "ingenieria-civil-en-computacion-e-informatica", label: "Informática" },
  { slug: "enfermeria", label: "Enfermería" },
] as const;

function toMiniFilas(
  filas: RankingItem[],
  metrica: (r: RankingItem) => string,
  valor: (r: RankingItem) => number | null,
) {
  return filas.map((r) => ({
    slug: r.slug,
    tipo: r.tipo,
    tipoCorto: TIPO_ETIQUETAS[r.tipo].corto,
    nombre: r.nombre,
    area: r.area,
    metricaTexto: metrica(r),
    valor: valor(r),
  }));
}

export default function CarrerasHubPage() {
  const meta = getMetaCarreras();
  const ranking = getRankingCarreras();
  const areas = areasUnicas();
  const regiones = regionesUnicas();
  const ipcSeries = [...getIpcSeries()];
  const resumen = resumenHubCarreras();
  const faqs = faqsHubCarreras();
  const tarjetasInstituciones = getTarjetasInstituciones();

  const arancelesOrdenados = ranking
    .map((r) => r.arancel_med)
    .filter((x): x is number => x !== null && x > 0)
    .sort((a, b) => a - b);
  const arancelP95 =
    arancelesOrdenados[Math.floor(arancelesOrdenados.length * 0.95)] ?? 8_000_000;

  // Primeras 25 filas de universidades en HTML del servidor para SEO
  const initialTop25U = ranking
    .filter((r) => r.tipo === "u" && r.ing4 !== null)
    .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 25);

  const top10U = initialTop25U.slice(0, 10);
  const top10Ip = ranking
    .filter((r) => r.tipo === "ip" && r.ing4 !== null)
    .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 10);
  const top10Cft = ranking
    .filter((r) => r.tipo === "cft" && r.ing4 !== null)
    .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 10);
  const top10Emp = ranking
    .filter((r) => r.emp1 !== null && (r.titulados ?? 0) >= 100)
    .sort((a, b) => (b.emp1 ?? 0) - (a.emp1 ?? 0) || (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 10);
  const top10Crec = ranking
    .filter((r) => r.yoy_real_4 !== null && (r.titulados ?? 0) >= 100)
    .sort((a, b) => (b.yoy_real_4 ?? -99) - (a.yoy_real_4 ?? -99))
    .slice(0, 10);
  const top10Cortas = ranking
    .filter((r) => r.dur_real !== null && r.dur_real <= 8 && r.ing4 !== null)
    .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 10);

  // Ejemplos reales para las miniaturas de las herramientas.
  const duelo = ["medicina", "enfermeria"].flatMap((slug) => {
    const r = ranking.find((x) => x.slug === slug && x.tipo === "u");
    return r?.ing4 ? [{ nombre: r.nombre, sueldo: r.ing4 }] : [];
  });
  const medicina = ranking.find((x) => x.slug === "medicina" && x.tipo === "u");
  const retornoEjemplo =
    medicina?.arancel_med && medicina.dur_real && medicina.ing4
      ? {
          nombre: medicina.nombre,
          meses: Math.max(1, Math.round((medicina.arancel_med * (medicina.dur_real / 2)) / medicina.ing4)),
        }
      : null;

  const gruposMiniRanking: GrupoMiniRanking[] = [
    {
      id: "top-u",
      tabLabel: "Universidades",
      titulo: "Top 10 en Universidades",
      subtitulo: "Ingreso bruto mensual promedio al 4.º año (pesos de sep-2026)",
      hrefVerMas: "/datos/carreras/mejor-pagadas",
      filas: toMiniFilas(top10U, (r) => pesos(r.ing4), (r) => r.ing4),
    },
    {
      id: "top-ip",
      tabLabel: "Institutos (IP)",
      titulo: "Top 10 en Institutos Profesionales",
      subtitulo: "Ingreso bruto mensual promedio al 4.º año (pesos de sep-2026)",
      hrefVerMas: "/datos/carreras/mejor-pagadas",
      filas: toMiniFilas(top10Ip, (r) => pesos(r.ing4), (r) => r.ing4),
    },
    {
      id: "top-cft",
      tabLabel: "Técnicos (CFT)",
      titulo: "Top 10 en Centros de Formación Técnica",
      subtitulo: "Ingreso bruto mensual promedio al 4.º año (pesos de sep-2026)",
      hrefVerMas: "/datos/carreras/mejor-pagadas",
      filas: toMiniFilas(top10Cft, (r) => pesos(r.ing4), (r) => r.ing4),
    },
    {
      id: "top-emp",
      tabLabel: "Mayor empleabilidad",
      titulo: "Mayor empleabilidad al 1.er año",
      subtitulo: "Carreras con al menos 100 titulados (edición 2026-2027)",
      hrefVerMas: "/datos/carreras/mas-empleabilidad",
      filas: toMiniFilas(top10Emp, (r) => porcentaje(r.emp1), (r) => r.emp1),
    },
    {
      id: "top-crec",
      tabLabel: "Más crecieron",
      titulo: "Las que más crecieron en sueldo real (2021–2025)",
      subtitulo: "Variación real al 4.º año con al menos 100 titulados",
      hrefVerMas: "/datos/carreras/crecieron-en-sueldo-real",
      filas: toMiniFilas(top10Crec, (r) => variacionPorcentual(r.yoy_real_4), (r) => r.yoy_real_4),
    },
    {
      id: "top-cortas",
      tabLabel: "Carreras cortas",
      titulo: "Carreras cortas mejor pagadas (≤ 4 años reales)",
      subtitulo: "Duración real promedio hasta 8 semestres, ordenadas por ingreso 4.º año",
      hrefVerMas: "/datos/carreras/tecnicas-mejor-pagadas",
      filas: toMiniFilas(top10Cortas, (r) => `${pesos(r.ing4)} · ${anosDesdeSemestres(r.dur_real)}`, (r) => r.ing4),
    },
  ];

  const todasIndexables = getCarreras().filter((c) => esFichaIndexable(c));
  const gruposDirectorio: GrupoDirectorioArea[] = areas
    .map((areaNombre) => ({
      area: areaNombre,
      areaSlug: areaSlugDeNombre(areaNombre),
      carreras: todasIndexables
        .filter((c) => c.area === areaNombre)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
        .map((c) => ({ slug: c.slug, nombre: c.nombre })),
    }))
    .filter((g) => g.carreras.length > 0);
  const regionesDisponibles = new Map(getRegionesCarreras().map((r) => [r.slug, r]));
  const regionesDestacadas = REGIONES_DESTACADAS_SLUGS.flatMap((slug) => {
    const reg = regionesDisponibles.get(slug);
    return reg ? [{ slug: reg.slug, nombre: reg.nombre }] : [];
  });

  const cita = `ProgramBI (${meta.fetched_at.slice(0, 4)}). Observatorio de Carreras en Chile: sueldos, empleabilidad y oferta académica (Edición ${meta.edicion}). Elaboración propia a partir de datos de mifuturo.cl (SIES, Mineduc). Disponible en https://www.programbi.com/datos/carreras`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      datasetCarrerasSchema({
        path: "/datos/carreras",
        name: `Ranking de carreras en Chile (${meta.edicion}): sueldos y empleabilidad`,
        description: `Base estructurada con ${meta.conteos.genericas_unicas} carreras genéricas y ${meta.conteos.filas_C} programas 2026 de Chile, a partir de mifuturo.cl (Mineduc).`,
      }),
      itemListSchema(
        "Top 25 carreras mejor pagadas en universidades en Chile",
        initialTop25U.map((r) => ({ nombre: r.nombre, slug: r.slug, tipo: r.tipo }))
      ),
      faqPageSchema(faqs),
      breadcrumbsSchema(MIGAS_BASE),
    ],
  };

  return (
    <ConTema tema="carreras" className="mx-auto min-w-0 max-w-[1240px] space-y-10 overflow-x-clip px-4 py-6 sm:px-6">
      <DatosViewTracker params={{ pagina: "hub" }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Portada: la pregunta, el buscador y las carreras mismas como imagen */}
      <div className="min-w-0">
        <MigasDatos migas={MIGAS_BASE} />

        <header className={vivo.portada}>
          <h1 className={vivo.titular}>
            ¿Qué estudiar? <Reel simbolos={["puntos", "peso", "anillo"]} /> Compara sueldos{" "}
            <Reel simbolos={["barras", "curva", "puntos"]} fila={1} /> y empleabilidad
          </h1>
          <p className={vivo.bajada}>
            Explora sueldos al 4.º año, empleabilidad al 1.er año y aranceles de{" "}
            {meta.conteos.genericas_unicas} carreras en universidades, IP y CFT.
          </p>
          <div className="mx-auto mt-8 max-w-xl space-y-4 text-left">
            <BuscadorCarreras />
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CARRERAS_POPULARES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/datos/carreras/${c.slug}`}
                  className="inline-flex min-h-11 items-center rounded-full bg-wash px-4 text-[15px] font-medium text-foreground transition-colors hover:bg-slate-200"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </header>

        <section aria-labelledby="enjambre-titulo" className="mt-10 lg:mt-14">
          <h2 id="enjambre-titulo" className="sr-only">
            Las carreras de Chile según sueldo, empleabilidad y área
          </h2>
          <EnjambreCarreras datos={datosEnjambre()} />
          <p className={vivo.fuente}>
            Cada punto es una carrera y su tamaño, la cantidad de titulados. Fuente mifuturo.cl (SIES, Mineduc),
            edición {meta.edicion} · Pesos de septiembre de 2026 · Revisado el {fechaCorta(meta.fetched_at)}
          </p>
        </section>
      </div>

      <CarrerasHerramientas duelo={duelo} retorno={retornoEjemplo} />

      {/* Top 10 directo arriba de los filtros + CTA contextual */}
      <Top10Directo
        filas={top10U}
        fraseRespuesta={`Según mifuturo.cl (SIES ${meta.edicion}, pesos de septiembre de 2026), en Universidades lideran ${top10U[0]?.nombre ?? "Medicina"} (${pesos(top10U[0]?.ing4 ?? null)}), ${top10U[1]?.nombre ?? "Ingeniería Civil Metalúrgica"} (${pesos(top10U[1]?.ing4 ?? null)}) y ${top10U[2]?.nombre ?? "Ingeniería Civil en Minas"} (${pesos(top10U[2]?.ing4 ?? null)}) al 4.º año.`}
        tipoColumna="ing4"
        rankingSlug="mejor-pagadas"
      />

      <CtaContextualRanking areaContexto="datos" rankingSlug="hub-carreras" />

      {/* Explorador interactivo principal (Áreas visuales + TanStack DataTable / Tarjetas + Scatter) */}
      <section id="explorar-carreras" aria-label="Ranking interactivo de carreras" className={`${vivo.seccion} space-y-4`}>
        <div className="space-y-5">
          <div>
            <TitularDoble gris="las carreras">Explora y compara</TitularDoble>
            <p className="mt-3 max-w-xl text-base text-muted-foreground">
              Filtra por área, tipo de institución, región, arancel o duración. Haz clic en cualquier
              carrera para ver su ficha completa.
            </p>
          </div>
          <div className={enlaces.vistas}>
            <Link href="/datos/carreras/areas">Ver por área</Link>
            <Link href="/datos/carreras/regiones">Ver por región</Link>
            <Link href="/datos/carreras/instituciones">Ver por institución</Link>
            <Link href="/datos/carreras/tecnologia-y-datos">Carreras de tecnología y datos en Chile</Link>
          </div>
        </div>

        {regionesDestacadas.length > 0 ? (
          <div className={enlaces.regiones}>
            <span>Regiones principales:</span>
            {regionesDestacadas.map((reg) => (
              <Link key={reg.slug} href={`/datos/carreras/regiones/${reg.slug}`}>
                {reg.nombre}
              </Link>
            ))}
          </div>
        ) : null}

        <RankingCarrerasProgresivo
          initialRows={initialTop25U}
          areas={areas}
          regiones={regiones}
          arancelP95={arancelP95}
          pesosDe={meta.pesos_de}
          ultimoMesIpc={meta.ipc.ultimo_mes}
          ipcSeries={ipcSeries}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-wash px-4 py-1.5 text-sm text-muted-foreground">
              <span>
                Universidades · Mejor sueldo (4.º año) · Pesos de {mesCorto(meta.pesos_de)}
              </span>
              <div className="flex gap-3">
                <Link
                  className="inline-flex min-h-11 items-center font-semibold text-blue-700 hover:underline"
                  href="/datos/carreras/mejor-pagadas"
                >
                  Mejor pagadas
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center font-semibold text-blue-700 hover:underline"
                  href="/datos/carreras/mas-empleabilidad"
                >
                  Más empleabilidad
                </Link>
              </div>
            </div>
            <TablaRankingCarreras rows={initialTop25U} />
          </div>
          <section aria-labelledby="heading-scatter-inicial" className={`${vivo.seccion} space-y-3`}>
            <div>
              <TitularDoble id="heading-scatter-inicial" gris="vs. empleabilidad">
                Mapa sueldo
              </TitularDoble>
              <p className="mt-1 text-sm text-muted-foreground">
                Cada punto es una carrera en universidades según los filtros activos.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="h-[380px] w-full rounded-xl border border-border bg-muted/40"
            />
          </section>
        </RankingCarrerasProgresivo>
      </section>

      {/* Instituciones destacadas U / IP / CFT */}
      <section aria-labelledby="instituciones-destacadas-titulo" className={vivo.seccion}>
        <InstitucionesDestacadas instituciones={tarjetasInstituciones} />
      </section>

      {/* Carreras destacadas con alta afinidad a datos, Power BI y SQL */}
      <CarrerasAltaAfinidad />

      {/* Rankings rápidos consolidados con Tabs (SSR keepMounted) */}
      <section aria-label="Rankings rápidos destacados" className={vivo.seccion}>
        <HubRankingsRapidos grupos={gruposMiniRanking} />
      </section>

      {/* Búsquedas curadas (Presets SEO) */}
      <section aria-labelledby="vistas-curadas-titulo" className={vivo.seccion}>
        <CarrerasListas />
      </section>

      {/* Directorio completo visible en SSR por área del conocimiento */}
      <section aria-label="Directorio completo de carreras" className={vivo.seccion}>
        <HubDirectorioAreas
          grupos={gruposDirectorio}
          totalCarreras={meta.conteos.genericas_unicas}
          edicion={meta.edicion}
        />
      </section>

      {/* Bloque de conocimiento agrupado */}
      <section aria-label="Información y metodología" className={vivo.seccion}>
        <Tabs defaultValue="resumen" className="flex flex-col gap-4">
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <TabsList className={bloques.pestanas}>
              <TabsTrigger value="resumen" className={bloques.pestana}>
                Resumen ejecutivo
              </TabsTrigger>
              <TabsTrigger value="metodologia" className={bloques.pestana}>
                Metodología y cita
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="resumen" keepMounted className="mt-0 data-[hidden]:hidden">
            <EnResumen
              frases={resumen}
              fuente={`Fuente: www.mifuturo.cl (SIES, Mineduc), edición ${meta.edicion}.`}
            />
          </TabsContent>

          <TabsContent value="metodologia" keepMounted className="mt-0 space-y-4 data-[hidden]:hidden">
            <div className={`${bloques.panel} ${bloques.descarga}`}>
              <div>
                <h2 className={bloques.tituloBloque}>Descarga los datos abiertos (CSV)</h2>
                <p>Bases limpias listas para analizar en Excel, Power BI, SQL o Python.</p>
              </div>
              <CsvDownloadButtons />
            </div>

            <ComoCitarBox cita={cita} />

            <section aria-labelledby="metodologia-breve-titulo" className={`${bloques.panel} ${bloques.resumen}`}>
                <h2 id="metodologia-breve-titulo" className={bloques.tituloBloque}>
                  Nota metodológica
                </h2>
                <div className={bloques.lectura}>
                <p>
                  Los ingresos y tasas de empleabilidad provienen de{" "}
                  <strong className="font-medium text-foreground">Estadísticas por Carrera</strong>{" "}
                  del Servicio de Información de Educación Superior (SIES, www.mifuturo.cl), edición{" "}
                  {meta.edicion}, elaborados mediante cruces con el Servicio de Impuestos Internos
                  (SII) en pesos constantes de septiembre de 2026.
                </p>
                <p>
                  La oferta académica, aranceles, vacantes, acreditación y puntajes PAES
                  promedio de matriculados corresponden al{" "}
                  <strong className="font-medium text-foreground">Buscador de Carreras</strong> del
                  SIES (edición {meta.aranceles_edicion}). Los datos oficiales no desagregan sueldos por región ni por jornada debido al
                  secreto tributario del SII.
                </p>
                </div>
            </section>
          </TabsContent>
        </Tabs>
      </section>

      <details className={enlaces.plegable}>
        <summary>Por qué cambian los rankings y cómo se calculan</summary>
        <div>
          <PorQueCambianRankings comparativa={comparativaEdicionCarreras()} />
          <MetodologiaRanking meta={meta} />
        </div>
      </details>

      <RecursoCitableRanking
        rankingSlug="mejor-pagadas"
        titulo="Ranking de carreras en Chile: sueldos, empleabilidad y aranceles"
        urlPath="/datos/carreras"
        csvPath="/datos/carreras/csv/ranking-carreras.csv"
        edicion={meta.edicion}
      />

      <FaqDatos faqs={faqs} />

      <ComparadorCarrerasLeadBox
        pais="cl"
        pageKey="/datos/carreras"
        pagina="/datos/carreras"
      />

      <CtaDatos pagina="/datos/carreras" />

      <FuenteLinea edicion={meta.edicion} conAviso />
    </ConTema>
  );
}
