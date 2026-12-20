"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  HERRAMIENTAS_FILTROS,
  type HerramientaFiltro,
  type ToolItem,
} from "@/lib/data/herramientas";

export function HerramientasHubGrid({ tools }: { tools: readonly ToolItem[] }) {
  const [filtro, setFiltro] = useState<HerramientaFiltro>("Todos");

  const visible = useMemo(() => {
    if (filtro === "Todos") return tools;
    return tools.filter((t) => t.tags.includes(filtro));
  }, [tools, filtro]);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filtrar herramientas por categoría"
        className="flex flex-wrap gap-2"
      >
        {HERRAMIENTAS_FILTROS.map((item) => {
          const active = filtro === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setFiltro(item)}
              className={
                active
                  ? "cursor-pointer rounded-lg border border-ink bg-ink px-3.5 py-1.5 text-sm font-medium text-white"
                  : "cursor-pointer rounded-lg border border-line-strong bg-paper px-3.5 py-1.5 text-sm font-medium text-mute transition-colors hover:bg-wash hover:text-ink"
              }
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            onClick={() =>
              trackEvent("click_herramienta_card", {
                herramienta: tool.slug,
                page_path: "/herramientas",
              })
            }
            className="group block no-underline"
          >
            <article className="flex h-full flex-col justify-between rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-ink/30">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                    {tool.category}
                  </p>
                  {tool.nueva ? (
                    <span className="rounded-md border border-line-strong bg-wash px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink">
                      Nueva
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2.5 text-lg font-semibold leading-snug tracking-tight text-ink group-hover:underline">
                  {tool.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-mute">{tool.description}</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                <span>{tool.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
