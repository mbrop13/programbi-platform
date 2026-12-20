import Link from "next/link";
import { ArrowRight, Check, Gift } from "lucide-react";
import { CAMPANA_REGALOS_CONFIG, campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { stats } from "./Metrics";
import { SymbolMark } from "./public/SymbolMark";
import desktop from "./public/Desktop.module.css";
import s from "./public/Home.module.css";
import { PAGE_SEO } from "@/lib/seo/money";
import { getPais } from "@/config/paises";
import type { ContenidoPais } from "@/lib/data/contenido-paises/tipos";
import { localizarMercado } from "@/lib/paises/precios";
import { rutaLocal } from "@/lib/paises/rutas";

/** Próxima cohorte con fecha real; la arma la página desde los horarios activos. */
export type ProximoInicio = { fecha: string; curso: string; href: string };

/** Cada punto sale de la FAQ de la home: no prometer nada que no esté ahí. */
const BENEFICIOS = [
  "Desde cero",
  "Cada clase queda grabada",
  "Certificado digital",
] as const;

// Los tres primeros se ven al inicio. Los demás entran en orden, una línea por turno.
const tools = ["power-bi", "claude", "excel", "python", "sql-server"];

function Reel({ start }: { start: number }) {
  return (
    <span aria-hidden className={s.reel}>
      {tools.map((_, i) => (
        <span key={i}>
          <SymbolMark slug={tools[(start + i * 3) % tools.length]} id={`tool-${start}-${i}`} />
        </span>
      ))}
    </span>
  );
}

// El titular y el énfasis de escritorio siguen viniendo del mercado activo.
function title(h1: string, nombre: string) {
  const prefix = "Cursos de análisis de datos en vivo ";
  if (!h1.startsWith(prefix) || !h1.endsWith(nombre)) return h1;
  return (
    <>
      <span className={s.line}><span className={s.lead}>Cursos</span> <Reel start={0} /><span className={s.tail}>de</span></span>{" "}
      <span className={s.line}><span className={s.lead}>análisis</span> <Reel start={1} /><br className={s.wrap} /><span className={s.tail}>de datos</span></span>{" "}
      <span className={s.line}><span className={s.live}>en vivo</span> <Reel start={2} /></span>{" "}
      <span className={s.line} data-long={nombre.length > 12 || undefined}>{h1.slice(prefix.length, -nombre.length)}<em className="italic font-semibold">{nombre}</em><span aria-hidden className={s.stop} /></span>
    </>
  );
}

export default function HeroSection({ pais, contenido, proximo }: {
  pais: string;
  contenido: ContenidoPais | null;
  proximo: ProximoInicio | null;
}) {
  const nombre = getPais(pais).nombre;
  const h1 = contenido?.hero.h1 ?? localizarMercado(PAGE_SEO.home.h1, pais);

  return (
    <section id="inicio">
      <div className="mx-auto max-w-[1440px]">
        <div className="min-w-0" data-hero-copy="">
          {proximo ? (
            <Link
              href={proximo.href}
              className="mb-5 inline-flex min-h-[44px] max-w-full items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] font-medium text-text-secondary no-underline transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b63c5]"
            >
              <span className="size-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
              <span className="truncate">
                <span className="font-semibold text-text-primary tabular-nums">
                  Próximo inicio: {proximo.fecha}
                </span>
                {" · "}
                {proximo.curso}
              </span>
            </Link>
          ) : (
            <p className="mb-5 inline-flex min-h-[40px] items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] font-medium text-text-secondary">
              <span className="size-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
              <span className="font-semibold text-text-primary">Inscripciones abiertas</span>
            </p>
          )}

          <h1>{title(h1, nombre)}</h1>
          <div className={`${s.intro} ${desktop.surface}`}>
            <p>Aprende Power BI, SQL y Python por Zoom con profesionales de banca, retail y minería.</p>
            <div>
              <Link href={rutaLocal(pais, "/cursos")}>Ver cursos</Link>
              <a href="#ejemplos">Ver ejemplos <ArrowRight size={18} strokeWidth={2.3} aria-hidden /></a>
            </div>
          </div>
          {contenido && <p className="text-xs font-medium text-text-muted">{contenido.hero.nota}</p>}
          {campanaRegalosActiva() ? (
            <Link
              href="/regalo"
              className="mt-3.5 inline-flex min-h-[40px] max-w-full items-center gap-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-xs font-semibold text-[#0B63C5] no-underline transition-colors hover:bg-[#E0F2FE]"
            >
              <Gift size={14} className="shrink-0" aria-hidden />
              <span>
                Especial Navidad: +{CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% extra al regalar un curso + cupón {CAMPANA_REGALOS_CONFIG.cuponCompradorPct}% para ti · {CAMPANA_REGALOS_CONFIG.finTextoCorto} →
              </span>
            </Link>
          ) : null}
        </div>

        <div className={s.proof}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-text-primary lg:mt-6">
            {BENEFICIOS.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-text-primary text-surface">
                  <Check size={11} strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <dl className="mt-6 grid max-w-[34rem] grid-cols-3 border-t border-border pt-6 lg:mt-8">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`flex flex-col-reverse ${i > 0 ? "border-l border-border pl-4 sm:pl-6" : "pr-2"}`}
              >
                <dt className="mt-1 text-xs leading-snug text-text-secondary">{s.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-text-primary tabular-nums sm:text-3xl">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
