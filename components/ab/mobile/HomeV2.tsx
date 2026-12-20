import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomeContent from "@/components/marketing/HomeContent";
import { courses } from "@/lib/data/courses";
import { rutaLocal } from "@/lib/paises/rutas";
import { Dock } from "./Dock";
import { DesktopPreview } from "./DesktopPreview";
import { SymbolMark } from "./SymbolMark";
import { Projects } from "./Projects";
import s from "./Home.module.css";

const tools = ["power-bi", "python", "excel", "sql-server"];

function Reel({ start }: { start: number }) {
  return (
    <span aria-hidden className={s.reel}>
      {tools.map((_, i) => (
        <span key={i}>
          {/* Al rotar hacia atrás, entra el único símbolo que no está en otra línea. */}
          <SymbolMark slug={tools[(start - i + tools.length) % tools.length]} id={`tool-${start}-${i}`} />
        </span>
      ))}
    </span>
  );
}

// El titular y el énfasis de escritorio siguen viniendo del mercado activo.
function title(h1: string, nombre: string) {
  const prefix = "Cursos de análisis de datos en vivo ";
  if (!h1.startsWith(prefix) || !h1.endsWith(nombre)) return undefined;
  return (
    <>
      <span className={s.line}><span className={s.lead}>Cursos</span> <Reel start={0} /><span className={s.tail}>de</span></span>{" "}
      <span className={s.line}><span className={s.lead}>análisis</span> <Reel start={1} /><span className={s.tail}>de datos</span></span>{" "}
      <span className={s.line}><span className={s.live}>en vivo</span> <Reel start={2} /></span>
      <span className={s.line}>{h1.slice(prefix.length, -nombre.length)}<em className="italic font-semibold">{nombre}</em><span aria-hidden className={s.stop} /></span>
    </>
  );
}

function mobile(pais: string) {
  return {
    title,
    previewClass: s.desktopPreview,
    Preview: DesktopPreview,
    intro: (
      <div className={s.intro}>
        <p>Aprende Power BI, SQL y Python por Zoom con profesionales de banca, retail y minería.</p>
        <div>
          <Link href={rutaLocal(pais, "/cursos")}>Ver cursos</Link>
          <a href="#ejemplos">Ver ejemplos <ArrowRight size={18} strokeWidth={2.3} aria-hidden /></a>
        </div>
      </div>
    ),
    projects: (
      <>
        <Projects pais={pais} />
        <Dock pais={pais} courses={courses.map(({ slug, title }) => ({ slug, title }))} />
      </>
    ),
  };
}

export function HomeV2({ params }: { params: Promise<{ pais?: string }> }) {
  return <HomeContent params={params} mobile={mobile} />;
}
