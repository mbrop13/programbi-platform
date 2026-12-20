"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { quitarPais } from "@/lib/paises/rutas";
import { Dock, type Course } from "./Dock";
import { SymbolMark } from "./SymbolMark";
import header from "./Header.module.css";
import desktop from "./Desktop.module.css";
import detail from "./Detail.module.css";
import s from "./Pages.module.css";

export type PageKind = "home" | "catalog" | "course" | "business" | "guide" | "data" | "resources";

const resources = new Set([
  "/profesores", "/nosotros", "/casos", "/faq", "/preguntas-frecuentes",
  "/precios", "/clase-gratis", "/capacitacion-empresas", "/asesorias",
  "/herramientas", "/calculadoras", "/plantillas", "/glosario", "/versus",
  "/implementacion-power-bi", "/migrar-excel-a-power-bi",
]);

function pageKind(path: string): PageKind | null {
  if (path === "/") return "home";
  if (path === "/cursos") return "catalog";
  if (/^\/cursos\/[^/]+$/.test(path)) return "course";
  if (path === "/empresas") return "business";
  if (path === "/guias" || path.startsWith("/guias/")) return "guide";
  if (path === "/datos") return "data";
  if (path === "/herramientas" || path.startsWith("/herramientas/")) return "resources";
  if (path === "/proyectos" || path.startsWith("/proyectos/")) return "resources";
  return resources.has(path) ? "resources" : null;
}

// El layout conserva el contenido de servidor de cada ruta. La navegación
// se actualiza al cambiar de página sin pedir cookies o cabeceras al servidor.
export function PublicPage({ children, pais, courses }: {
  children: ReactNode;
  pais: string;
  courses: Course[];
}) {
  const pathname = usePathname();
  const path = quitarPais(pathname);
  if (/^\/(pago|checkout|regalo\/[^/]+|api|auth|login|registro|recuperar|embed|og)(\/|$)/.test(path)
    || /^\/datos\/(.*\/)?(embed|og)(\/|$)/.test(path)) return children;

  const kind = pageKind(path);
  const brand = <span className={header.brand} aria-hidden hidden />;
  if (!kind) return <>{children}{brand}</>;
  const pageClass = kind === "course" ? detail.course : kind === "home" ? "" : s[kind];
  const surface = kind === "catalog" || kind === "course" ? " " + desktop.surface : "";
  return (
    <>
      {kind === "home" ? children : (
        <div className={pageClass + surface}>
          {kind === "business" && (
            <div className={s.tools} aria-hidden>
              {["excel", "power-bi", "python"].map(slug => (
                <span key={slug}><SymbolMark slug={slug} id={"business-" + slug} /></span>
              ))}
            </div>
          )}
          {children}
        </div>
      )}
      <Dock key={pathname} kind={kind} pais={pais} courses={courses} />
      {brand}
    </>
  );
}
