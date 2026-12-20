import type { Metadata } from "next";
import { ArrowRight, GraduationCap } from "lucide-react";
import { CatalogoCodigoAbierto } from "@/components/datos/CatalogoCodigoAbierto";
import { DatosEstructurados } from "@/components/datos/ElementosDatos";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { MigasDatos } from "@/components/datos/MigasDatos";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import {
  REPOSITORIOS_GITHUB,
  esRepositorioPublicado,
  esRepositorioVisible,
  hayRepositoriosPublicados,
} from "@/lib/datos/repositorios-github";
import { MIGAS_DATOS, breadcrumbs } from "@/lib/datos/seo";
import { ORG_ID, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-static";

const CANONICAL = `${SITE_URL}/datos/codigo`;
const TITLE = "Código abierto: datos de Chile en Python y SQL | ProgramBI";
const DESCRIPTION =
  "Notebooks y scripts abiertos de ProgramBI para replicar datos oficiales de Chile con Python, SQL y Power BI, como el Índice de Remuneraciones del INE.";
const PUBLICADOS = hayRepositoriosPublicados();
const OG_IMAGE = `${SITE_URL}/datos/opengraph-image`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  robots: PUBLICADOS
    ? { index: true, follow: true }
    : { index: false, follow: true },
  openGraph: {
    type: "website",
    siteName: "ProgramBI",
    locale: "es_CL",
    url: CANONICAL,
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Código abierto de ProgramBI: datos públicos de Chile en Python, SQL y Power BI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const MIGAS_CODIGO = [
  ...MIGAS_DATOS,
  { label: "Código abierto", path: "/datos/codigo" },
];

export default function DatosCodigoPage() {
  const reposVisibles = REPOSITORIOS_GITHUB.filter(esRepositorioVisible);
  const reposPublicados = reposVisibles.filter(esRepositorioPublicado);

  const nodosJsonLd: Record<string, unknown>[] = [
    breadcrumbs(MIGAS_CODIGO),
    {
      "@type": "CollectionPage",
      "@id": `${CANONICAL}#webpage`,
      url: CANONICAL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "es-CL",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: reposPublicados.map((repo, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: repo.titulo,
          url: repo.repoUrl ?? CANONICAL,
        })),
      },
    },
    ...reposPublicados.map((repo) => ({
      "@type": "SoftwareSourceCode",
      name: repo.titulo,
      description: repo.descripcion,
      programmingLanguage: [...repo.herramientas],
      ...(repo.repoUrl ? { codeRepository: repo.repoUrl } : {}),
      ...(repo.licenciaCodigo ? { license: repo.licenciaCodigo } : {}),
      creator: { "@type": "Organization", name: "ProgramBI", url: SITE_URL },
      author: { "@type": "Organization", name: "ProgramBI", url: SITE_URL },
      ...(repo.basadoEn ? { isBasedOn: repo.basadoEn.url } : {}),
    })),
  ];

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-6 pb-4 sm:px-6 lg:pt-8">
      <DatosEstructurados nodos={nodosJsonLd} />

      <MigasDatos migas={MIGAS_CODIGO} />

      <header className="mt-6 max-w-4xl sm:mt-10">
        <h1 className="h1-datos text-foreground">
          Código abierto de ProgramBI:{" "}
          <span className="marcador">datos públicos de Chile</span> en Python, SQL y Power BI
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Notebooks y scripts reproducibles basados en cifras oficiales de Chile. Todo es gratis y
          cada repositorio enlaza al curso o guía donde puedes aprender a usarlo paso a paso.
        </p>
      </header>

      <CatalogoCodigoAbierto repositorios={reposVisibles} />

      <section
        aria-labelledby="titulo-licencias-codigo"
        className="mt-14 rounded-[1.75rem] border border-line bg-white p-6 sm:p-10 lg:mt-18"
      >
        <div className="grid gap-6 lg:grid-cols-[0.8fr_2fr] lg:gap-12">
          <h2 id="titulo-licencias-codigo" className="h2-datos text-foreground">
            Licencias, atribución y alcance
          </h2>
          <div className="prose-datos space-y-3 text-[15px] leading-relaxed text-slate-700 sm:text-[16px]">
            <p>
              <strong>Fuente oficial de los datos:</strong> Instituto Nacional de Estadísticas
              (INE) de Chile, Índices de Remuneraciones (IR) y Costos Laborales (ICL), base
              promedio anual 2023 = 100. Los datos se reutilizan bajo los Términos de Uso y
              Licencia de Datos Abiertos del INE (
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/deed.es"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
              >
                CC BY-SA 4.0
              </a>
              ), indicando las transformaciones realizadas.
            </p>
            <p>
              <strong>Carácter no oficial:</strong> las réplicas y herramientas publicadas por
              ProgramBI son desarrollos independientes con fines educativos y de análisis. No
              representan ni cuentan con respaldo oficial del INE. El código traducido conserva la
              licencia MIT y el aviso de copyright original.
            </p>
          </div>
        </div>
      </section>

      <Card
        aria-labelledby="cta-datos-codigo-titulo"
        className="mt-10 gap-0 rounded-[1.75rem] border border-line bg-white py-0 shadow-xs ring-0 lg:mt-14"
      >
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <GraduationCap className="size-4 text-carreras" aria-hidden="true" />
                <span>Formación aplicada · ProgramBI</span>
              </div>
              <h2
                id="cta-datos-codigo-titulo"
                className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl"
              >
                ¿Quieres aprender a construir estos análisis tú mismo?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Aprende Python, SQL y Power BI con clases en vivo y proyectos prácticos sobre datos
                reales de Chile.
              </p>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/cursos/python"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-11 w-full justify-center gap-2 rounded-xl px-4 text-sm font-semibold sm:w-auto"
                )}
              >
                Ver curso de Python
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/cursos/analisis-de-datos"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 w-full justify-center gap-2 rounded-xl border-line-strong px-4 text-sm font-semibold sm:w-auto"
                )}
              >
                Ver Análisis de Datos
              </Link>
              <Link
                href="/proyectos"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 w-full justify-center gap-2 rounded-xl border-line-strong px-4 text-sm font-semibold sm:w-auto"
                )}
              >
                Ver proyectos
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
