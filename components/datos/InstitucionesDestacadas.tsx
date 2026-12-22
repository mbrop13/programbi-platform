"use client";

import type { MouseEvent } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TarjetaInstitucion, type TarjetaInstitucionDatos } from "@/components/datos/TarjetaInstitucion";
import { TitularDoble } from "./vivo/Vivo";
import s from "./vivo/CarrerasHub.module.css";

const GRUPOS: { id: "U" | "IP" | "CFT"; label: string }[] = [
  { id: "U", label: "Universidades" },
  { id: "IP", label: "Institutos (IP)" },
  { id: "CFT", label: "Técnicos (CFT)" },
];

/** Avanza o retrocede casi una pantalla del carrusel que está junto al botón. */
function mover(e: MouseEvent<HTMLButtonElement>, sentido: 1 | -1) {
  const carril = e.currentTarget.parentElement?.parentElement?.querySelector("ul");
  carril?.scrollBy({ left: sentido * carril.clientWidth * 0.85 });
}

export function InstitucionesDestacadas({
  instituciones,
}: {
  instituciones: readonly TarjetaInstitucionDatos[];
}) {
  return (
    <>
      <TitularDoble id="instituciones-destacadas-titulo" gris="las instituciones">
        Conoce
      </TitularDoble>
      <p className={s.bajada}>
        Qué carreras imparte cada una, en qué sedes, cuánto cuesta y cuántos años de acreditación
        tiene, según el Buscador de Carreras 2026 del SIES.
      </p>

      <Tabs defaultValue="U" className="mt-6 flex flex-col gap-4">
        <TabsList className={s.tabs} aria-label="Tipo de institución">
          {GRUPOS.map((g) => (
            <TabsTrigger key={g.id} value={g.id} className={s.tab}>
              {g.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {GRUPOS.map((g) => {
          const lista = instituciones.filter((i) => i.tipo === g.id);
          return (
            <TabsContent key={g.id} value={g.id} keepMounted className="mt-0 min-w-0 data-[hidden]:hidden">
              <ul className={s.carril}>
                {lista.map((inst) => (
                  <li key={inst.key}>
                    <TarjetaInstitucion inst={inst} />
                  </li>
                ))}
              </ul>
              <div className={s.flechas}>
                <button type="button" onClick={(e) => mover(e, -1)} aria-label={`Anteriores: ${g.label}`}>
                  <ArrowLeft className="size-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={(e) => mover(e, 1)} aria-label={`Siguientes: ${g.label}`}>
                  <ArrowRight className="size-5" aria-hidden="true" />
                </button>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>

      <Link href="/datos/carreras/instituciones" className={s.enlace}>
        Ver todas las instituciones destacadas
      </Link>
    </>
  );
}
