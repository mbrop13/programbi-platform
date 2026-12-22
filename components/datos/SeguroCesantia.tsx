import data from "@/data/datos-fase3/seguro.json";
import { CifraViva, TitularDoble } from "./vivo/Vivo";
import s from "./vivo/Seguro.module.css";

const fmt = new Intl.NumberFormat("es-CL");
const pct = new Intl.NumberFormat("es-CL", { style: "percent", maximumFractionDigits: 1 });

const REPARTOS = [
  { titulo: "Origen del pago", partes: [["Solo cuenta individual (CIC)", data.cic], ["Fondo solidario (FCS)", data.fcs]] },
  { titulo: "Beneficiarios por sexo", partes: [["Hombres", data.sexo.hombres], ["Mujeres", data.sexo.mujeres]] },
  {
    titulo: "Beneficiarios por tipo de contrato",
    partes: [
      ["Indefinido", data.contrato.indefinido],
      ["Plazo fijo", data.contrato.plazo_fijo],
      ["Trabajo de casa particular", data.contrato.casa_particular],
    ],
  },
] as const;

export function SeguroCesantia() {
  return (
    <section id="seguro-cesantia" className={s.seguro} aria-labelledby="seguro-title">
      <TitularDoble id="seguro-title" gris={`En ${data.periodo_label}.`}>
        Personas que recibieron el seguro de cesantía
      </TitularDoble>
      <div className={s.panel}>
        <div>
          <p className={s.numero}><CifraViva texto={fmt.format(data.total)} alVer /></p>
          <p>Total de beneficiarios en {data.periodo_label}, según la Superintendencia de Pensiones.</p>
          <p className={s.aviso}>
            Esta cifra es un registro administrativo y no equivale al número de personas desocupadas
            medido por la encuesta del INE.
          </p>
        </div>
        <div className={s.repartos}>
          {REPARTOS.map(({ titulo, partes }) => (
            <div key={titulo}>
              <h3>{titulo}</h3>
              <div className={s.barra} aria-hidden="true">
                {partes.map(([nombre, valor]) => <span key={nombre} style={{ flexGrow: valor }} />)}
              </div>
              <dl>
                {partes.map(([nombre, valor]) => (
                  <div key={nombre}>
                    <dt>{nombre}</dt>
                    <dd><strong>{fmt.format(valor)}</strong> {pct.format(valor / data.total)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
      <p className={s.nota}>
        La ficha de {data.ficha} presenta beneficiarios de {data.periodo_label}.
        La Ley 21.628 modificó requisitos y prestaciones desde diciembre de
        2023, lo que afecta la comparación con períodos anteriores. Fuente:
        Superintendencia de Pensiones, ficha estadística, tabla 9. ProgramBI
        transformó los datos.{" "}
        <a href={data.source}>Ver ficha oficial de la Superintendencia de Pensiones</a>
      </p>
    </section>
  );
}
