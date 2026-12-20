"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { NAV_COURSE_GROUPS } from "@/lib/data/course-nav";
import { getPais, ISO_CHILE } from "@/config/paises";
import { etiquetaBoton } from "@/config/textos";
import { usePaisRuta } from "@/lib/paises/cliente";
import { esRutaLocalizable, rutaLocal } from "@/lib/paises/rutas";
import { COMUNIDAD_PUBLICA } from "@/lib/comunidad/visibilidad";
import { esRutaIndexablePais, LISTADO_PROFESORES_INDEXABLE } from "@/lib/seo/indexabilidad";
import { paisesConHubCalculadoras } from "@/config/recursos";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
const socialLinks = [
  { name: "Instagram", href: "https://www.instagram.com/programbi_capacitaciones/" },
  { name: "LinkedIn", href: "https://cl.linkedin.com/company/programbi" },
  { name: "YouTube", href: "https://www.youtube.com/@ProgramBi" },
  { name: "TikTok", href: "https://www.tiktok.com/@programbi" },
];

const companyLinks = [
  { label: "Ver Cursos", href: "/cursos" },
  { label: "Regala un curso", href: "/regalo" },
  { label: "Precios", href: "/precios" },
  { label: "Plantillas Power BI y SQL", href: "/plantillas" },
  { label: "Simulador PL-300 gratis", href: "/simulador-pl-300" },
  { label: "Herramientas gratis", href: "/herramientas" },
  { label: "Conversor Excel a DAX", href: "/herramientas/excel-a-dax" },
  { label: "Sueldos analista de datos Chile", href: "/sueldos-analista-datos-chile" },
  { label: "Referidos", href: "/referidos" },
  ...(COMUNIDAD_PUBLICA ? [{ label: "Comunidad", href: "/comunidad" }] : []),
  ...(LISTADO_PROFESORES_INDEXABLE ? [{ label: "Profesores", href: "/profesores" }] : []),
  { label: "Blog", href: "/blog" },
  { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
  // Páginas de apoyo: empresas, verificación de certificados, casos, glosario y comparativas.
  { label: "Capacitación para empresas", href: "/capacitacion-empresas" },
  { label: "Verificar certificado", href: "/verificar-certificado" },
  { label: "Casos y testimonios de alumnos", href: "/casos" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Glosario de datos", href: "/glosario" },
  { label: "Comparativas de herramientas", href: "/versus" },
];

/** Países con hub indexable publicado (/guias o /{pais}/guias). */
const GUIAS_POR_PAIS = new Set([
  "cl",
  "mx",
  "ar",
  "pe",
  "co",
  "uy",
  "es",
  "bo",
  "cr",
  "do",
  "ec",
  "gt",
  "sv",
  "ve",
]);

/**
 * Fichas que el pie enlaza primero y con anchor descriptivo ("Curso de…").
 * /cursos/power-bi y /cursos/analisis-de-datos reciben 58 enlaces internos
 * frente a 359 de /terminos: estos anchors concentran autoridad en las dos
 * páginas que compiten por «curso power bi» y «curso de análisis de datos».
 */
const CURSOS_PRIORITARIOS = [
  { label: "Curso de Power BI", href: "/cursos/power-bi" },
  { label: "Curso de análisis de datos", href: "/cursos/analisis-de-datos" },
] as const;

const CURSOS_PRIORITARIOS_SLUGS = new Set(["power-bi", "analisis-de-datos"]);

export default function Footer({ compact: _compact = false }: { compact?: boolean }) {
  const pais = usePaisRuta();
  const pathname = usePathname();
  const hrefLocal = (href: string) => rutaLocal(pais, href);
  const hrefIndexable = (href: string) => {
    if (pais === ISO_CHILE) return href;
    const base = href.split("?")[0]?.split("#")[0] || "/";
    if (!esRutaLocalizable(base)) return href;
    return esRutaIndexablePais(pais, base) ? hrefLocal(href) : href;
  };
  const navCompanyLinks = companyLinks.flatMap((item) => {
    if (item.href !== "/sueldos-analista-datos-chile") return [item];
    if (pais === "pe" || pais === "mx" || pais === "ar") return [];
    if (pais === "co") {
      return [
        {
          label: "Sueldo analista de datos Colombia",
          href: "/co/datos/carreras/cuanto-gana-un-analista-de-datos",
        },
      ];
    }
    return [item];
  });
  const topCourses = NAV_COURSE_GROUPS.flatMap((g) => g.items).slice(0, 6);
  const contactoMx = pais === "mx" ? getPais("mx").contacto : null;

  // El brochure se muestra como visor de documento a pantalla completa: sin footer.
  const isBrochure = pathname?.endsWith("/brochure") ?? false;
  if (isBrochure) return null;

  return (
    <footer className="border-t border-border bg-surface px-4 py-12 sm:px-6 lg:px-8 xl:px-10" aria-label="Pie de página">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href={hrefLocal("/")} className="relative block h-8 w-[148px]" aria-label="ProgramBI">
            <Image
              src="/images/logo-nav.webp"
              alt="ProgramBI"
              width={148}
              height={32}
              sizes="148px"
              className="h-8 w-[148px] object-contain object-left"
            />
          </Link>
          <p className="mt-4 max-w-[28rem] text-sm leading-relaxed text-text-secondary">
            {pais === ISO_CHILE
              ? "Centro de capacitaciones en análisis de datos. Santiago, Chile."
              : "Centro de capacitaciones en análisis de datos."}
          </p>
          {pais !== ISO_CHILE && getPais(pais).contacto.ciudad ? (
            <p className="mt-2 text-sm text-text-secondary">{getPais(pais).contacto.ciudad}</p>
          ) : null}
        </div>

        <nav className="flex flex-col gap-3 text-sm font-medium text-text-primary" aria-label="Sitio">
          {navCompanyLinks.map((item) => (
            <Link key={item.href} href={hrefIndexable(item.href)} className="no-underline transition-colors hover:text-text-secondary">
              {item.label === "Registrarse" ? etiquetaBoton(pais, item.label) : item.label}
            </Link>
          ))}
          <Link href="/nosotros" className="no-underline transition-colors hover:text-text-secondary">
            Nosotros
          </Link>
          <Link href="/empleos" className="no-underline transition-colors hover:text-text-secondary">
            Empleos en datos
          </Link>
          {pais === ISO_CHILE ? (
            <>
              <Link href="/datos" className="no-underline transition-colors hover:text-text-secondary">
                Datos de Chile
              </Link>
              <Link href="/datos/carreras" className="no-underline transition-colors hover:text-text-secondary">
                Ranking de carreras 2026
              </Link>
              <Link href="/datos/carreras/mejor-pagadas" className="no-underline transition-colors hover:text-text-secondary">
                Carreras mejor pagadas
              </Link>
            </>
          ) : pais === "pe" ? (
            <Link href="/pe/datos" className="no-underline transition-colors hover:text-text-secondary">
              Datos de Perú
            </Link>
          ) : pais === "co" ? (
            <Link href="/co/datos" className="no-underline transition-colors hover:text-text-secondary">
              Datos de Colombia
            </Link>
          ) : pais === "mx" ? (
            <Link href="/mx/datos" className="no-underline transition-colors hover:text-text-secondary">
              Datos de México
            </Link>
          ) : pais === "ar" ? (
            <Link href="/ar/datos" className="no-underline transition-colors hover:text-text-secondary">
              Datos de Argentina
            </Link>
          ) : null}
          {GUIAS_POR_PAIS.has(pais) && esRutaIndexablePais(pais, "/guias") ? (
            <Link
              href={pais === ISO_CHILE ? "/guias" : `/${pais}/guias`}
              className="no-underline transition-colors hover:text-text-secondary"
            >
              Guías prácticas
            </Link>
          ) : null}
          {(paisesConHubCalculadoras() as readonly string[]).includes(pais) ? (
            <Link
              href={pais === ISO_CHILE ? "/calculadoras" : `/${pais}/calculadoras`}
              className="no-underline transition-colors hover:text-text-secondary"
            >
              Calculadoras
            </Link>
          ) : null}
        </nav>

        <nav className="flex flex-col gap-3 text-sm font-medium text-text-primary" aria-label="Cursos">
          {CURSOS_PRIORITARIOS.map((item) => (
            <Link key={item.href} href={hrefIndexable(item.href)} className="no-underline transition-colors hover:text-text-secondary">
              {item.label}
            </Link>
          ))}
          {topCourses
            .filter((course) => !CURSOS_PRIORITARIOS_SLUGS.has(course.slug))
            .map((course) => (
              <Link
                key={course.slug}
                href={hrefIndexable(`/cursos/${course.slug}`)}
                className="no-underline transition-colors hover:text-text-secondary"
              >
                {course.title}
              </Link>
            ))}
          <Link href={hrefIndexable("/cursos/machine-learning")} className="no-underline transition-colors hover:text-text-secondary">
            Machine Learning
          </Link>
          <Link href={hrefIndexable("/cursos/mercado-financiero")} className="no-underline transition-colors hover:text-text-secondary">
            Mercado financiero
          </Link>
          <Link href={hrefIndexable("/empresas")} className="no-underline transition-colors hover:text-text-secondary">
            Power BI para empresas
          </Link>
        </nav>

        <div className="flex flex-col gap-3 text-sm text-text-secondary">
          {socialLinks.map((social) => (
            <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-text-primary">
              {social.name}
            </a>
          ))}
          {pais === "mx" && contactoMx ? (
            <>
              <WhatsAppCta
                page={pathname || "/"}
                country="mx"
                intent="general"
                ctaPosition="footer"
                className="font-medium text-text-primary transition-colors hover:text-text-secondary"
              >
                Escríbenos por WhatsApp
              </WhatsAppCta>
              {contactoMx.whatsapp ? (
                <span className="text-xs text-text-muted">{contactoMx.whatsapp}</span>
              ) : null}
              {contactoMx.email ? (
                contactoMx.email.endsWith(".cl") ? (
                  <a
                    href={`mailto:${contactoMx.email}`}
                    className="text-xs text-text-muted transition-colors hover:text-text-primary"
                  >
                    Correo: {contactoMx.email}
                  </a>
                ) : (
                  <a
                    href={`mailto:${contactoMx.email}`}
                    className="transition-colors hover:text-text-primary"
                  >
                    {contactoMx.email}
                  </a>
                )
              ) : null}
            </>
          ) : (
            <>
              <a href="mailto:contacto@programbi.cl" className="transition-colors hover:text-text-primary">contacto@programbi.cl</a>
              <WhatsAppCta
                page={pathname || "/"}
                country={pais}
                intent="general"
                ctaPosition="footer"
                className="transition-colors hover:text-text-primary"
              >
                WhatsApp
              </WhatsAppCta>
            </>
          )}
          <Link href="/privacidad" className="no-underline transition-colors hover:text-text-primary">
            Privacidad
          </Link>
          <Link href="/terminos" className="no-underline transition-colors hover:text-text-primary">
            Términos
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-[1440px] text-xs text-text-muted">
        {pais === ISO_CHILE
          ? "ProgramBI SpA · Operamos desde Chile"
          : `ProgramBI SpA (Chile) · Clases en vivo para ${getPais(pais).nombre}`}
      </p>
    </footer>
  );
}
