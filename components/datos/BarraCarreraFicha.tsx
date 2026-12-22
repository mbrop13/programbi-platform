"use client";

import { useRouter } from "next/navigation";
import { BuscadorCarreras } from "@/components/datos/BuscadorCarreras";
import s from "@/components/datos/vivo/Ficha.module.css";

/**
 * Barra superior de la ficha de carrera: buscador para saltar a otra carrera y
 * botón «Comparar» que abre el mismo buscador y lleva al comparador con la
 * carrera actual más la elegida.
 */
export function BarraCarreraFicha({ slugActual }: { slugActual: string }) {
  const router = useRouter();

  return (
    <div className={s.otraCarrera}>
      <div>
      <BuscadorCarreras
        placeholder="Busca otra carrera (ej. medicina, informática, tens)…"
      />
      </div>
      <BuscadorCarreras
        variante="boton"
        atajos={false}
        botonClassName={s.botonComparar}
        onSelect={(entry) => {
          if (entry.slug === slugActual) return;
          router.push(`/datos/carreras/comparar?c=${encodeURIComponent(`${slugActual},${entry.slug}`)}`);
        }}
      >
        Comparar con otra carrera
      </BuscadorCarreras>
    </div>
  );
}
