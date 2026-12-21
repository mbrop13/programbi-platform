import type { ReactNode } from "react";
import { ArrowDown, ArrowDownToLine, BookOpen, Calculator, Clock3, Layers3 } from "lucide-react";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import s from "./GuiaPractica.module.css";

type Props = {
  curso: string;
  tema: string;
  detalle: string;
  minutos: number;
  titulo: string;
  descripcion: ReactNode;
  destino: "#lectura" | "#antes-de-empezar";
  descarga?: string;
  calculadora?: boolean;
  children: ReactNode;
};

export function InicioLectura({
  curso, tema, detalle, minutos, titulo, descripcion, destino, descarga, calculadora, children,
}: Props) {
  const marca = ["claude", "python", "sql-server", "excel", "power-bi"].includes(curso);
  return (
    <div data-portada-guia className={`${s.intro} ${s.reading}`}>
      <div className={s.emblem} aria-hidden>
        <span><Layers3 size={22} /></span>
        <span>{marca ? <SymbolMark slug={curso} id="marca-lectura" /> : <BookOpen />}</span>
      </div>
      <div className={s.meta}>
        <span>{tema}</span><span>{detalle}</span>
        <span><Clock3 size={14} aria-hidden />{minutos} min</span>
      </div>
      <h1>{titulo}</h1>
      {descripcion && <p>{descripcion}</p>}
      <div className={s.actions}>
        {descarga && (
          <a className={s.primary} href="#descarga-plantilla">
            <ArrowDownToLine size={18} aria-hidden /> {descarga}
          </a>
        )}
        {calculadora && (
          <a className={descarga ? undefined : s.primary} href="#calculadora">
            <Calculator size={17} aria-hidden /> Calcular
          </a>
        )}
        {!(descarga && calculadora) && (
          <a className={descarga || calculadora ? undefined : s.primary} href={destino}>
            {destino === "#lectura" ? "Leer guía" : "Empezar guía"} <ArrowDown size={17} aria-hidden />
          </a>
        )}
      </div>
      <div className={s.credit}>{children}</div>
    </div>
  );
}
