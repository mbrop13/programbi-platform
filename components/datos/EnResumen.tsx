import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import s from "./vivo/Bloques.module.css";

export interface EnResumenProps {
  frases: readonly string[];
  titulo?: string;
  fuente?: string;
  id?: string;
  className?: string;
}

export function EnResumen({
  frases,
  titulo = "En resumen",
  fuente,
  id = "en-resumen-titulo",
  className,
}: EnResumenProps) {
  if (frases.length === 0) return null;

  return (
    <Card data-slot="bloque" aria-labelledby={id} className={cn("ring-0", s.panel, s.resumen, className)}>
      <CardHeader>
        <CardTitle id={id} className={s.tituloBloque}>{titulo}</CardTitle>
      </CardHeader>
      <CardContent className={s.lectura}>
        {frases.map((frase) => <p key={frase}>{frase}</p>)}
        {fuente ? <p className={s.pie}>{fuente}</p> : null}
      </CardContent>
    </Card>
  );
}
