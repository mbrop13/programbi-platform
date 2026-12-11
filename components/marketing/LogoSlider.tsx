import Image from "next/image";
import { cn } from "@/lib/utils";
import { logos } from "@/lib/data/site";

/**
 * className permite sobreescribir el fondo/bordes por página (p. ej. fondo canvas).
 * `monocromo` deja los logos en gris (home estilo claro): la franja acompaña sin competir.
 */
export default function LogoSlider({
  className,
  monocromo = false,
}: {
  className?: string;
  monocromo?: boolean;
}) {
  const loop = [...logos, ...logos];

  return (
    <section
      id="empresas-logos"
      className={cn("border-y border-line bg-wash/40 py-8 lg:py-10", className)}
    >
      <p
        className={cn(
          "mx-auto mb-5 max-w-[1400px] px-4 text-center sm:px-6 lg:px-8",
          monocromo
            ? "text-[13px] font-medium text-mute"
            : "text-xs font-semibold uppercase tracking-[0.16em] text-mute",
        )}
      >
        Empresas que hemos capacitado
      </p>
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="logo-track">
          {loop.map((logo, i) => (
            <div
              key={`${logo.name}-${i}`}
              className="flex h-14 w-44 shrink-0 items-center justify-center px-6 lg:h-16 lg:w-52"
            >
              <Image
                src={logo.src}
                alt={logo.name}
                width={160}
                height={48}
                sizes="(max-width: 1024px) 128px, 160px"
                fetchPriority="low"
                style={logo.zoom ? { scale: String(logo.zoom) } : undefined}
                className={cn(
                  "max-h-8 w-auto object-contain lg:max-h-10",
                  monocromo && "opacity-60 grayscale",
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
