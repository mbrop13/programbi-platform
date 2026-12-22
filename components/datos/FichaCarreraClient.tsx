"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronUp, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { CurvaIngresos } from "@/components/datos/CurvaIngresos";
import { FichaCifras } from "@/components/datos/vivo/FichaCifras";
import s from "@/components/datos/vivo/Ficha.module.css";
import { MiniCalculadoraRetorno } from "@/components/datos/MiniCalculadoraRetorno";
import { Percentiles } from "@/components/datos/Percentiles";
import { PerfilEstudiantes } from "@/components/datos/PerfilEstudiantes";
import { TablaInstituciones } from "@/components/datos/TablaInstituciones";
import { trackEventOnce } from "@/lib/analytics/marketing";
import {
  TIPO_ETIQUETAS,
  TIPO_ORDEN,
  type CarreraRecord,
  type InstitucionCarrera,
  type ProgramaCarrera,
  type TipoIesKey,
} from "@/lib/datos/carreras-tipos";
import {
  mesCorto,
} from "@/lib/datos/formato";
import { ajustarPorIpc, getIpcSeries, getUltimoIpc } from "@/lib/datos/ipc";

const EvolucionYoY = dynamic(
  () => import("@/components/datos/EvolucionYoY").then((m) => m.EvolucionYoY),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[360px] w-full rounded-xl" />,
  }
);

const HistogramaAranceles = dynamic(
  () =>
    import("@/components/datos/HistogramaAranceles").then(
      (m) => m.HistogramaAranceles
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[380px] w-full rounded-xl" />,
  }
);

const MeAlcanza = dynamic(
  () => import("@/components/datos/MeAlcanza").then((m) => m.MeAlcanza),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[380px] w-full rounded-xl" />,
  }
);

function GraficoEnVista({
  children,
  altura,
}: {
  children: ReactNode;
  altura: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof window.IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {visible ? children : <Skeleton className={`w-full rounded-xl ${altura}`} />}
    </div>
  );
}

interface FichaCarreraClientProps {
  carrera: CarreraRecord;
  tipoInicial: TipoIesKey;
  instituciones: InstitucionCarrera[];
  programas: ProgramaCarrera[];
  edicion: string;
  ctaSueldo?: ReactNode;
  /** Fotos de campus del tipo inicial; van junto a la tabla de instituciones. */
  fotos?: ReactNode;
}

