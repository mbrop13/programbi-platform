import { ArrowDown, ArrowDownToLine, ArrowUpRight, BookOpen, Calculator, Clock3, FileText, Sparkles } from "lucide-react";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { ExploradorPrompts } from "./PromptsGuia";
import s from "./GuiaPractica.module.css";

type Portada = { titulo: string; bajada: string; lugar: string; temas?: string[] };

// La ruta completa distingue las ediciones locales. La misma portada se sirve en A y B.
const portadas: Partial<Record<string, Portada>> = {
  "/mx/guias/plantilla-aguinaldo-excel": {
    titulo: "Calcula tu aguinaldo en Excel",
    bajada: "Descubre cuánto te toca después de impuestos y descarga la plantilla gratis.",
    lugar: "México",
  },
  "/co/guias/liquidacion-de-nomina-excel": {
    titulo: "Liquidación de nómina en Excel",
    bajada: "Calcula el salario neto y revisa los aportes y descuentos en la plantilla gratuita de 2026.",
    lugar: "Colombia",
  },
  "/pe/guias/calcular-gratificacion-excel": {
    titulo: "Calcula tu gratificación en Excel",
    bajada: "Estima tu gratificación de diciembre de 2026 con la bonificación incluida. Guarda el cálculo en la plantilla gratis.",
    lugar: "Perú",
  },
  "/co/guias/prima-de-servicios-excel": {
    titulo: "Calcula tu prima de servicios en Excel",
    bajada: "Consulta cuánto te corresponde por los días trabajados y descarga la plantilla gratuita de 2026.",
    lugar: "Colombia",
  },
  "/mx/guias/finiquito-liquidacion-excel": {
    titulo: "Finiquito y liquidación en Excel",
    bajada: "Identifica qué conceptos te corresponden y calcula cada monto con la plantilla gratuita.",
    lugar: "México",
  },
  "/pe/guias/renta-quinta-categoria-excel": {
    titulo: "Renta de quinta categoría en Excel",
    bajada: "Estima tus retenciones de 2026 y revisa el cálculo mes a mes con una plantilla gratuita.",
    lugar: "Perú",
  },
  "/pe/guias/liquidacion-beneficios-sociales-excel": {
    titulo: "Liquidación de beneficios sociales en Excel",
    bajada: "Revisa tu CTS, vacaciones y gratificación al terminar el contrato con la plantilla gratuita de 2026.",
    lugar: "Perú",
  },
  "/co/guias/liquidacion-de-contrato-excel": {
    titulo: "Liquidación de contrato en Excel",
    bajada: "Aprende a calcular las prestaciones sociales, las vacaciones y el salario pendiente con la plantilla gratis de 2026.",
    lugar: "Colombia",
  },
  "/guias/liquidacion-de-sueldo-en-excel-chile": {
    titulo: "Liquidación de sueldo en Excel",
    bajada: "Pasa del sueldo bruto al líquido y revisa cada descuento en una plantilla gratuita para Chile.",
    lugar: "Chile",
  },
  "/guias/prompts-para-excel": {
    titulo: "50 prompts para Excel",
    bajada: "Elige una tarea y copia el prompt para usarlo en ChatGPT, Claude, Gemini o Copilot.",
    lugar: "Excel",
    temas: ["Fórmulas", "Limpieza", "Tablas", "Gráficos", "Macros", "Análisis"],
  },
  "/guias/notebooklm-que-es-y-como-usarlo": {
    titulo: "Qué es NotebookLM y cómo usarlo",
    bajada: "Convierte tus PDF y documentos en resúmenes, audios y respuestas con citas de las fuentes.",
    lugar: "NotebookLM",
    temas: ["Requisitos", "Comparar", "Audio", "Estudio", "Actas", "Glosario"],
  },
};

export function portadaPara(ruta: string) {
  return portadas[ruta];
}

