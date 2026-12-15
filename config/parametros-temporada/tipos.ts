export type EstadoParametro = "oficial" | "provisional";

export interface ParametroOficial<T = number> {
  valor: T;
  vigenteDesde: string;
  fuenteUrl: string;
  organismo: string;
  estado: EstadoParametro;
  nota?: string;
}

export function textoAvisoProvisional(
  etiqueta: string,
  anio: number,
  organismo: string,
  fechaActualizacion: string,
): string {
  return `Valor provisional: usamos ${etiqueta} (${anio}) hasta que ${organismo} publique el de 2027. Actualizado el ${fechaActualizacion}.`;
}
