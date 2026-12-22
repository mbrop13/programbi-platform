import s from "./Bloques.module.css";

/**
 * En móvil despliega el resto de una lista larga. Va justo después de un <ol className={s.corta}>.
 * En pantallas grandes no se muestra y la lista aparece completa.
 */
export function VerTodas({ total }: { total: number }) {
  return (
    <details className={s.verTodas}>
      <summary>Ver las {total} carreras</summary>
    </details>
  );
}
