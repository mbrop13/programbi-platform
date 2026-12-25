import Link from "next/link";
import {
  BrainCircuit,
  ChartCandlestick,
  Database,
  Layers,
  Pickaxe,
  Sparkles,
  Workflow,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChartNoAxesCombined,
  FileSpreadsheet,
  Gift,
  GraduationCap,
  NotebookText,
  Sigma,
  Wallet,
} from "lucide-react";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import { NAV_COURSE_GROUPS } from "@/lib/data/course-nav";
import { rutaLocal } from "@/lib/paises/rutas";
import s from "./NavPanels.module.css";

type Resource = { href: string; label: string; desc: string };
export type PanelName = "cursos" | "recursos" | "guias";
export type PanelProps = {
  pais: string;
  resources: Resource[];
  guidesHref: string;
  giftLabel?: string;
};

const tutorials = [
  ["excel", "50 prompts para Excel", "prompts-para-excel"],
  ["power-bi", "Dashboard de ventas en Power BI", "dashboard-de-ventas-en-power-bi-paso-a-paso"],
  ["python", "Automatizar Excel con Python", "automatizar-excel-con-python"],
  ["sql-server", "Consultas SQL con ejemplos", "consultas-sql-ejemplos"],
  ["notebook", "Primeros pasos con NotebookLM", "notebooklm-que-es-y-como-usarlo"],
];

const tools = [
  { path: "/plantillas", icon: FileSpreadsheet, color: "mint" },
  { path: "/simulador-pl-300", icon: GraduationCap, color: "gold" },
  { path: "/calculadoras", icon: Calculator, color: "blue" },
  { path: "/herramientas/excel-a-dax", icon: Sigma, color: "lilac" },
];

function ResourceRow({ item }: { item: Resource }) {
  const tool = tools.find((t) => item.href.endsWith(t.path));
  const salary = item.href.includes("sueldos-") || item.href.includes("cuanto-gana");
  const Icon = tool?.icon ?? (salary ? Wallet : ChartNoAxesCombined);
  return (
    <Link className={s.row} href={item.href} prefetch={false}>
      <span className={s.icon} data-tone={tool?.color ?? (salary ? "peach" : "blue")}>
        <Icon aria-hidden size={21} strokeWidth={1.8} />
      </span>
      <span>
        <strong>{item.label}</strong>
        <small>{item.desc}</small>
      </span>
      <ArrowUpRight className={s.hint} aria-hidden size={16} />
    </Link>
  );
}

function Books() {
  return (
    <span className={s.books} aria-hidden>
      <span className={s.volume} />
      <span className={s.volume} />
      <span className={s.volume}>
        <span>ProgramBI</span>
        <b>Claude</b>
        <span className={s.sun} />
      </span>
    </span>
  );
}

function Resources({ resources, guidesHref }: PanelProps) {
  const utilities = resources.filter((r) => tools.some((t) => r.href.endsWith(t.path)));
  const insights = resources.filter((r) => !utilities.includes(r) && r.href !== guidesHref);
  return (
    <div className={s.resources}>
      <div>
        <p className={s.heading}>Herramientas</p>
        {utilities.map((item) => (
          <ResourceRow key={item.href} item={item} />
        ))}
      </div>
      <div className={s.library}>
        {insights.length > 0 && (
          <>
            <p className={s.heading}>Datos y empleo</p>
            {insights.map((item) => (
              <ResourceRow key={item.href} item={item} />
            ))}
          </>
        )}
        <Link className={s.shelf} href={guidesHref} prefetch={false}>
          <Books />
          <span>
            <strong>Guías prácticas</strong>
            <small>
              Explorar biblioteca <ArrowRight size={14} aria-hidden />
            </small>
          </span>
        </Link>
      </div>
    </div>
  );
}

function Guides({ href }: { href: string }) {
  return (
    <>
      <div className={s.guides}>
        <div>
          <p className={s.heading}>Tutoriales paso a paso</p>
          {tutorials.map(([tool, title, slug]) => (
            <Link className={s.row} href={"/guias/" + slug} key={slug} prefetch={false}>
              <span className={s.logo}>
                {tool === "notebook" ? (
                  <NotebookText size={21} aria-hidden />
                ) : (
                  <SymbolMark slug={tool} id={"nav-mark-" + tool} />
                )}
              </span>
              <strong>{title}</strong>
              <ArrowUpRight className={s.hint} size={16} aria-hidden />
            </Link>
          ))}
        </div>
        <Link
          className={s.feature}
          href="/guias/como-usar-claude-para-analisis-de-datos"
          prefetch={false}
        >
          <Books />
          <span>
            <small>Guía destacada</small>
            <strong>Analiza tus datos con Claude</strong>
          </span>
          <ArrowUpRight aria-hidden size={19} />
        </Link>
      </div>
      <div className={s.footer}>
        <Link href={href} prefetch={false}>
          <BookOpen size={16} aria-hidden />
          Ver todas las guías <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </>
  );
}

const extraMarks: Record<string, [typeof Database, string]> = {
  access: [Database, "#b32248"],
  "analisis-de-datos": [ChartNoAxesCombined, "#146fc4"],
  "analitica-mineria": [Pickaxe, "#a56320"],
  "mercado-financiero": [ChartCandlestick, "#128567"],
  "ia-productividad": [Sparkles, "#9043bd"],
  copilot: [Layers, "#267bc4"],
  "power-automate": [Workflow, "#315eee"],
  "machine-learning": [BrainCircuit, "#4d50b9"],
};

function CourseIcon({ slug }: { slug: string }) {
  const [Icon, color] = extraMarks[slug] ?? [];
  return (
    <span className={s.logo}>
      {Icon ? (
        <Icon color={color} strokeWidth={1.9} aria-hidden />
      ) : (
        <SymbolMark slug={slug} id={"nav-course-" + slug} />
      )}
    </span>
  );
}

function Courses({ pais, giftLabel }: PanelProps) {
  return (
    <>
      <div className={s.courses}>
        {NAV_COURSE_GROUPS.map((group) => (
          <div key={group.id}>
            <p className={s.heading}>{group.id === "ia" ? "IA y automatización" : group.label}</p>
            {group.items.map((course) => (
              <Link
                className={s.row}
                key={course.slug}
                href={rutaLocal(pais, "/cursos/" + course.slug)}
                prefetch={false}
              >
                <CourseIcon slug={course.slug} />
                <strong>
                  {course.slug === "mercado-financiero" ? "Mercado financiero" : course.title}
                </strong>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className={s.footer}>
        <Link href={rutaLocal(pais, "/cursos")} prefetch={false}>
          Ver todos los cursos <ArrowRight size={16} aria-hidden />
        </Link>
        {giftLabel && (
          <Link href="/regalo" className={s.gift}>
            <Gift size={15} aria-hidden />
            {giftLabel}
          </Link>
        )}
      </div>
    </>
  );
}

export default function NavPanel({ panel, ...props }: PanelProps & { panel: PanelName }) {
  if (panel === "cursos") return <Courses {...props} />;
  if (panel === "guias") return <Guides href={props.guidesHref} />;
  return <Resources {...props} />;
}
