import { cn } from "@/lib/utils";

export interface FuenteLineaProps {
  edicion?: string;
  fuente?: string;
  conAviso?: boolean;
  className?: string;
}

export function FuenteLinea({
  edicion = "2026-2027",
  fuente,
  conAviso = false,
  className,
}: FuenteLineaProps) {
  const textoFuente =
    fuente ??
    `Fuente: www.mifuturo.cl (Mineduc) · Edición ${edicion} (pesos de septiembre de 2026) · ProgramBI no está afiliado al Mineduc`;

  return (
    <footer
      className={cn(
        "space-y-1.5 border-t border-border/80 pt-5 text-xs leading-relaxed text-muted-foreground",
        className
      )}
    >
      <p>{textoFuente}</p>
      {conAviso ? (
        <p className="text-[11px] text-muted-foreground/90">
          Cifras referenciales con datos oficiales. No son una oferta de sueldo ni una garantía de
          empleo. Antes de postular, revisa la información en mifuturo.cl y en cada institución.
        </p>
      ) : null}
    </footer>
  );
}
