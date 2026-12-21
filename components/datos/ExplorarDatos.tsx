import Link from "next/link";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, ChartNoAxesCombined, FileSpreadsheet, GraduationCap, Landmark } from "lucide-react";
import s from "./ExplorarDatos.module.css";

const iconos = {
  carreras: GraduationCap,
  empleo: BriefcaseBusiness,
  ipc: ChartNoAxesCombined,
  formacion: BookOpen,
  guias: FileSpreadsheet,
  fuentes: Landmark,
};

type Acceso = {
  tema: keyof typeof iconos;
  titulo: string;
  href: string;
  valor?: string;
  periodo?: string;
};

export function ExplorarDatos({ accesos }: { accesos: Acceso[] }) {
  return (
    <nav className={s.explore} aria-label="Explorar datos">
      {accesos.map(({ tema, titulo, href, valor, periodo }) => {
        const Icono = iconos[tema];
        return (
          <Link key={href} href={href} prefetch={false} className={s[tema]}>
            <span className={s.icon}><Icono aria-hidden size={26} strokeWidth={1.85} /></span>
            <span>{titulo}</span>
            {valor && <strong>{valor}</strong>}
            {periodo && <small>{periodo}</small>}
            <ArrowUpRight className={s.arrow} aria-hidden size={18} />
          </Link>
        );
      })}
    </nav>
  );
}
