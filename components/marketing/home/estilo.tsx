import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Contenedor común de la home: mismo ancho y márgenes en todas las secciones. */
export const CONTENEDOR = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

/** Botón principal: píldora de tinta. Alto 44 px para el dedo en móvil. */
export const BOTON_PRIMARIO =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium tracking-[-0.01em] text-white no-underline transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** Botón secundario: transparente con un anillo fino interior. */
export const BOTON_SECUNDARIO =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-transparent px-5 text-[15px] font-medium tracking-[-0.01em] text-ink no-underline shadow-[inset_0_0_0_1px_rgb(10_10_10/0.14)] transition-colors hover:bg-ink/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * Línea de inicio de sección: 1 px a todo el ancho con los primeros 8 px en
 * tinta. Marca dónde empieza cada bloque sin agregar ruido.
 */
export function LineaSeccion({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative h-px w-full bg-hc-line", className)}>
      <span className="absolute top-0 left-0 h-px w-2 bg-ink" />
    </div>
  );
}

/**
 * Encabezado de sección de la home: línea, etiqueta, título y bajada.
 * `accion` va a la derecha en escritorio (un enlace o botón del bloque).
 */
export function EncabezadoSeccion({
  etiqueta,
  titulo,
  bajada,
  accion,
  id,
  grande = false,
  className,
}: {
  etiqueta: string;
  titulo: ReactNode;
  bajada?: ReactNode;
  accion?: ReactNode;
  id?: string;
  grande?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <LineaSeccion className="mb-6" />
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-mute">{etiqueta}</p>
          <h2
            id={id}
            className={cn(
              "mt-3 max-w-[24ch] text-balance font-[540] tracking-[-0.025em] text-ink",
              grande
                ? "text-[32px] leading-[1.06] sm:text-[44px] lg:text-[52px]"
                : "text-[28px] leading-[1.12] sm:text-[34px]",
            )}
          >
            {titulo}
          </h2>
          {bajada ? (
            <p className="mt-4 max-w-[58ch] text-pretty text-[15px] leading-[1.6] text-mute">{bajada}</p>
          ) : null}
        </div>
        {accion ? <div className="shrink-0">{accion}</div> : null}
      </div>
    </div>
  );
}
