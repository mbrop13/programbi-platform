"use client";

import type { MouseEvent } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ArrowUpRight, GraduationCap, MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import {
  CLASE_GRATIS_HABILITADA,
  OFERTA_CLASE_GRATIS_WHATSAPP,
} from "@/config/flags";
import { CUOTAS_SIN_INTERES } from "@/config/cuotas";
import {
  trackClickCtaDatos,
  trackCtaCursoClick,
  trackEvent,
  trackWhatsAppClick,
} from "@/lib/analytics/marketing";
import { cursosParaCarrera } from "@/lib/datos/carreras-cursos";
import { whatsappHref, withPageUtms } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const CURSOS_DATOS = [
  { slug: "analisis-de-datos", href: "/cursos/analisis-de-datos", nombre: "Análisis de Datos" },
  { slug: "power-bi", href: "/cursos/power-bi", nombre: "Power BI" },
  { slug: "sql-server", href: "/cursos/sql-server", nombre: "SQL Server" },
  { slug: "python", href: "/cursos/python", nombre: "Python" },
  { slug: "excel", href: "/cursos/excel", nombre: "Excel" },
] as const;

export interface CtaDatosProps {
  slug?: string;
  area?: string;
  nombreCorto?: string;
  pagina?: string;
  className?: string;
}

