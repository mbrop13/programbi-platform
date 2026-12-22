import Link from "@/components/datos/EnlaceNavegacionDatos";
import { entero } from "@/lib/datos/formato";
import type { TarjetaInstitucionDatos } from "@/lib/datos/instituciones-paginas";
import { cn } from "@/lib/utils";
import s from "./vivo/Bloques.module.css";

export type { TarjetaInstitucionDatos };


const TIPO_LARGO = { U: "Universidad", IP: "Instituto profesional", CFT: "Centro de formación técnica" };

/**
 * Tarjeta de institución con foto real de campus. Sin foto con licencia libre, se usa un bloque
 * con la sigla en el color de la institución (nunca una foto de otra institución).
 */
export function TarjetaInstitucion({ inst, className }: { inst: TarjetaInstitucionDatos; className?: string }) {
  const contenido = (
    <>
      <div className={s.instFoto}>
        {inst.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={inst.foto.srcSm}
            alt={inst.foto.alt}
            width={480}
            height={300}
            loading="lazy"
          />
        ) : (
          <div style={{ backgroundColor: inst.color }} aria-hidden="true">
            {inst.sigla.replace(/^(IP|CFT) /, "")}
          </div>
        )}
        {inst.acreditacion ? (
          <span className="sticker absolute top-3 left-3 bg-white text-xs text-foreground">
            {inst.acreditacion} años de acreditación
          </span>
        ) : null}
      </div>
      <div className={s.instTexto}>
        <div>
          <h3>{inst.nombre}</h3>
          <p>
            {TIPO_LARGO[inst.tipo]}
            {inst.ciudad ? ` · ${inst.ciudad}` : ""}
          </p>
        </div>
        {inst.programas ? (
          <p>
            <strong>{entero(inst.programas)}</strong> programas
            {inst.carreras ? <> · {inst.carreras} carreras</> : null}
          </p>
        ) : (
          <p>Sin oferta propia en 2026</p>
        )}
      </div>
    </>
  );

  const base = cn(s.inst, className);

  if (!inst.slug) {
    return <div className={base}>{contenido}</div>;
  }

  return (
    <Link href={`/datos/carreras/instituciones/${inst.slug}`} className={base}>
      {contenido}
    </Link>
  );
}