export function FichaCarreraClient({
  carrera,
  tipoInicial,
  instituciones,
  programas,
  edicion,
  ctaSueldo,
  fotos,
}: FichaCarreraClientProps) {
  const tiposDisponibles = useMemo(
    () => TIPO_ORDEN.filter((k) => Boolean(carrera.tipos[k])),
    [carrera]
  );

  const [tipoActivo, setTipoActivo] = useState<TipoIesKey>(tipoInicial);
  const [modoPesos, setModoPesos] = useState<"sep2026" | "hoy">("sep2026");

  useEffect(() => {
    const syncFromUrl = () => {
      const hashMatch = window.location.hash.match(/^#tipo-(u|ip|cft)$/i);
      const hashTipo = hashMatch?.[1]?.toLowerCase();
      if (
        (hashTipo === "u" || hashTipo === "ip" || hashTipo === "cft") &&
        tiposDisponibles.includes(hashTipo)
      ) {
        setTipoActivo(hashTipo);
        return;
      }
      const tParam = new URLSearchParams(window.location.search).get("tipo");
      if (
        (tParam === "u" || tParam === "ip" || tParam === "cft") &&
        tiposDisponibles.includes(tParam)
      ) {
        setTipoActivo(tParam);
      }
    };
    const timer = window.setTimeout(syncFromUrl, 0);
    window.addEventListener("hashchange", syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", syncFromUrl);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [tiposDisponibles]);

  useEffect(() => {
    trackEventOnce(`datos_view_ficha_${carrera.slug}`, "datos_view", {
      seccion: "carreras",
      pagina: "ficha",
      slug: carrera.slug,
      edicion,
    });
  }, [carrera.slug, edicion]);

  const ipcSerie = getIpcSeries();
  const ultimoIpc = getUltimoIpc();
  const ajusteIpc = useMemo(
    () => ajustarPorIpc(1_000_000, "2026-09", ultimoIpc.m, ipcSerie),
    [ipcSerie, ultimoIpc.m]
  );

  const factorIpc = modoPesos === "hoy" && ajusteIpc ? ajusteIpc.factor : 1;
  const etiquetaPesos =
    modoPesos === "hoy" && ajusteIpc
      ? `pesos de ${mesCorto(ajusteIpc.mesHasta)} (IPC)`
      : "pesos de sep-2026";

  const data = carrera.tipos[tipoActivo] ?? carrera.tipos[tipoInicial];
  const oferta = data?.oferta ?? carrera.oferta;

  const institucionesTipo = useMemo(
    () => instituciones.filter((i) => i.tipo === tipoActivo),
    [instituciones, tipoActivo]
  );

  const programasTipo = useMemo(() => {
    const porTipo = programas.filter((p) => p.tipo === tipoActivo);
    return porTipo.length > 0 ? porTipo : programas;
  }, [programas, tipoActivo]);

  if (!data) return null;

  const esc = (v: number | null) => (v !== null ? Math.round(v * factorIpc) : null);

  const ing4 = esc(data.ing[3]);
  const ing1 = esc(data.ing[0]);

  return (
    <div className={s.pila}>
      <div>
        <div className={s.controles}>
          {tiposDisponibles.length > 1 ? (
            <div role="group" aria-label="Tipo de institución" className={s.segmentos}>
              {tiposDisponibles.map((t) => (
                <button key={t} type="button" aria-pressed={tipoActivo === t} onClick={() => setTipoActivo(t)}>
                  {TIPO_ETIQUETAS[t].plural}
                </button>
              ))}
            </div>
          ) : (
            <span className={s.tipoUnico}>{TIPO_ETIQUETAS[tipoActivo].plural}</span>
          )}

          <div role="group" aria-label="Moneda de los ingresos" className={s.segmentos}>
            <button type="button" onClick={() => setModoPesos("sep2026")} aria-pressed={modoPesos === "sep2026"}>
              Pesos sep-2026
            </button>
            <button type="button" onClick={() => setModoPesos("hoy")} aria-pressed={modoPesos === "hoy"}>
              Pesos de hoy (IPC)
            </button>
          </div>
        </div>

        <FichaCifras
          ing1={ing1}
          ing4={ing4}
          etiquetaPesos={etiquetaPesos}
          yoy={data.variacion.yoy_23_24}
          emp1={data.emp1}
          emp2={data.emp2}
          durReal={data.dur_real}
          durFormal={data.dur_formal}
          arancel={oferta?.arancel ?? null}
          programas={oferta?.programas ?? null}
          instituciones={oferta?.instituciones ?? null}
        />
      </div>

      {/* Curva de ingresos + Percentiles */}
      <div className={s.par}>
        <CurvaIngresos
          ing={data.ing}
          factorIpc={factorIpc}
          etiquetaPesos={etiquetaPesos}
          carreraSlug={carrera.slug}
          carreraNombre={carrera.nombre}
          tipoCorto={TIPO_ETIQUETAS[tipoActivo].corto}
          edicion={edicion}
        />
        <Percentiles
          pct={data.pct}
          factorIpc={factorIpc}
          etiquetaPesos={etiquetaPesos}
          carreraSlug={carrera.slug}
          carreraNombre={carrera.nombre}
          tipoCorto={TIPO_ETIQUETAS[tipoActivo].corto}
          edicion={edicion}
        />
      </div>

      {ctaSueldo}

      {/* Evolución histórica */}
      <GraficoEnVista altura="h-[360px]">
        <EvolucionYoY
          evolIng4={data.evol_ing4}
          evolEmp1={data.evol_emp1}
          evolEmp2={data.evol_emp2}
          variacion={data.variacion}
          factorIpc={factorIpc}
          etiquetaPesos={etiquetaPesos}
          carreraSlug={carrera.slug}
          carreraNombre={carrera.nombre}
          tipoCorto={TIPO_ETIQUETAS[tipoActivo].corto}
          edicion={edicion}
        />
      </GraficoEnVista>

      {/* Mini calculadora de retorno */}
      <div id="calculadora-retorno" className="scroll-mt-20">
        <MiniCalculadoraRetorno
          slug={carrera.slug}
          tipo={tipoActivo}
          arancelMediano={oferta?.arancel?.med ?? null}
          durRealSemestres={data.dur_real}
          ing1={data.ing[0]}
          ing4={data.ing[3]}
          factorIpc={factorIpc}
        />
      </div>

      {/* Tabla de instituciones */}
      <div id="instituciones" className={s.seccion}>
        {tipoActivo === tipoInicial ? fotos : null}
        <TablaInstituciones
          instituciones={institucionesTipo}
          programas={programasTipo}
        />
      </div>

      {/* Oferta 2026: Histograma de aranceles y Me Alcanza PAES */}
      {programasTipo.length > 0 ? (
        <div className={`${s.par} ${s.otros}`}>
          <GraficoEnVista altura="h-[380px]">
            <HistogramaAranceles programas={programasTipo} oferta={oferta} />
          </GraficoEnVista>
          <GraficoEnVista altura="h-[380px]">
            <MeAlcanza programas={programasTipo} />
          </GraficoEnVista>
        </div>
      ) : null}

      {/* Perfil de estudiantes y titulados */}
      <div className={s.otros}>
        <PerfilEstudiantes data={data} />
      </div>
    </div>
  );
}

export function CompartirFichaButton({ titulo }: { titulo: string }) {
  const [copiado, setCopiado] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleShare}
      className="h-11 shrink-0 gap-2 rounded-xl border-line-strong bg-white px-4 text-sm font-semibold"
    >
      {copiado ? (
        <>
          <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
          Enlace copiado
        </>
      ) : (
        <>
          <Share2 className="size-3.5 text-blue-700" aria-hidden="true" />
          Compartir
        </>
      )}
    </Button>
  );
}

export function AnalisisCarreraCollapsible({
  parrafos,
}: {
  parrafos: readonly string[];
}) {
  const [abierto, setAbierto] = useState(false);

  if (parrafos.length === 0) return null;

  const primero = parrafos[0];
  const resto = parrafos.slice(1);

  if (resto.length === 0) {
    return <p>{primero}</p>;
  }

  return (
    <Collapsible open={abierto} onOpenChange={setAbierto} className="space-y-3">
      <p>{primero}</p>
      <CollapsibleContent
        forceMount
        className="space-y-3 data-[state=closed]:hidden"
      >
        {resto.map((parrafo) => (
          <p key={parrafo}>{parrafo}</p>
        ))}
      </CollapsibleContent>
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 px-2.5 text-xs font-medium text-blue-700 hover:bg-blue-50 hover:text-blue-800"
        >
          {abierto ? (
            <>
              Ocultar análisis completo
              <ChevronUp className="size-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Leer análisis completo
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </>
          )}
        </Button>
      </CollapsibleTrigger>
    </Collapsible>
  );
}