export function CtaDatos({ slug, area, nombreCorto, pagina, className }: CtaDatosProps) {
  const pagePath = pagina ?? (slug ? `/datos/carreras/${slug}` : "/datos");
  const esFichaCarrera = Boolean(slug && area);
  const recomendacion =
    slug && area ? cursosParaCarrera(slug, area) : null;

  if (esFichaCarrera && recomendacion?.banda === "baja") {
    const softWaHref = whatsappHref({
      page: pagePath,
      customText: `Hola, vengo de /datos/carreras/${slug} y me gustaría aprender a analizar datos con Excel o Power BI.`,
    });

    const handleSoftWhatsApp = (e: MouseEvent<HTMLAnchorElement>) => {
      const hrefConUtm = withPageUtms(softWaHref);
      e.currentTarget.href = hrefConUtm;
      trackClickCtaDatos({
        cta_type: "whatsapp_clase_gratis",
        cta_location: "datos_soft",
        carrera_slug: slug,
        course_slug: "excel",
        page_path: pagePath,
        href: hrefConUtm,
      });
      trackWhatsAppClick({
        cta_location: "datos_soft",
        cta_position: "datos_soft",
        carrera_slug: slug,
        course_slug: "excel",
        country: "cl",
        page: pagePath,
        page_path: pagePath,
        href: hrefConUtm,
      });
    };

    return (
      <Card
        aria-labelledby="cta-datos-soft-titulo"
        className={cn(
          "gap-0 rounded-xl border border-border bg-card py-0 shadow-xs ring-0",
          className,
        )}
      >
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <h2
                id="cta-datos-soft-titulo"
                className="text-base font-semibold tracking-tight text-foreground sm:text-lg"
              >
                Aprende a analizar estos datos
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Si quieres trabajar con reportes, indicadores o planillas de tu área, puedes revisar
                el temario y precios en la ficha de Excel o Power BI.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { slug: "excel", href: "/cursos/excel", nombre: "Excel" },
                  { slug: "power-bi", href: "/cursos/power-bi", nombre: "Power BI" },
                ].map((curso) => (
                  <Link
                    key={curso.href}
                    href={curso.href}
                    onClick={() => {
                      trackCtaCursoClick({
                        cta_location: "datos_soft",
                        carrera_slug: slug ?? "",
                        course_slug: curso.slug,
                        page_path: pagePath,
                      });
                      trackClickCtaDatos({
                        cta_type: "curso",
                        cta_location: "datos_soft",
                        carrera_slug: slug,
                        course_slug: curso.slug,
                        page_path: pagePath,
                        href: curso.href,
                      });
                    }}
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "sm" }),
                      "h-7 gap-1 rounded-md px-2.5 text-xs font-medium",
                    )}
                  >
                    {curso.nombre}
                    <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <a
                href={softWaHref}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-tracked="1"
                onClick={handleSoftWhatsApp}
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "min-h-10 w-full justify-center gap-2 rounded-lg bg-card px-4 text-sm font-medium sm:w-auto",
                )}
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Consultar por WhatsApp
              </a>
            </div>
          </div>

          <p className="border-t border-border pt-3 text-xs text-muted-foreground">
            También puedes comparar esta carrera en el{" "}
            <Link href="/datos/carreras/comparar" className="font-medium text-blue-700 hover:underline">
              comparador de sueldos y empleabilidad
            </Link>{" "}
            o volver al{" "}
            <Link href="/datos/carreras" className="font-medium text-blue-700 hover:underline">
              ranking de carreras en Chile
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    );
  }

  const waBase = recomendacion && slug
    ? whatsappHref({
        page: pagePath,
        customText: OFERTA_CLASE_GRATIS_WHATSAPP
          ? `Hola, vengo de /datos/carreras/${slug} (final de la ficha) y quiero la clase gratis o información del curso de ${recomendacion.principal.nombre}.`
          : `Hola, vengo de /datos/carreras/${slug} (final de la ficha) y quiero información del curso de ${recomendacion.principal.nombre}.`,
      })
    : whatsappHref({
        page: pagePath,
        country: "cl",
        customText: OFERTA_CLASE_GRATIS_WHATSAPP
          ? `Hola, soy de Chile y vengo de ${pagePath}. Quiero pedir una clase gratis o más información de los cursos de datos.`
          : undefined,
        intent: OFERTA_CLASE_GRATIS_WHATSAPP ? undefined : "general",
      });

  const handleWhatsApp = (e: MouseEvent<HTMLAnchorElement>) => {
    const hrefConUtm = withPageUtms(waBase);
    e.currentTarget.href = hrefConUtm;

    if (esFichaCarrera && recomendacion && slug) {
      trackClickCtaDatos({
        cta_type: "whatsapp_clase_gratis",
        cta_location: "ficha_final",
        carrera_slug: slug,
        course_slug: recomendacion.principal.slug,
        page_path: pagePath,
        href: hrefConUtm,
      });
      trackWhatsAppClick({
        cta_location: "ficha_final",
        cta_position: "ficha_final",
        carrera_slug: slug,
        course_slug: recomendacion.principal.slug,
        country: "cl",
        page: pagePath,
        page_path: pagePath,
        href: hrefConUtm,
      });
      return;
    }

    trackClickCtaDatos({
      cta_type: "whatsapp_clase_gratis",
      cta_location: "datos_carreras",
      carrera_slug: slug,
      course_slug: slug ?? "general",
      page_path: pagePath,
      href: hrefConUtm,
    });
    trackWhatsAppClick({
      cta_position: "datos_carreras",
      course_slug: slug ?? "general",
      country: "cl",
      page: pagePath,
      href: hrefConUtm,
    });
    trackEvent("datos_whatsapp_click", {
      origen: "datos_carreras",
      origen_detalle: slug ?? "general",
    });
  };

  const chips = recomendacion ? recomendacion.chips : CURSOS_DATOS;

  return (
    <Card
      aria-labelledby="cta-datos-titulo"
      className={cn(
        "gap-0 rounded-xl border border-border bg-card py-0 shadow-xs ring-0",
        className
      )}
    >
      <CardContent className="p-6 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <GraduationCap className="size-4 text-blue-600" aria-hidden="true" />
              <span>Formación aplicada · ProgramBI</span>
            </div>
            <h2
              id="cta-datos-titulo"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              ¿Quieres sumar habilidades de datos a tu carrera?
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {recomendacion && slug
                ? recomendacion.banda === "alta" && recomendacion.chips.length === 3
                  ? `Para ${nombreCorto ?? slug} te recomendamos SQL Server, Python y Análisis de Datos. Clases en vivo con proyectos reales, ${CUOTAS_SIN_INTERES} cuotas sin interés${OFERTA_CLASE_GRATIS_WHATSAPP ? " y clase gratis." : "."}`
                  : recomendacion.banda === "mineria"
                    ? `Para ${nombreCorto ?? slug} te recomendamos Análisis de Datos para la Minería y ${recomendacion.secundario.nombre} para aplicar datos, Power BI y SQL en faena minera. Clases en vivo con proyectos reales, ${CUOTAS_SIN_INTERES} cuotas sin interés${OFERTA_CLASE_GRATIS_WHATSAPP ? " y clase gratis." : "."}`
                    : `Para ${nombreCorto ?? slug} te recomendamos ${recomendacion.principal.nombre} y ${recomendacion.secundario.nombre}. Clases en vivo con proyectos reales, ${CUOTAS_SIN_INTERES} cuotas sin interés${OFERTA_CLASE_GRATIS_WHATSAPP ? " y clase gratis." : "."}`
                : `Aprende herramientas prácticas de análisis, visualización y bases de datos con clases en vivo y proyectos reales. Disponible en ${CUOTAS_SIN_INTERES} cuotas sin interés${OFERTA_CLASE_GRATIS_WHATSAPP ? " y clase gratis para probar." : "."}`}
            </p>

            <div className="flex flex-wrap gap-2 pt-1.5">
              {chips.map((curso) => (
                <Link
                  key={curso.href}
                  href={curso.href}
                  onClick={() => {
                    if (esFichaCarrera && slug) {
                      trackCtaCursoClick({
                        cta_location: "ficha_final",
                        carrera_slug: slug,
                        course_slug: curso.slug,
                        page_path: pagePath,
                      });
                    }
                    trackClickCtaDatos({
                      cta_type: "curso",
                      cta_location: esFichaCarrera ? "ficha_final" : "datos_carreras",
                      carrera_slug: slug,
                      course_slug: curso.slug,
                      page_path: pagePath,
                      href: curso.href,
                    });
                  }}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "h-7 gap-1 rounded-md px-2.5 text-xs font-medium"
                  )}
                >
                  {curso.nombre}
                  <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={waBase}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-tracked="1"
              onClick={handleWhatsApp}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "min-h-11 w-full justify-center gap-2 rounded-lg px-4 text-sm font-medium sm:w-auto"
              )}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {OFERTA_CLASE_GRATIS_WHATSAPP
                ? "Pedir clase gratis por WhatsApp"
                : "Consultar por WhatsApp"}
            </a>
            {CLASE_GRATIS_HABILITADA && OFERTA_CLASE_GRATIS_WHATSAPP ? (
              <Link
                href="/clase-gratis"
                onClick={() =>
                  trackClickCtaDatos({
                    cta_type: "clase_gratis",
                    cta_location: esFichaCarrera ? "ficha_final" : "datos_carreras",
                    carrera_slug: slug,
                    course_slug: recomendacion?.principal.slug ?? "general",
                    page_path: pagePath,
                    href: "/clase-gratis",
                  })
                }
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 w-full justify-center gap-1.5 rounded-lg bg-card px-4 text-sm font-medium sm:w-auto"
                )}
              >
                Clase gratis
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
