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
import {
  faqsAreaCarrera,
  getAreaCarreraPorSlug,
  getAreasCarreras,
  metadataAreaCarrera,
} from "@/lib/datos/areas-paginas";
import { getMetaCarreras, TIPO_ETIQUETAS } from "@/lib/datos/carreras";
import { entero, pesos, porcentaje } from "@/lib/datos/formato";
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
  return getAreasCarreras().map((a) => ({ area: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string }>;
}): Promise<Metadata> {
  const { area: slug } = await params;
  const area = getAreaCarreraPorSlug(slug);
  if (!area) notFound();
  return metadataAreaCarrera(area);
}

export default async function AreaDetallePage({
  params,
}: {
  params: Promise<{ area: string }>;
}) {
  const { area: slug } = await params;
  const area = getAreaCarreraPorSlug(slug);
  if (!area) notFound();

  const meta = getMetaCarreras();
  const path = `/datos/carreras/areas/${area.slug}`;
  const migas = [
    ...MIGAS_BASE,
    { label: "Áreas", path: "/datos/carreras/areas" },
    { label: area.nombre, path },
  ];
  const faqs = faqsAreaCarrera(area);
  const top10 = area.filas.slice(0, 10);
  const fechaRev = new Date(meta.fetched_at).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fraseRespuesta = area.topCarrera?.ing4
    ? `En el área de ${area.nombre} (SIES ${meta.edicion}, pesos de septiembre de 2026), lidera ${area.topCarrera.nombre} (${TIPO_ETIQUETAS[area.topCarrera.tipo].corto}) con ${pesos(area.topCarrera.ing4)} brutos al 4.º año; la mediana del área es ${pesos(area.medianaIng4)}.`
    : `Listado oficial de ${entero(area.carrerasUnicas)} carreras del área de ${area.nombre} según SIES ${meta.edicion}.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbsSchema(migas),
      datasetCarrerasSchema({
        path,
        name: `Carreras de ${area.nombre} en Chile (${meta.edicion})`,
        description: fraseRespuesta,
      }),
      itemListSchema(`Carreras de ${area.nombre} mejor pagadas en Chile`, area.filas),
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
          Carreras de <span className="marcador">{area.nombre}</span> en Chile
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {entero(area.carrerasUnicas)} carreras genéricas evaluadas ({area.filas.length} segmentos U, IP y CFT) ·
          Mediana salarial al 4.º año: <strong className="text-foreground">{pesos(area.medianaIng4)}</strong> ·
          Mediana empleabilidad 1.er año: <strong className="text-foreground">{porcentaje(area.medianaEmp1)}</strong>.
        </p>
      </header>

      <Top10Directo
        filas={top10}
        fraseRespuesta={fraseRespuesta}
        tipoColumna="ing4"
        rankingSlug={`area-${area.slug}`}
      />

      <CtaContextualRanking areaContexto={area.areaContexto} rankingSlug={`area-${area.slug}`} />

      <section aria-labelledby="tabla-area-completa" className="mt-10">
        <h2 id="tabla-area-completa" className="h2-datos text-foreground">
          Todas las carreras de {area.nombre} ({area.filas.length} segmentos)
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-wash text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Carrera</th>
                <th className="px-4 py-3 font-semibold">Tipo</th>
                <th className="px-4 py-3 text-right font-semibold">Sueldo 4.º año</th>
                <th className="px-4 py-3 text-right font-semibold">Emp. 1.er año</th>
                <th className="px-4 py-3 text-right font-semibold">Arancel med.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {area.filas.map((r, idx) => (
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

      <MetodologiaRanking meta={meta} />
      <FaqDatos faqs={faqs} titulo={`Preguntas frecuentes sobre ${area.nombre}`} />
      <CtaDatos pagina={path} />
      <FuenteLinea edicion={meta.edicion} conAviso />
    </div>
  );
}
