import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { CtaContextualRanking } from "@/components/datos/CtaContextualRanking";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { FaqDatos } from "@/components/datos/FaqDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { MetodologiaRanking } from "@/components/datos/MetodologiaRanking";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { Top10Directo } from "@/components/datos/Top10Directo";
import { getMetaCarreras, TIPO_ETIQUETAS } from "@/lib/datos/carreras";
import { entero, pesos, porcentaje } from "@/lib/datos/formato";
import {
  faqsRegionCarrera,
  getRegionCarreraPorSlug,
  getRegionesCarreras,
  metadataRegionCarrera,
} from "@/lib/datos/regiones-paginas";
import {
  breadcrumbsSchema,
  datasetCarrerasSchema,
  faqPageSchema,
  itemListSchema,
  MIGAS_BASE,
} from "@/lib/datos/seo-carreras";
import { jsonLdString } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return getRegionesCarreras().map((r) => ({ region: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const { region: slug } = await params;
  const region = getRegionCarreraPorSlug(slug);
  if (!region) notFound();
  return metadataRegionCarrera(region);
}

export default async function RegionDetallePage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region: slug } = await params;
  const region = getRegionCarreraPorSlug(slug);
  if (!region) notFound();

  const meta = getMetaCarreras();
  const path = `/datos/carreras/regiones/${region.slug}`;
  const migas = [
    ...MIGAS_BASE,
    { label: "Regiones", path: "/datos/carreras/regiones" },
    { label: region.nombre, path },
  ];
  const faqs = faqsRegionCarrera(region);
  const top10 = region.filas.slice(0, 10);
  const fechaRev = new Date(meta.fetched_at).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fraseRespuesta = region.topCarrera?.ing4
    ? `En ${region.nombreOficial} se imparten ${entero(region.carrerasUnicas)} carreras evaluadas; entre ellas, el mayor ingreso nacional al 4.º año (pesos sep 2026) corresponde a ${region.topCarrera.nombre} (${TIPO_ETIQUETAS[region.topCarrera.tipo].corto}) con ${pesos(region.topCarrera.ing4)}.`
    : `Oferta vigente de ${entero(region.carrerasUnicas)} carreras en ${region.nombreOficial}.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbsSchema(migas),
      datasetCarrerasSchema({
        path,
        name: `Carreras en ${region.nombreOficial} (${meta.edicion})`,
        description: fraseRespuesta,
      }),
      itemListSchema(`Carreras impartidas en ${region.nombreOficial}`, region.filas.slice(0, 50)),
      faqPageSchema(faqs),
    ],
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-6 sm:px-6 lg:pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <MigasDatos migas={migas} />

      <header className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Edición {meta.edicion} · pesos de septiembre de 2026 · fuente mifuturo.cl (SIES, Mineduc) ·
          revisado el {fechaRev}
        </p>
        <h1 className="h1-datos mt-2 text-foreground">
          Carreras en <span className="marcador">{region.nombre}</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {entero(region.carrerasUnicas)} carreras genéricas con oferta en {region.nombreOficial}.{" "}
          <strong className="text-foreground">Nota metodológica:</strong> la oferta de carreras y
          aranceles corresponden a la región, mientras que los sueldos y empleabilidad son promedios
          nacionales del SIES (el SII no desagrega ingresos por región).
        </p>
      </header>

      <Top10Directo
        filas={top10}
        fraseRespuesta={fraseRespuesta}
        tipoColumna="ing4"
        rankingSlug={`region-${region.slug}`}
      />

      <CtaContextualRanking areaContexto="general" rankingSlug={`region-${region.slug}`} />

      <section aria-labelledby="tabla-region-completa" className="mt-10">
        <h2 id="tabla-region-completa" className="h2-datos text-foreground">
          Carreras con oferta en {region.nombre} ({region.filas.length} segmentos)
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-wash text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Carrera</th>
                <th className="px-4 py-3 font-semibold">Tipo</th>
                <th className="px-4 py-3 text-right font-semibold">Sueldo nac. 4.º año</th>
                <th className="px-4 py-3 text-right font-semibold">Emp. nac. 1.er año</th>
                <th className="px-4 py-3 text-right font-semibold">Arancel med.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {region.filas.map((r, idx) => (
                <tr key={`${r.slug}-${r.tipo}`} className="hover:bg-wash/60">
                  <td className="px-4 py-3 text-muted-foreground">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    <Link href={`/datos/carreras/${r.slug}`} className="hover:text-blue-700 hover:underline">
                      {r.nombre}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{TIPO_ETIQUETAS[r.tipo].corto}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-foreground">
                    {pesos(r.ing4)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-foreground">
                    {porcentaje(r.emp1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {pesos(r.arancel_med)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <MetodologiaRanking
        meta={meta}
        notasExtra="La disponibilidad de programas corresponde a la oferta regional; los sueldos y empleabilidad son promedios nacionales del SIES."
      />
      <FaqDatos faqs={faqs} titulo={`Preguntas frecuentes sobre estudiar en ${region.nombre}`} />
      <CtaDatos pagina={path} />
      <FuenteLinea edicion={meta.edicion} conAviso />
    </div>
  );
}