function IconoGuia({ notebook, ia }: { notebook: boolean; ia: boolean }) {
  return (
    <div className={s.art} aria-hidden="true">
      <div className={s.paper}>
        {notebook ? <FileText size={48} strokeWidth={1.4} /> : (
          <svg viewBox="0 0 64 54" fill="none">
            <rect width="64" height="9" rx="3" fill="#bdebd6" />
            <path d="M1 20h62M1 31h62M1 42h62M1 53h62M16 9v44M32 9v44M48 9v44" stroke="#dce8e4" />
            <path d="m18 42 12-12 9 4 19-17m-9 0h9v9" stroke="#16a16c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      {notebook ? (
        <svg className={s.notebook} viewBox="0 0 64 64" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round">
          <path d="M10 44a22 22 0 0 1 44 0M10 44a18 18 0 0 1 36 0M10 44a14 14 0 0 1 28 0M10 44a10 10 0 0 1 20 0M10 44a6 6 0 0 1 12 0"/>
        </svg>
      ) : (
        <svg className={s.excel} viewBox="0 0 72 68" fill="none">
          <rect x="21" y="2" width="50" height="64" rx="6" fill="#185c37"/>
          <path fill="#21a366" d="M21 8q0-6 6-6h38q6 0 6 6v26H21z"/>
          <path fill="#33c481" d="M46 2h19q6 0 6 6v10H46z"/>
          <path fill="#107c41" d="M46 34h25v16H46zM21 18h25v16H21z"/>
          <rect x="10" y="15" width="36" height="43" rx="5" fill="#002d19" opacity=".32"/>
          <rect x="1" y="13" width="41" height="41" rx="5" fill="#107c41"/>
          <path fill="white" d="M10 21h7l5 9 5-9h6l-8 12 8 13h-7l-5-9-5 9h-6l8-13z"/>
        </svg>
      )}
      {ia ? <Sparkles className={s.star} fill="currentColor" /> : <ArrowUpRight className={s.trend} />}
    </div>
  );
}

export function PortadaGuia({ portada, guia, minutos }: { portada: Portada; guia: GuiaPasoAPaso; minutos: number }) {
  const notebook = !guia.plantillaArchivo;
  return (
    <div data-portada-guia className={s.intro}>
      <IconoGuia notebook={notebook} ia={!!portada.temas} />
      <div className={s.meta}>
        <span>{portada.lugar}</span><span>{guia.nivel}</span>
        <span><Clock3 size={14} aria-hidden />{minutos} min</span>
      </div>
      <h1>{portada.titulo}</h1>
      <p>{portada.bajada}</p>
      <div className={s.actions}>
        {guia.plantillaArchivo && (
          <a href="#descarga-plantilla" className={s.primary}>
            <ArrowDownToLine size={18} aria-hidden />Descargar plantilla
          </a>
        )}
        {guia.calculadora ? (
          <a href="#calculadora"><Calculator size={17} aria-hidden />Calcular</a>
        ) : portada.temas ? (
          <a href="#prompts" className={notebook ? s.primary : undefined}>Ver prompts<ArrowDown size={16} aria-hidden /></a>
        ) : null}
        {(!portada.temas && !guia.calculadora || notebook) && (
          <a href="#antes-de-empezar"><BookOpen size={17} aria-hidden />Leer guía</a>
        )}
      </div>
    </div>
  );
}

export function extraerPrompt(item: string) {
  const partes = item.match(/^(\d+)\. (.+?): «([\s\S]+)»$/);
  return partes && { numero: partes[1], titulo: partes[2], texto: partes[3] };
}

export function MuestraPrompts({ guia, temas }: { guia: GuiaPasoAPaso; temas: string[] }) {
  const muestras = guia.secciones.flatMap((sec) => {
    const primero = extraerPrompt(sec.listaOrdenada?.[0] ?? "");
    if (primero) return [{ ...primero, destino: sec.id }];
    if (guia.plantillaArchivo) return [];
    return (sec.codigos ?? []).filter((b) => b.lenguaje === "prompt").map((b) => ({
      titulo: b.titulo?.replace(/^Prompt \d+: /, "") ?? sec.titulo, texto: b.codigo, destino: sec.id,
    }));
  });
  return <ExploradorPrompts ejemplos={muestras.map((ej, i) => ({ ...ej, tema: temas[i] ?? ej.titulo }))} />;
}
