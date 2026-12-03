import type { Metadata } from "next";
import { esIndexable, esIsoPais, ISO_CHILE } from "@/config/paises";
import { getSeoBloque } from "@/lib/data/contenido-paises";
import { metadataLocal } from "@/lib/paises/metadata";
import { aplicarSeoLocal, getSeoLocal } from "@/lib/paises/contenido-local/seo";
import { ROBOTS_INDEX_FOLLOW } from "@/lib/seo/metadata-base";
import { PAGE_SEO } from "@/lib/seo/money";

export { default } from "../../../(marketing)/empresas/page";

// ISR también para la versión por país (el layout de [pais] ya fija
// generateStaticParams y revalidate; esto fija el intervalo de la página).
export const revalidate = 86400;
export const dynamicParams = false;

const PAISES_EMPRESAS = ["ar", "co", "es", "mx", "pe", "us"] as const;

export function generateStaticParams(): { pais: string }[] {
  return PAISES_EMPRESAS.map((pais) => ({ pais }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pais: string }>;
}): Promise<Metadata> {
  const { pais } = await params;
  if (!esIsoPais(pais) || pais === ISO_CHILE) return {};
  if (!PAISES_EMPRESAS.includes(pais as (typeof PAISES_EMPRESAS)[number])) return {};
  const seo = getSeoBloque(pais, "empresas") ?? getSeoLocal(pais, "empresas");
  const base = aplicarSeoLocal(
    metadataLocal({
      pais,
      path: "/empresas",
      title: seo?.title ?? PAGE_SEO.empresas.title,
      description: seo?.description ?? PAGE_SEO.empresas.description,
      sinHreflang: true,
    }),
    pais,
    "empresas"
  );
  const rest = { ...base };
  delete rest.robots;
  return {
    ...rest,
    alternates: { canonical: "https://www.programbi.com/empresas" },
    ...(esIndexable(pais) ? {} : { robots: ROBOTS_INDEX_FOLLOW }),
  };
}
