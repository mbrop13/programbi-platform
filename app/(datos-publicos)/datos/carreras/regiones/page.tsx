import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { getMetaCarreras } from "@/lib/datos/carreras";
import { entero, pesos } from "@/lib/datos/formato";
import { getRegionesCarreras } from "@/lib/datos/regiones-paginas";
import { breadcrumbsSchema, metadataSimpleDatos, MIGAS_BASE } from "@/lib/datos/seo-carreras";
import { jsonLdString, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = false;

const PATH = "/datos/carreras/regiones";

export function generateMetadata(): Metadata {
  return metadataSimpleDatos({
    path: PATH,
    title: "Carreras por región en Chile 2026: oferta y sueldos",
    description:
      "Oferta vigente de carreras en cada región de Chile (aranceles y sedes regionales) junto con promedios nacionales de sueldo y empleabilidad SIES 2026-2027.",
    ogImage: `${SITE_URL}/opengraph-image`,
  });
}

export default function RegionesCarrerasPage() {
  const meta = getMetaCarreras();
  const regiones = getRegionesCarreras();
  const migas = [...MIGAS_BASE, { label: "Regiones", path: PATH }];

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-6 sm:px-6 lg:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString({ "@context": "https://schema.org", ...breadcrumbsSchema(migas) }),
        }}
      />
      <MigasDatos migas={migas} />

      <header className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Edición {meta.edicion} · pesos de septiembre de 2026 · fuente mifuturo.cl (SIES, Mineduc)
        </p>
        <h1 className="h1-datos mt-2 text-foreground">
          Carreras en Chile <span className="marcador">por región</span>
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Revisa qué carreras tienen oferta vigente en tu región. La oferta de programas y
          aranceles corresponden a la región; los sueldos y empleabilidad son promedios nacionales
          del SIES (el SII no desagrega ingresos por región).
        </p>
      </header>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {regiones.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/datos/carreras/regiones/${r.slug}`}
              className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-colors hover:border-blue-600"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  {entero(r.carrerasUnicas)} carreras disponibles
                </span>
                <h2 className="mt-1 text-lg font-bold text-foreground">{r.nombreOficial}</h2>
                {r.topCarrera ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Mayor sueldo nacional disponible:{" "}
                    <strong className="text-foreground">{r.topCarrera.nombre}</strong> (
                    {pesos(r.topCarrera.ing4)}).
                  </p>
                ) : null}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted-foreground">
                <span>Mediana sueldo nac.: {pesos(r.medianaIng4)}</span>
                <span>Arancel med.: {pesos(r.medianaArancel)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <CtaDatos pagina={PATH} />
      <FuenteLinea edicion={meta.edicion} conAviso />
    </div>
  );
}
