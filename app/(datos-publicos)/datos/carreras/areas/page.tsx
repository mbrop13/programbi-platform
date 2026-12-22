import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { getAreasCarreras } from "@/lib/datos/areas-paginas";
import { getMetaCarreras, TIPO_ETIQUETAS } from "@/lib/datos/carreras";
import { entero, pesos, porcentaje } from "@/lib/datos/formato";
import { breadcrumbsSchema, metadataSimpleDatos, MIGAS_BASE } from "@/lib/datos/seo-carreras";
import { jsonLdString, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = false;

const PATH = "/datos/carreras/areas";

export function generateMetadata(): Metadata {
  return metadataSimpleDatos({
    path: PATH,
    title: "Carreras en Chile por área 2026: sueldos y empleo",
    description:
      "Compara carreras en Chile por área de conocimiento (Salud, Tecnología, Administración, Educación y más) con datos SIES 2026-2027.",
    ogImage: `${SITE_URL}/opengraph-image`,
  });
}

export default function AreasCarrerasPage() {
  const meta = getMetaCarreras();
  const areas = getAreasCarreras();
  const migas = [...MIGAS_BASE, { label: "Áreas", path: PATH }];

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
          Carreras en Chile <span className="marcador">por área</span> de estudio
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Explora los rankings oficiales SIES {meta.edicion} agrupados por área del conocimiento
          (solo áreas con al menos 5 carreras evaluadas).
        </p>
      </header>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/datos/carreras/areas/${a.slug}`}
              className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-colors hover:border-blue-600"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  {entero(a.carrerasUnicas)} carreras
                </span>
                <h2 className="mt-1 text-lg font-bold text-foreground">{a.nombre}</h2>
                {a.topCarrera ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Lidera <strong className="text-foreground">{a.topCarrera.nombre}</strong> (
                    {TIPO_ETIQUETAS[a.topCarrera.tipo].corto}): {pesos(a.topCarrera.ing4)} al 4.º año.
                  </p>
                ) : null}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted-foreground">
                <span>Mediana 4.º año: {pesos(a.medianaIng4)}</span>
                <span>Emp. med.: {porcentaje(a.medianaEmp1)}</span>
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
