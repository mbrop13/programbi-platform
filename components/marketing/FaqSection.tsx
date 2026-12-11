import { homeFaqs } from "@/lib/data/site";
import { CONTENEDOR, LineaSeccion } from "@/components/marketing/home/estilo";

type Faq = { q: string; a: string };

export default function FaqSection({
  faqs = homeFaqs,
  titulo = "Preguntas frecuentes",
}: {
  faqs?: readonly Faq[];
  titulo?: string;
}) {
  return (
    <section id="faq" className="cv-auto py-16 lg:py-24">
      <div className={CONTENEDOR}>
        <LineaSeccion className="mb-6" />
        {/* En escritorio el título queda fijo a la izquierda mientras se leen las respuestas. */}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-[13px] font-medium text-mute">Dudas</p>
              <h2 className="mt-3 max-w-[16ch] text-balance text-[28px] leading-[1.12] font-[540] tracking-[-0.025em] text-ink sm:text-[34px]">
                {titulo}
              </h2>
            </div>
          </div>
          <div className="divide-y divide-hc-line border-y border-hc-line lg:col-span-8">
            {faqs.map((item) => (
              <details key={item.q} className="faq group">
                <summary className="flex min-h-[64px] cursor-pointer items-center justify-between gap-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                  <span className="text-[17px] leading-snug font-[540] tracking-[-0.01em] text-ink sm:text-lg">
                    {item.q}
                  </span>
                  <span
                    aria-hidden
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-hc-card text-lg leading-none text-ink transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                  >
                    +
                  </span>
                </summary>
                <p className="-mt-1 max-w-[62ch] pb-6 text-[15px] leading-[1.65] text-ink/70">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
