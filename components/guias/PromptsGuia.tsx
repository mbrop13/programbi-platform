"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, Copy, Sparkles } from "lucide-react";
import s from "./GuiaPractica.module.css";

type Ejemplo = { titulo: string; texto: string; tema: string; destino: string };

export function CopiarPrompt({ texto, titulo }: Pick<Ejemplo, "texto" | "titulo">) {
  const [estado, cambiar] = useState<"listo" | "copiado" | "error">("listo");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copiar() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(texto);
      cambiar("copiado");
      timer.current = setTimeout(() => cambiar("listo"), 2100);
    } catch {
      cambiar("error");
    }
  }
  const ok = estado === "copiado";
  return (
    <>
      <button type="button" className={s.copy} data-ok={ok} onClick={copiar}
        aria-label={ok ? "Prompt copiado" : "Copiar prompt. " + titulo}>
        {ok ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span aria-live="polite">{ok ? "Copiado" : "Copiar prompt"}</span>
      </button>
      {estado === "error" && <p role="alert">Selecciona el texto del prompt para copiarlo manualmente.</p>}
    </>
  );
}

export function ExploradorPrompts({ ejemplos }: { ejemplos: Ejemplo[] }) {
  const [activo, elegir] = useState(0);
  const actual = ejemplos[activo];
  if (!actual) return null;
  return (
    <section id="prompts" className={s.explorer} aria-labelledby="prompts-titulo">
      <h2 id="prompts-titulo"><Sparkles size={20} aria-hidden /> Prueba un prompt</h2>
      <div className={s.topics} role="group" aria-label="Elige una tarea">
        {ejemplos.map(({ tema }, i) => (
          <button type="button" key={tema} aria-pressed={i === activo} onClick={() => elegir(i)}>
            {tema}
          </button>
        ))}
      </div>
      <div key={activo} className={s.example}>
        <h3 aria-live="polite">{actual.titulo}</h3>
        <p>{actual.texto}</p>
        <div>
          <CopiarPrompt texto={actual.texto} titulo={actual.titulo} />
          <a href={"#" + actual.destino}>Ver paso <ArrowDown size={15} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
