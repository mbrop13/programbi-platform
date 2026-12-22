import type { Metadata } from "next";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { notFound } from "next/navigation";
import { CarrerasParecidas } from "@/components/datos/CarrerasParecidas";
import { CtaCarreraSueldo } from "@/components/datos/CtaCarreraSueldo";
import { ComparadorCarrerasLeadBox } from "@/components/datos/ComparadorCarrerasLeadBox";
import { CtaDatos } from "@/components/datos/CtaDatos";
import { CARRERAS_CL_CON_LEAD } from "@/config/carreras-lead";
import { EnResumen } from "@/components/datos/EnResumen";
import { FaqDatos } from "@/components/datos/FaqDatos";
import {
  AnalisisCarreraCollapsible,
  CompartirFichaButton,
  FichaCarreraClient,
} from "@/components/datos/FichaCarreraClient";
import { FuenteLinea } from "@/components/datos/FuenteLinea";
import { FotosInstitucionesCarrera } from "@/components/datos/FotosInstitucionesCarrera";
import { BarraCarreraFicha } from "@/components/datos/BarraCarreraFicha";
import { EsParaTi, NavegacionFicha, SobreLaCarrera } from "@/components/datos/PerfilCarreraSecciones";
import { ConTema, CifraViva, TitularDoble } from "@/components/datos/vivo/Vivo";
import { FichaTira } from "@/components/datos/vivo/FichaTira";
import s from "@/components/datos/vivo/Ficha.module.css";
import { getPerfilCarrera, preguntasPerfilCarrera } from "@/lib/datos/perfiles-carreras";
import { MigasDatos } from "@/components/datos/MigasDatos";
import {
  esFichaIndexable,
  getCarrera,
  getCarreras,
  getInstitucionesCarrera,
  getMetaCarreras,
  getProgramasCarrera,
  TIPO_ETIQUETAS,
  tipoPrincipalDeCarrera,
} from "@/lib/datos/carreras";
import { partesTituloFicha } from "@/lib/datos/carreras-profesion";
import { nombreCortoCarrera } from "@/lib/datos/carreras-seo-mapa";
import { areaSlugDeNombre, getAreaCarreraPorSlug } from "@/lib/datos/areas-paginas";
import { fechaCorta, pesos, porcentaje } from "@/lib/datos/formato";
import { carrerasParecidas } from "@/lib/datos/parecidas";
import {
  breadcrumbsSchema,
  datasetCarrerasSchema,
  faqPageSchema,
  metadataFichaCarrera,
  MIGAS_BASE,
} from "@/lib/datos/seo-carreras";
import {
  contextoComparativoFicha,
  faqsFichaCarrera,
  narrativaUnicaFicha,
  resumenFichaCarrera,
} from "@/lib/datos/textos-carreras";

export const dynamic = "force-static";
export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return getCarreras().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const carrera = getCarrera(slug);
  if (!carrera) notFound();
  const indexable = esFichaIndexable(carrera);
  return metadataFichaCarrera(carrera, indexable);
}

const CARRERAS_CON_GUIA_DATOS = new Set([
  "tecnico-en-enfermeria",
  "medicina",
  "psicologia",
  "kinesiologia",
  "ingenieria-civil-en-computacion-e-informatica",
]);

