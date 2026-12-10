"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { Course } from "@/lib/data/courses";
import {
  getSyllabusLevel,
  type CourseSyllabusData,
  type SyllabusLevelContent,
} from "@/lib/data/syllabuses/types";
import { ISO_CHILE, normalizarPais } from "@/config/paises";
import { rutaLocal } from "@/lib/paises/rutas";

const INTERNAL_ROUTE_RE =
  /(\/(?:[a-z]{2}\/)?cursos\/[a-z0-9-]+(?:\?para=empresas|#empresas)|\/(?:[a-z]{2}\/)?cursos\/[a-z0-9-]+|\/(?:[a-z]{2}\/)?empresas|\/(?:[a-z]{2}\/)?cursos|\/power-bi-mineria-chile)/g;

function labelForInternalRoute(route: string): string {
  if (route.includes("?para=empresas") || route.includes("#empresas")) return "cotizar para empresas";
  if (route === "/power-bi-mineria-chile") return "Power BI para minería en Chile";
  if (/^\/(?:[a-z]{2}\/)?empresas$/.test(route)) return "capacitación para empresas";
  if (/^\/(?:[a-z]{2}\/)?cursos$/.test(route)) return "catálogo de cursos";
  if (/^\/(?:[a-z]{2}\/)?cursos\/[a-z0-9-]+$/.test(route)) return "la ficha del curso";
  return route;
}

function hrefForInternalRoute(route: string, pais?: string): string {
  const cleanRoute = route.replace(/\?para=empresas$/, "#empresas");
  if (cleanRoute === "/power-bi-mineria-chile") return cleanRoute;
  if (/^\/[a-z]{2}\//.test(cleanRoute)) return cleanRoute;
  if (!pais || normalizarPais(pais) === ISO_CHILE) return cleanRoute;
  return rutaLocal(pais, cleanRoute);
}

export function renderInternalLinks(text: string, pais?: string) {
  const parts = text.split(INTERNAL_ROUTE_RE);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return (
        <Link
          key={`${part}-${i}`}
          href={hrefForInternalRoute(part, pais)}
          className="font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:text-mute"
        >
          {labelForInternalRoute(part)}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function CourseAudienceAndResults({
  course,
  syllabus,
  selectedLevel,
  results,
  levelLabel,
  showLadderNote = true,
  levelContent,
  seoAudience,
}: {
  course: Course;
  syllabus: CourseSyllabusData;
  selectedLevel: number;
  results: string[];
  levelLabel?: string;
  showLadderNote?: boolean;
  levelContent?: SyllabusLevelContent;
  seoAudience?: string;
}) {
  const level = levelContent ?? getSyllabusLevel(syllabus, selectedLevel);
  const levelText = level.intro || level.audience;
  const programText =
    syllabus.audience && syllabus.audience !== levelText
      ? syllabus.audience
      : !levelText
        ? seoAudience ||
          (course.description && course.description !== course.shortDescription ? course.description : "")
        : "";
  if (!levelText && !programText && !syllabus.audienceNote && results.length === 0) return null;

  return (
    <>
      {levelText || programText ? (
        <div className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Para quién</h2>
          {levelContent || syllabus.levels.length > 1 ? (
            <p className="mt-3 text-sm font-semibold text-ink">
              {levelLabel || level.label}
              {level.shortLabel ? ` · ${level.shortLabel}` : ""}
            </p>
          ) : null}
          {levelText ? <p className="mt-4 max-w-[40rem] text-base leading-relaxed text-mute">{levelText}</p> : null}
          {programText ? <p className="mt-4 max-w-[40rem] text-base leading-relaxed text-mute">{programText}</p> : null}
          {showLadderNote && syllabus.audienceNote ? (
            <p className="mt-3 max-w-[40rem] text-sm leading-relaxed text-mute">{syllabus.audienceNote}</p>
          ) : null}
        </div>
      ) : null}
      {results.length > 0 ? (
        <div className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">En este nivel</h2>
          <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
            {results.map((item) => {
              const notebookTarget = "Gemini Notebook (NotebookLM)";
              const linkNotebook = course.slug === "gemini" && item.includes(notebookTarget);
              const [before, after] = linkNotebook ? item.split(notebookTarget) : [item, ""];
              return (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                  <Check size={16} className="mt-0.5 shrink-0" strokeWidth={2.2} />
                  {linkNotebook ? (
                    <span>
                      {before}
                      <Link
                        href="/guias/notebooklm-que-es-y-como-usarlo"
                        className="underline decoration-line-strong underline-offset-4 hover:text-mute"
                      >
                        {notebookTarget}
                      </Link>
                      {after}
                    </span>
                  ) : (
                    item
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </>
  );
}
