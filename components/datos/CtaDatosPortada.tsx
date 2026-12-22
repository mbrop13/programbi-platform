"use client";

import type { MouseEvent } from "react";
import { MessageCircle } from "lucide-react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { Card, CardContent } from "@/components/ui/card";
import { trackWhatsAppClick } from "@/lib/analytics/marketing";
import { cn } from "@/lib/utils";
import { whatsappHref, withPageUtms } from "@/lib/whatsapp";
import s from "./vivo/Bloques.module.css";
import v from "./vivo/vivo.module.css";

export interface CtaDatosPortadaProps {
  className?: string;
}

export function CtaDatosPortada({ className }: CtaDatosPortadaProps) {
  const waBase = whatsappHref({
    page: "/datos",
    intent: "general",
    country: "cl",
  });

  const handleWhatsApp = (e: MouseEvent<HTMLAnchorElement>) => {
    const hrefConUtm = withPageUtms(waBase);
    e.currentTarget.href = hrefConUtm;

    trackWhatsAppClick({
      cta_position: "datos_portada",
      cta_location: "datos_portada",
      course_slug: "general",
      country: "cl",
      page: "/datos",
      page_path: "/datos",
      href: hrefConUtm,
    });
  };

  return (
    <Card
      data-slot="bloque"
      aria-labelledby="cta-datos-portada-titulo"
      className={cn("py-0 ring-0", s.cta, className)}
    >
      <CardContent className={s.ctaCuerpo}>
          <div>
            <h2 id="cta-datos-portada-titulo" className={v.titular2}>
              ¿Quieres aprender a analizar estos datos tú mismo?{" "}
              <span className={v.gris}>Formación aplicada en ProgramBI.</span>
            </h2>
            <p className={s.ctaTexto}>
              Domina Power BI, SQL, Python y análisis de datos con clases en vivo y proyectos reales
              sobre cifras públicas de Chile.
            </p>
          </div>

          <div className={s.ctaAcciones}>
            <Link
              href="/cursos/analisis-de-datos"
              className={cn(v.boton, s.claro)}
              data-suave
            >
              Ver curso de Análisis de Datos
            </Link>
            <a
              href={waBase}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-tracked="1"
              onClick={handleWhatsApp}
              className={v.boton}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Consultar por WhatsApp
            </a>
          </div>
      </CardContent>
    </Card>
  );
}
