import Link from "next/link";
import { Bookmark, ChartNoAxesCombined, Clock3, Sparkles } from "lucide-react";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import type { TarjetaGuia } from "@/lib/guias/hub";
import s from "./GuiasHub.module.css";

export const PORTADAS = [
  { slug: "como-usar-claude-para-analisis-de-datos", titulo: "Claude para analizar datos" },
  { slug: "prompts-para-excel", titulo: "Prompts para Excel" },
  { slug: "dashboard-de-ventas-en-power-bi-paso-a-paso", titulo: "Dashboards en Power BI" },
  { slug: "notebooklm-que-es-y-como-usarlo", titulo: "NotebookLM paso a paso" },
  { slug: "automatizar-excel-con-python", titulo: "Excel con Python" },
  { slug: "consultas-sql-ejemplos", titulo: "Consultas en SQL" },
];

export function MarcaCurso({ curso, id }: { curso: string; id: string }) {
  if (["power-bi", "claude", "excel", "sql-server", "python"].includes(curso)) {
    return <SymbolMark slug={curso} id={id} />;
  }
  return curso === "ia-productividad" || curso === "copilot" ? (
    <Sparkles size={20} aria-hidden />
  ) : (
    <ChartNoAxesCombined size={20} aria-hidden />
  );
}

export function nombreCorto(curso: string, nombre: string) {
  const nombres: Record<string, string> = {
    "ia-productividad": "IA",
    "analisis-de-datos": "Análisis de datos",
    "sql-server": "SQL",
    "mercado-financiero": "Mercado financiero",
    python: "Python",
    "power-automate": "Power Automate",
    copilot: "Copilot",
    "analitica-mineria": "Minería",
  };
  return nombres[curso] ?? nombre;
}

// Las ilustraciones se imprimen en la tapa. No hace falta descargar una imagen por cada libro.
function Ilustracion({ modelo }: { modelo: number }) {
  const serie = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg viewBox="0 0 180 134" fill="currentColor" className={s.art} aria-hidden>
      {modelo === 0 &&
        Array.from({ length: 24 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 15} 100 97)`} d="M96 83 91 -1 112 -1 104 83Z" />
        ))}
      {modelo === 1 &&
        serie.slice(0, 8).map((i) => (
          <g key={i} transform={`translate(${i * 26 - 18} ${[73, 54, 35, 16, 33, 50, 67, 84][i]})`}>
            <path d="M0 0 26 -16V136H0Z" opacity={0.36 + i * 0.085} />
            <path d="M0 40 26 24V136H0Z" fill="#00613f" />
            <path d="M0 80 26 64V136H0Z" fill="#38cf8e" />
          </g>
        ))}
      {modelo === 2 &&
        serie
          .slice(0, 7)
          .map((i) => (
            <rect
              key={i}
              x={i * 28 - 6}
              y={104 - i * 16}
              width="37"
              height="145"
              rx="4"
              opacity={0.25 + i * 0.12}
            />
          ))}
      {modelo === 3 &&
        serie.map((i) => (
          <circle
            key={i}
            cx="112"
            cy="87"
            r={i * 7.3}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.6"
          />
        ))}
      {modelo === 4 &&
        serie.map((i) => (
          <path
            key={i}
            d={`M-6 ${20 + i * 7}Q42 ${85 + i * 8} 85 ${46 + i * 8}T190 ${40 + i * 8}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
        ))}
      {modelo === 5 &&
        serie
          .slice(0, 8)
          .map((i) => (
            <ellipse
              key={i}
              cx="90"
              cy={37 + i * 15}
              rx="72"
              ry="24"
              fill="currentColor"
              stroke="#172648"
              strokeWidth="2"
            />
          ))}
    </svg>
  );
}

function Portada({ guia, numero }: { guia: TarjetaGuia; numero: number }) {
  const slug = guia.path.split("/").pop();
  const modelo = numero % PORTADAS.length;
  const titulo = PORTADAS.find((p) => p.slug === slug)?.titulo ?? nombreCorto(guia.course, guia.courseName);
  return (
    <div className={s.stage} data-modelo={modelo} aria-hidden>
      <div className={s.book}>
        <div className={s.cover}>
          <div className={s.edition}>
            <span>ProgramBI</span>
            <span>Nº {String(numero + 1).padStart(2, "0")}</span>
          </div>
          <div className={s.bookTitle}>{titulo}</div>
          <Ilustracion modelo={modelo} />
        </div>
      </div>
    </div>
  );
}

type Props = {
  guia: TarjetaGuia;
  numero?: number;
  guardada: boolean;
  guardar: (path: string) => void;
};

export default function GuiaCard({ guia, numero, guardada, guardar }: Props) {
  const destacada = numero !== undefined;
  return (
    <article className={destacada ? s.feature : s.item}>
      <Link href={guia.path} prefetch={false}>
        {destacada && <Portada guia={guia} numero={numero} />}
        <div className={s.meta}>
          <span>{nombreCorto(guia.course, guia.courseName)}</span>
          {guia.readingMinutes ? (
            <span>
              <Clock3 size={13} aria-hidden />
              {guia.readingMinutes} min
            </span>
          ) : null}
          {!destacada && <span>{guia.countryName}</span>}
          {!destacada && guia.nivel && <span>{guia.nivel}</span>}
        </div>
        <h3>{guia.h1}</h3>
        {!destacada && <p>{guia.description}</p>}
      </Link>
      <button
        className={s.save}
        type="button"
        aria-pressed={guardada}
        onClick={() => guardar(guia.path)}
        aria-label={`${guardada ? "Quitar de guardadas" : "Guardar"} · ${guia.h1}`}
      >
        <Bookmark size={19} strokeWidth={1.8} fill={guardada ? "currentColor" : "none"} aria-hidden />
      </button>
    </article>
  );
}
