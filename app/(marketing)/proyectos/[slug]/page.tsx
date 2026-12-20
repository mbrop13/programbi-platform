import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  ProyectoCtaCurso,
  ProyectoEnlacesExternos,
} from "@/components/proyectos/ProyectoDetalleCtas";
import { Badge } from "@/components/ui/badge";
import {
  proyectoPorSlug,
  proyectosPublicados,
} from "@/lib/proyectos/egresados";
import {
  ORG_ID,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
} from "@/lib/seo";

export const revalidate = 86400;
export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return proyectosPublicados().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = proyectoPorSlug(slug);
  if (!proyecto) return {};
  const canonical = absoluteUrl(`/proyectos/${proyecto.slug}`);
  const ogImg = absoluteUrl(proyecto.imagenPreview);

  return {
    title: { absolute: `${proyecto.titulo} | ProgramBI` },
    description: proyecto.resumen,
    alternates: { canonical },
    openGraph: {
      title: proyecto.titulo,
      description: proyecto.resumen,
      url: canonical,
      type: "article",
      images: [
        {
          url: ogImg,
          width: 1600,
          height: 900,
          alt: proyecto.imagenAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: proyecto.titulo,
      description: proyecto.resumen,
      images: [ogImg],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ProyectoDetallePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const proyecto = proyectoPorSlug(slug);
  if (!proyecto) notFound();

  const otros = proyectosPublicados().filter((p) => p.slug !== proyecto.slug);
  const canonical = absoluteUrl(`/proyectos/${proyecto.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${canonical}#project`,
        name: proyecto.titulo,
        description: proyecto.resumen,
        url: canonical,
        datePublished: proyecto.fecha,
        image: absoluteUrl(proyecto.imagenPreview),
        keywords: proyecto.herramientas.join(", "),
        author:
          proyecto.tipoAutor === "egresado"
            ? {
                "@type": "Person",
                name: proyecto.autorNombre,
                ...(proyecto.autorLinkedin ? { sameAs: [proyecto.autorLinkedin] } : {}),
              }
            : {
                "@type": "Organization",
                "@id": ORG_ID,
                name: "ProgramBI",
                url: SITE_URL,
              },
        publisher: { "@id": ORG_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Proyectos", path: "/proyectos" },
        { name: proyecto.titulo, path: `/proyectos/${proyecto.slug}` },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <div className="bg-canvas text-ink">
        <article className="mx-auto max-w-[1100px] px-4 pb-20 pt-8 sm:px-6 lg:px-8">
          <nav aria-label="Ruta de navegación" className="text-[13px] text-mute">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="no-underline hover:text-ink">
                  Inicio
                </Link>
              </li>
              <li aria-hidden className="text-faint">
                ›
              </li>
              <li>
                <Link href="/proyectos" className="no-underline hover:text-ink">
                  Proyectos
                </Link>
              </li>
              <li aria-hidden className="text-faint">
                ›
              </li>
              <li aria-current="page" className="font-medium text-ink">
                {proyecto.titulo}
              </li>
            </ol>
          </nav>

          <header className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{proyecto.etiquetaAutor}</Badge>
              <span className="font-mono text-xs text-faint tabular-nums">
                {proyecto.fecha}
              </span>
            </div>

            <h1 className="max-w-[30ch] text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
              {proyecto.titulo}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-mute">
              {proyecto.resumen}
            </p>

            <ProyectoEnlacesExternos proyecto={proyecto} />
          </header>

          {/* Preview grande optimizado */}
          <figure className="mt-8 overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="relative aspect-[16/9] w-full">
              <Image
                src={proyecto.imagenPreview}
                alt={proyecto.imagenAlt}
                fill
                sizes="(max-width: 1100px) 100vw, 1100px"
                priority
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-line px-4 py-2.5 text-xs text-mute">
              {proyecto.atribucionImagen}
            </figcaption>
          </figure>

          {/* Resultados verificados */}
          {proyecto.resultados.length > 0 ? (
            <section
              aria-label="Resultados reales del proyecto"
              className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              {proyecto.resultados.map((res) => (
                <div
                  key={res.etiqueta}
                  className="rounded-xl border border-line bg-paper p-5"
                >
                  <p className="text-xs font-medium text-mute">{res.etiqueta}</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-ink tabular-nums">
                    {res.valor}
                  </p>
                  {res.detalle ? (
                    <p className="mt-1 text-xs text-faint">{res.detalle}</p>
                  ) : null}
                </div>
              ))}
            </section>
          ) : null}

          {/* Cuerpo del caso */}
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              <section>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  Problema de negocio
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-mute sm:text-[15px]">
                  {proyecto.problema}
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  Proceso y metodología
                </h2>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-mute sm:text-[15px]">
                  {proyecto.proceso.map((paso, idx) => (
                    <li key={paso} className="flex gap-3">
                      <span className="font-mono text-xs font-semibold text-ink tabular-nums mt-0.5">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{paso}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-sm font-semibold text-ink">Datos y fuente</h2>
                <p className="mt-2 text-xs leading-relaxed text-mute">
                  {proyecto.fuenteDatos.nombre} ({proyecto.fuenteDatos.licencia}).
                </p>
                {proyecto.fuenteDatos.url ? (
                  <a
                    href={proyecto.fuenteDatos.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs font-medium text-ink underline underline-offset-4 hover:opacity-75"
                  >
                    Ir a la fuente oficial
                  </a>
                ) : null}
              </div>

              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-sm font-semibold text-ink">Stack técnico</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proyecto.stack.map((tech) => (
                    <Badge key={tech} variant="secondary" className="font-mono text-[11px]">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-sm font-semibold text-ink">Autor</h2>
                <p className="mt-1.5 text-sm font-medium text-ink">
                  {proyecto.autorNombre}
                </p>
                <p className="mt-0.5 text-xs text-mute">{proyecto.etiquetaAutor}</p>
              </div>
            </aside>
          </div>

          <div className="mt-12">
            <ProyectoCtaCurso proyecto={proyecto} />
          </div>

          {otros.length > 0 ? (
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="text-lg font-semibold text-ink">Otros proyectos</h2>
              <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {otros.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/proyectos/${o.slug}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-line bg-paper p-4 no-underline hover:border-ink/40"
                    >
                      <span className="text-sm font-semibold text-ink">{o.titulo}</span>
                      <ArrowRight className="size-4 shrink-0 text-mute" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="mt-10 border-t border-line pt-6">
            <Link
              href="/proyectos"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-mute no-underline hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Volver a todos los proyectos
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
