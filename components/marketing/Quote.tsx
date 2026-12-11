import { TESTIMONIOS_PUBLICADOS, testimonials } from "@/lib/data/testimonials";
import { CONTENEDOR, EncabezadoSeccion } from "@/components/marketing/home/estilo";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((part) => !["de", "del", "la", "las", "los", "y"].includes(part.toLowerCase()))
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function Quote() {
  // Kill-switch compartido: si los testimonios están apagados, la home no
  // muestra el carrusel. Los datos quedan en lib/data/testimonials.ts.
  if (!TESTIMONIOS_PUBLICADOS) return null;

  const featured = testimonials.find((t) => t.name === "Jorge Kaisarieh") ?? testimonials[0];
  const loop = [...testimonials, ...testimonials];

  return (
    <section className="cv-auto py-16 lg:py-24">
      <div className={CONTENEDOR}>
        <EncabezadoSeccion
          etiqueta="Alumnos"
          titulo="Lo que dicen nuestros alumnos"
          grande
          bajada="Historias reales de profesionales que transformaron su carrera con ProgramBI."
        />

        <blockquote className="mt-12 max-w-[880px] lg:mt-16">
          <p className="text-balance text-[28px] leading-[1.18] font-[500] tracking-[-0.025em] text-ink sm:text-[36px] lg:text-[44px]">
            “{featured.message}”
          </p>
          <footer className="mt-6 flex items-center gap-3 text-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-hc-card text-[11px] font-semibold text-ink">
              {initials(featured.name)}
            </span>
            <span>
              <span className="block font-medium text-ink">{featured.name}</span>
              <span className="block text-[13px] text-mute">{featured.role}</span>
            </span>
          </footer>
        </blockquote>
      </div>

      <div className="mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="logo-track gap-4 px-4" style={{ animationDuration: "90s" }}>
          {loop.map((t, i) => (
            <article
              key={`${t.name}-${i}`}
              aria-hidden={i >= testimonials.length ? true : undefined}
              className="flex w-[300px] shrink-0 flex-col rounded-[28px] bg-hc-card p-6 sm:w-[360px]"
            >
              <p className="line-clamp-5 text-[14.5px] leading-[1.55] text-ink/75">“{t.message}”</p>
              <div className="mt-auto flex items-center gap-3 pt-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-hc-bg text-[11px] font-semibold text-ink">
                  {initials(t.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{t.name}</p>
                  <p className="truncate text-[12px] text-mute">{t.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
