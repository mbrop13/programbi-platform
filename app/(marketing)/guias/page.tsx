import type { Metadata } from "next";
import Link from "next/link";
import s from "@/components/guias/GuiasHub.module.css";
import { GuiaScope } from "@/components/guias/GuiaEditorialPrimitives";
import GuiasHub from "@/components/guias/GuiasHub";
import { GUIAS_PASO_A_PASO } from "@/content/guias/paso-a-paso";
import { TARJETAS_GUIAS_COMPARATIVAS } from "@/lib/guias/comparativas-decision";
import { GUIAS } from "@/lib/guias/generado";
import { indiceGuias } from "@/lib/guias";
import { nombreCurso, opcionesCurso, opcionesPais, paisesConConteo } from "@/lib/guias/opciones";
import { esGuiaPublicada } from "@/lib/guias/relacionadas";
import { tarjetasDeGuias, tarjetasDePasoAPaso } from "@/lib/guias/tarjetas";
import { hreflangDe } from "@/lib/paises/rutas";
import { absoluteUrl, jsonLdString, pageOg } from "@/lib/seo";

const title = "Guías prácticas de datos, IA, Claude y Power BI | ProgramBI";
const description =
  "Guías prácticas de Claude para datos, Power BI, SQL Server, Python y Excel en vivo. Prompts listos, rutas de estudio y precios locales.";

const share = pageOg({
  title: "Guías prácticas de datos e IA aplicada",
  description,
  path: "/guias",
  kicker: "Biblioteca ProgramBI · Latinoamérica",
  tags: ["Claude AI", "Power BI", "SQL y Python", "Excel"],
  alt: title,
});

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: absoluteUrl("/guias"),
    languages: hreflangDe("/guias"),
  },
  openGraph: {
    title,
    description,
    url: absoluteUrl("/guias"),
    type: "website",
    locale: "es_CL",
    siteName: "ProgramBI",
    images: share.images,
  },
  twitter: share.twitter,
};

export const revalidate = false;

export default function GuiasIndexPage() {
  // El hub general lista solo las guías de mercados indexables; los filtros separan país y curso.
  const guias = GUIAS.filter(esGuiaPublicada);
  const paises = opcionesPais(guias);
  const cursosBase = opcionesCurso(guias);
  const paisesConCarpeta = paisesConConteo(guias).filter((pais) => pais.iso !== "cl");
  const pasoAPasoTarjetas = tarjetasDePasoAPaso(GUIAS_PASO_A_PASO);
  const pathsDestacados = new Set([
    ...TARJETAS_GUIAS_COMPARATIVAS.map((t) => t.path),
    ...pasoAPasoTarjetas.map((t) => t.path),
  ]);
  const tarjetas = [
    ...TARJETAS_GUIAS_COMPARATIVAS,
    ...pasoAPasoTarjetas,
    ...tarjetasDeGuias(guias).filter((t) => !pathsDestacados.has(t.path)),
  ];

  // Asegura que los cursos de guías paso a paso también aparezcan en el filtro de curso.
  const cursosVistos = new Set(cursosBase.map((c) => c.valor));
  const cursos = [...cursosBase];
  for (const t of pasoAPasoTarjetas) {
    if (!cursosVistos.has(t.course)) {
      cursosVistos.add(t.course);
      cursos.push({ valor: t.course, etiqueta: nombreCurso(t.course) });
    }
  }

  const canonical = absoluteUrl("/guias");

  const bloqueIaDatos = [
    {
      href: "/guias/como-usar-claude-para-analisis-de-datos",
      tituloFallback: "Claude para análisis de datos",
      descripcionFallback: "Análisis de archivos, limpieza, fórmulas y validación paso a paso.",
    },
    {
      href: "/guias/chatgpt-para-analisis-de-datos",
      tituloFallback: "ChatGPT para análisis de datos",
      descripcionFallback: "Sube planillas, genera gráficos y revisa cálculos con prompts.",
    },
    {
      href: "/guias/gemini-para-analisis-de-datos",
      tituloFallback: "Gemini para análisis de datos",
      descripcionFallback: "Trabajo con Google Sheets, Excel y análisis asistido.",
    },
    {
      href: "/guias/claude-vs-chatgpt-analisis-de-datos",
      tituloFallback: "Claude vs ChatGPT para datos",
      descripcionFallback: "Comparativa práctica para elegir herramienta según tu flujo.",
    },
  ].map((item) => {
    const tarjeta = tarjetas.find((t) => t.path === item.href);
    return {
      href: item.href,
      titulo: tarjeta?.h1 ?? item.tituloFallback,
      descripcion: tarjeta?.description ?? item.descripcionFallback,
    };
  });

  // CollectionPage + ItemList: el hub es un índice, no un artículo. Ayuda a
  // que buscadores y asistentes entiendan que estas son las guías publicadas.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#collection`,
        name: title,
        description,
        inLanguage: "es-CL",
        url: canonical,
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#list`,
        numberOfItems: tarjetas.length,
        itemListElement: tarjetas.map((guia, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: guia.h1,
          url: absoluteUrl(guia.path),
        })),
      },
    ],
  };

  return (
    <GuiaScope className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <div className={s.wrap}>
        <GuiasHub
          guias={tarjetas}
          paises={paises}
          cursos={cursos}
          titulo="Guías de datos e IA"
          subtitulo={`Explora ${tarjetas.length} guías prácticas de Excel, Power BI, Claude y más.`}
        />

        <section className={s.related} aria-labelledby="ia-analisis-datos">
          <h2 id="ia-analisis-datos">IA para análisis de datos</h2>
          <ul>
            {bloqueIaDatos.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <h3>{item.titulo}</h3>
                  <p>{item.descripcion}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="guia-destacada" className={s.compare}>
          <h2 id="guia-destacada">Mejores cursos de Power BI en Chile (2026)</h2>
          <Link href="/guias/mejores-cursos-power-bi-chile-2026">Abrir comparativa</Link>
        </section>
        <section className={s.countries} aria-labelledby="guias-por-pais">
          <h2 id="guias-por-pais">Guías por país</h2>
          <ul>
            {paisesConCarpeta.map((pais) => (
              <li key={pais.iso}>
                <Link href={indiceGuias(pais.iso)}>
                  {pais.nombre}
                  <small>{pais.cantidad}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <nav className={s.links} aria-label="Atajos del sitio" id="atajos-guias">
          <Link href="/cursos">Catálogo de cursos</Link>
          <Link href="/precios">Precios por país</Link>
          <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
          <Link href="/calculadoras">Calculadoras laborales y tributarias</Link>
          <Link href="/versus">Comparativas</Link>
        </nav>
      </div>
    </GuiaScope>
  );
}