export default async function FichaCarreraPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const carrera = getCarrera(slug);
  if (!carrera) notFound();

  const meta = getMetaCarreras();
  const principal = tipoPrincipalDeCarrera(carrera);
  const ctx = contextoComparativoFicha(carrera);
  if (!principal || !ctx) notFound();

  const nombreCorto = nombreCortoCarrera(carrera);
  const tituloFicha = partesTituloFicha(carrera.slug, carrera.nombre, ctx.data.ing[3]);
  const instituciones = getInstitucionesCarrera(slug);
  const programas = getProgramasCarrera(slug);
  const resumen = resumenFichaCarrera(carrera, ctx);
  const narrativa = narrativaUnicaFicha(carrera, ctx);
  const perfil = getPerfilCarrera(carrera.slug);
  // Preguntas de decisión («¿Debería estudiar…?») primero; luego las de datos.
  const faqs = [
    ...(perfil ? preguntasPerfilCarrera(carrera, ctx, perfil) : []),
    ...faqsFichaCarrera(carrera, ctx),
  ];
  const { similares, menosAnos } = carrerasParecidas(carrera, ctx.tipo);

  const migas = [
    ...MIGAS_BASE,
    { label: carrera.nombre, path: `/datos/carreras/${carrera.slug}` },
  ];
  const areaSlug = areaSlugDeNombre(carrera.area);
  const tienePaginaArea = getAreaCarreraPorSlug(areaSlug) !== null;
  const ing4 = ctx.data.ing[3];
  const emp1 = ctx.data.emp1;
  const delTipo = instituciones.filter((i) => i.tipo === ctx.tipo);
  const plural = TIPO_ETIQUETAS[ctx.tipo].plural.toLowerCase();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      datasetCarrerasSchema({
        path: `/datos/carreras/${carrera.slug}`,
        name: `${carrera.nombre} en Chile: sueldos, empleabilidad y aranceles`,
        description: `Estadísticas oficiales de ${carrera.nombre} en Chile según mifuturo.cl (Mineduc), edición ${meta.edicion}.`,
      }),
      faqPageSchema(faqs),
      breadcrumbsSchema(migas),
    ],
  };

  return (
    <ConTema tema="carreras" className={s.pagina}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <MigasDatos migas={migas} />

      <header className={s.hero}>
        <h1 className={s.h1}>
          <span>{tituloFicha.titulo}</span>
          {tituloFicha.subtitulo ? (
            <>
              {" "}
              <span>{tituloFicha.subtitulo}</span>
            </>
          ) : null}
        </h1>

        <p className={s.gigante}>{ing4 !== null ? <CifraViva texto={pesos(ing4)} /> : "Sin dato"}</p>
        <p className={s.contexto}>
          Sueldo bruto mensual promedio al 4.º año en {plural}, en pesos de septiembre de 2026.
        </p>

        <FichaTira
          slug={carrera.slug}
          nombre={carrera.nombre}
          tipo={ctx.tipo}
          posicion={ctx.posicionTipo}
          total={ctx.totalTipo}
          mediana={ctx.medianaTipo}
        />

        <div className={s.acciones}>
          {similares[0] ? (
            <Link
              href={`/datos/carreras/comparar?c=${encodeURIComponent(`${carrera.slug},${similares[0].slug}`)}`}
              data-principal=""
            >
              Comparar con {similares[0].nombre}
            </Link>
          ) : null}
          <a href="#calculadora-retorno">Calcular retorno</a>
          <CompartirFichaButton titulo={carrera.nombre} />
        </div>

        <p className={s.procedencia}>
          {carrera.area} · Edición {meta.edicion} · fuente mifuturo.cl (SIES, Mineduc) · revisado el{" "}
          {fechaCorta(meta.fetched_at)}
        </p>
      </header>

      <NavegacionFicha conPerfil={perfil !== null} />

      {/* Panel interactivo unificado (incluye las cifras SSR + selector U/IP/CFT + ajuste IPC) */}
      <div id="cifras" className={s.seccion}>
        <div className={s.cabeza}>
          <TitularDoble gris="Sueldo, empleo, duración y arancel.">Las cifras de la carrera</TitularDoble>
        </div>
        <FichaCarreraClient
          carrera={carrera}
          tipoInicial={ctx.tipo}
          instituciones={instituciones}
          programas={programas}
          edicion={meta.edicion}
          ctaSueldo={<CtaCarreraSueldo slug={carrera.slug} nombreCorto={nombreCorto} area={carrera.area} />}
          fotos={<FotosInstitucionesCarrera instituciones={delTipo} total={delTipo.length} />}
        />
      </div>

      {/* Perfil de la carrera: qué hace, para quién es y «¿Deberías estudiarla?» */}
      {perfil ? (
        <>
          <SobreLaCarrera carrera={carrera} perfil={perfil} />
          <EsParaTi carrera={carrera} ctx={ctx} perfil={perfil} slugComparar={similares[0]?.slug} />
        </>
      ) : null}

      {/* Bloque "En resumen" citable */}
      <div className={s.seccion}>
        <EnResumen
          frases={resumen}
          fuente={`Fuente: www.mifuturo.cl (Mineduc), edición ${meta.edicion}. Cifras en pesos de septiembre de 2026.`}
        />
      </div>

      {/* Análisis editorial determinista (≥ 250 palabras SSR) */}
      <section aria-labelledby="analisis-titulo" className={`${s.seccion} ${s.analisis}`}>
        <TitularDoble id="analisis-titulo">Análisis de {carrera.nombre} en Chile</TitularDoble>
        <div className={s.analisisTexto}>
          <p>
              Un titulado de <strong>{carrera.nombre}</strong> (
              {TIPO_ETIQUETAS[ctx.tipo].plural.toLowerCase()}) registra un ingreso bruto mensual promedio de{" "}
              <strong>{ing4 !== null ? pesos(ing4) : "sin dato"}</strong> al
              4.º año (pesos de septiembre de 2026)
              {emp1 !== null ? (
                <>
                  {" "}
                  y una empleabilidad al 1.er año de{" "}
                  <strong>{porcentaje(emp1)}</strong>
                </>
              ) : null}
              . Compara con{" "}
              <Link href="/datos/carreras">
                el ranking general
              </Link>
              ,{" "}
              <Link href="/datos/carreras/mejor-pagadas">
                las mejor pagadas
              </Link>
              ,{" "}
              <Link href="/datos/carreras/mas-empleabilidad">
                mayor empleabilidad
              </Link>
              {tienePaginaArea ? (
                <>
                  , el área de{" "}
                  <Link href={`/datos/carreras/areas/${areaSlug}`}>
                    {carrera.area}
                  </Link>
                </>
              ) : null}{" "}
              y la{" "}
              <Link href="/datos/carreras/regiones">
                oferta por región
              </Link>
              .
            </p>
          <AnalisisCarreraCollapsible parrafos={narrativa} />
        </div>
      </section>

      {/* Carreras parecidas + Mismo sueldo menos años + Ranking */}
      <div id="parecidas" className={s.seccion}>
        <CarrerasParecidas
          slugActual={carrera.slug}
          nombreActual={carrera.nombre}
          tipoActual={ctx.tipo}
          similares={similares}
          menosAnos={menosAnos}
          anteriorEnRanking={ctx.anteriorEnRanking}
          siguienteEnRanking={ctx.siguienteEnRanking}
          ing4Actual={ing4}
        />
        <BarraCarreraFicha slugActual={carrera.slug} />
      </div>

      {/* Preguntas frecuentes */}
      <div id="preguntas" className={s.seccion}>
        <FaqDatos faqs={faqs} titulo={`Preguntas frecuentes sobre ${carrera.nombre}`} />
      </div>

      {/* CTA ProgramBI */}
      <div className={`${s.seccion} grid grid-cols-1 gap-6`}>
      {CARRERAS_CON_GUIA_DATOS.has(carrera.slug) ? (
        <p className={s.nota}>
            <Link
              href="/guias/como-ser-analista-de-datos"
            >
              ¿Quieres trabajar con datos en {carrera.nombre}?
            </Link>{" "}
            Revisa la ruta práctica para sumar SQL, Power BI y Python a tu perfil profesional.
        </p>
      ) : null}

      {carrera.slug === "ingenieria-civil-en-minas" || carrera.slug === "tecnico-en-mineria" ? (
        <p className={s.nota}>
            ¿Trabajas con reportes de flota, turnos o mantenimiento? Revisa nuestra guía paso a paso de{" "}
            <Link
              href="/guias/power-bi-mineria-dashboard-oee"
            >
              dashboard de OEE para minería en Power BI
            </Link>{" "}
            (incluye medidas DAX y plantilla descargable).
        </p>
      ) : null}

      {CARRERAS_CL_CON_LEAD.has(carrera.slug) ? (
        <ComparadorCarrerasLeadBox
          pais="cl"
          pageKey={carrera.slug}
          pagina={`/datos/carreras/${carrera.slug}`}
          area={carrera.area}
        />
      ) : null}

      <CtaDatos
        slug={carrera.slug}
        area={carrera.area}
        nombreCorto={nombreCorto}
        pagina={`/datos/carreras/${carrera.slug}`}
      />

      </div>

      {/* Fuente y aviso legal */}
      <FuenteLinea edicion={meta.edicion} conAviso />
    </ConTema>
  );
}
