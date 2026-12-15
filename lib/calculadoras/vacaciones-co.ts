function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export interface ResultadoVacacionesCo {
  salarioBase: number;
  valorDia: number;
  diasCausados: number;
  diasDisfrute: number;
  diasCompensar: number;
  maxCompensable: number;
  pagoDisfrute: number;
  pagoCompensado: number;
  saldoPendienteDias: number;
}

/**
 * Vacaciones Colombia (CST arts. 186, 189, 192):
 * - 15 días hábiles por año (360 días base): diasCausados = diasTrabajados * 15 / 360.
 * - Base: salario ordinario + promedio variables (sin auxilio de transporte).
 * - Compensación en dinero: hasta la mitad (<= 50 % de días causados).
 */
export function calcularVacacionesCo(input: {
  salarioMensual: number;
  promedioVariables?: number;
  diasTrabajados: number;
  diasADisfrutar: number;
  diasACompensar?: number;
}): ResultadoVacacionesCo | null {
  const salario = Math.round(input.salarioMensual);
  const vars = Math.max(0, Math.round(input.promedioVariables ?? 0));
  const diasTrab = Math.max(1, Math.round(input.diasTrabajados));
  if (!(salario > 0)) return null;

  const salarioBase = salario + vars;
  const valorDia = Math.round(salarioBase / 30);
  const diasCausados = r2((diasTrab * 15) / 360);
  const maxCompensable = r2(diasCausados / 2);
  const diasCompensar = Math.min(maxCompensable, Math.max(0, r2(input.diasACompensar ?? 0)));
  const diasDisfrute = Math.min(
    Math.max(0, r2(diasCausados - diasCompensar)),
    Math.max(0, r2(input.diasADisfrutar))
  );

  const pagoDisfrute = Math.round(valorDia * diasDisfrute);
  const pagoCompensado = Math.round(valorDia * diasCompensar);
  const saldoPendienteDias = r2(Math.max(0, diasCausados - diasDisfrute - diasCompensar));

  return {
    salarioBase,
    valorDia,
    diasCausados,
    diasDisfrute,
    diasCompensar,
    maxCompensable,
    pagoDisfrute,
    pagoCompensado,
    saldoPendienteDias,
  };
}
