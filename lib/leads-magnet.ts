export const RECURSO_PLANTILLA_VENTAS = "plantilla-ventas-powerbi";
export const ARCHIVO_PLANTILLA_VENTAS = "/plantillas/plantilla-ventas-powerbi.csv";
export const NOMBRE_PLANTILLA_VENTAS = "plantilla-ventas-powerbi.csv";
export const RECURSO_GENERADOR_DATASETS = "generador-datasets-pack";
export const RECURSO_TRADUCTOR_EXCEL = "traductor-excel-equivalencias";

export interface PlantillaLeadMagnet {
  recurso: string;
  archivoUrl: string;
  nombreArchivo: string;
}

export const PLANTILLAS_PERU = {
  "gratificacion-peru-2026": {
    recurso: "gratificacion-peru-2026",
    archivoUrl: "/pe/plantillas/gratificacion-peru-2026.xlsx",
    nombreArchivo: "gratificacion-peru-2026.xlsx",
  },
  "cts-peru-2026": {
    recurso: "cts-peru-2026",
    archivoUrl: "/pe/plantillas/cts-peru-2026.xlsx",
    nombreArchivo: "cts-peru-2026.xlsx",
  },
  "liquidacion-beneficios-sociales-peru-2026": {
    recurso: "liquidacion-beneficios-sociales-peru-2026",
    archivoUrl: "/pe/plantillas/liquidacion-beneficios-sociales-peru-2026.xlsx",
    nombreArchivo: "liquidacion-beneficios-sociales-peru-2026.xlsx",
  },
  "renta-quinta-categoria-peru-2026": {
    recurso: "renta-quinta-categoria-peru-2026",
    archivoUrl: "/pe/plantillas/renta-quinta-categoria-peru-2026.xlsx",
    nombreArchivo: "renta-quinta-categoria-peru-2026.xlsx",
  },
  "boleta-de-pago-peru-2026": {
    recurso: "boleta-de-pago-peru-2026",
    archivoUrl: "/pe/plantillas/boleta-de-pago-peru-2026.xlsx",
    nombreArchivo: "boleta-de-pago-peru-2026.xlsx",
  },
  "utilidades-peru-2026": {
    recurso: "utilidades-peru-2026",
    archivoUrl: "/pe/plantillas/utilidades-peru.xlsx",
    nombreArchivo: "utilidades-peru.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const PLANTILLAS_ECUADOR_2027 = {
  decimoCuarto: {
    recurso: "decimo-cuarto-sueldo-ecuador-2027",
    archivoUrl: "/ec/plantillas/decimo-cuarto-sueldo-ecuador-2027.xlsx",
    nombreArchivo: "decimo-cuarto-sueldo-ecuador-2027.xlsx",
  },
  rolDePagos: {
    recurso: "rol-de-pagos-ecuador-2027",
    archivoUrl: "/ec/plantillas/rol-de-pagos-ecuador-2027.xlsx",
    nombreArchivo: "rol-de-pagos-ecuador-2027.xlsx",
  },
  utilidades: {
    recurso: "utilidades-ecuador-2027",
    archivoUrl: "/ec/plantillas/utilidades-ecuador-2027.xlsx",
    nombreArchivo: "utilidades-ecuador-2027.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const PLANTILLAS_COLOMBIA_2026 = {
  primaServicios: {
    recurso: "prima-de-servicios-colombia-2026",
    archivoUrl: "/co/plantillas/prima-de-servicios-colombia-2026.xlsx",
    nombreArchivo: "prima-de-servicios-colombia-2026.xlsx",
  },
  interesesCesantias: {
    recurso: "intereses-de-cesantias-colombia-2026",
    archivoUrl: "/co/plantillas/intereses-de-cesantias-colombia-2026.xlsx",
    nombreArchivo: "intereses-de-cesantias-colombia-2026.xlsx",
  },
  cesantias: {
    recurso: "cesantias-colombia-2026",
    archivoUrl: "/co/plantillas/cesantias-colombia-2026.xlsx",
    nombreArchivo: "cesantias-colombia-2026.xlsx",
  },
  liquidacionContrato: {
    recurso: "liquidacion-contrato-colombia-2026",
    archivoUrl: "/co/plantillas/liquidacion-contrato-colombia-2026.xlsx",
    nombreArchivo: "liquidacion-contrato-colombia-2026.xlsx",
  },
  liquidacionNomina: {
    recurso: "liquidacion-nomina-colombia-2026",
    archivoUrl: "/co/plantillas/liquidacion-nomina-colombia-2026.xlsx",
    nombreArchivo: "liquidacion-nomina-colombia-2026.xlsx",
  },
  retencionFuenteSalarios: {
    recurso: "retencion-fuente-salarios-co-2026",
    archivoUrl: "/co/plantillas/retencion-fuente-salarios-colombia.xlsx",
    nombreArchivo: "retencion-fuente-salarios-colombia.xlsx",
  },
  vacacionesCo: {
    recurso: "vacaciones-colombia-excel",
    archivoUrl: "/co/plantillas/vacaciones-colombia.xlsx",
    nombreArchivo: "vacaciones-colombia.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const PLANTILLAS_MX = {
  aguinaldo: {
    recurso: "aguinaldo-mexico-2026",
    archivoUrl: "/mx/plantillas/aguinaldo-mexico-2026.xlsx",
    nombreArchivo: "aguinaldo-mexico-2026.xlsx",
  },
  finiquitoLiquidacion: {
    recurso: "finiquito-liquidacion-mexico-2026",
    archivoUrl: "/mx/plantillas/finiquito-liquidacion-mexico-2026.xlsx",
    nombreArchivo: "finiquito-liquidacion-mexico-2026.xlsx",
  },
  tablaIsr2026: {
    recurso: "tabla-isr-2026-mexico",
    archivoUrl: "/mx/plantillas/tabla-isr-2026-mexico.xlsx",
    nombreArchivo: "tabla-isr-2026-mexico.xlsx",
  },
  ptu: {
    recurso: "ptu-mexico-2026",
    archivoUrl: "/mx/plantillas/ptu-mexico-2026.xlsx",
    nombreArchivo: "ptu-mexico-2026.xlsx",
  },
  declaracionAnual: {
    recurso: "declaracion-anual-mx-2026",
    archivoUrl: "/mx/plantillas/declaracion-anual-personas-fisicas-mexico.xlsx",
    nombreArchivo: "declaracion-anual-personas-fisicas-mexico.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const RECURSO_PLANTILLA_AGUINALDO_AR = "aguinaldo-sac-argentina-2026";
export const ARCHIVO_PLANTILLA_AGUINALDO_AR = "/ar/plantillas/aguinaldo-sac-argentina-2026.xlsx";
export const NOMBRE_PLANTILLA_AGUINALDO_AR = "aguinaldo-sac-argentina-2026.xlsx";

export const PLANTILLAS_GUIAS = {
  formulasExcel30: {
    recurso: "formulas-excel-30-ejercicios",
    archivoUrl: "/plantillas/guias/30-formulas-excel-ejercicios.xlsx",
    nombreArchivo: "30-formulas-excel-ejercicios.xlsx",
  },
  consultasSql20: {
    recurso: "consultas-sql-20-ejemplos",
    archivoUrl: "/plantillas/guias/20-consultas-sql-ejemplos.sql",
    nombreArchivo: "20-consultas-sql-ejemplos.sql",
  },
  controlVentasExcel: {
    recurso: "control-ventas-excel-plantilla",
    archivoUrl: "/plantillas/guias/control-de-ventas-excel.xlsx",
    nombreArchivo: "control-de-ventas-excel.xlsx",
  },
  promptsParaExcel: {
    recurso: "prompts-para-excel-plantilla",
    archivoUrl: "/plantillas/guias/plantilla-prompts-excel.xlsx",
    nombreArchivo: "plantilla-prompts-excel.xlsx",
  },
  mcpPowerBiClaude: {
    recurso: "checklist-mcp-power-bi-claude",
    archivoUrl: "/plantillas/guias/checklist-mcp-power-bi-claude.pdf",
    nombreArchivo: "checklist-mcp-power-bi-claude.pdf",
  },
  geminiAnalisisDatos: {
    recurso: "prompts-gemini-excel-csv",
    archivoUrl: "/plantillas/guias/plantilla-prompts-gemini-datos.xlsx",
    nombreArchivo: "plantilla-prompts-gemini-datos.xlsx",
  },
  iaParaExcelMulti: {
    recurso: "prompts-ia-excel-chatgpt-claude-gemini",
    archivoUrl: "/plantillas/guias/plantilla-prompts-ia-excel.xlsx",
    nombreArchivo: "plantilla-prompts-ia-excel.xlsx",
  },
  clasesPowerBiEnVivo: {
    recurso: "plan-estudio-power-bi-en-vivo",
    archivoUrl: "/plantillas/guias/plan-estudio-power-bi-en-vivo.xlsx",
    nombreArchivo: "plan-estudio-power-bi-en-vivo.xlsx",
  },
  vacacionesPrimaMx2027: {
    recurso: "vacaciones-prima-vacacional-mx-2027",
    archivoUrl: "/mx/plantillas/vacaciones-prima-vacacional-mexico-2027.xlsx",
    nombreArchivo: "vacaciones-prima-vacacional-mexico-2027.xlsx",
  },
  cuantoCuestaClaude: {
    recurso: "comparador-planes-claude-ia",
    archivoUrl: "/plantillas/guias/comparador-planes-claude-ia.xlsx",
    nombreArchivo: "comparador-planes-claude-ia.xlsx",
  },
  nominaMx2027: {
    recurso: "nomina-excel-mexico-2027",
    archivoUrl: "/mx/plantillas/nomina-excel-mexico-2027.xlsx",
    nombreArchivo: "nomina-excel-mexico-2027.xlsx",
  },
  diplomadoPowerBiChile: {
    recurso: "matriz-decision-diplomado-vs-curso-pbi",
    archivoUrl: "/plantillas/guias/matriz-decision-diplomado-vs-curso-pbi.xlsx",
    nombreArchivo: "matriz-decision-diplomado-vs-curso-pbi.xlsx",
  },
  reajusteArriendoIpc: {
    recurso: "reajuste-arriendo-ipc-chile",
    archivoUrl: "/plantillas/guias/reajuste-arriendo-ipc-chile.xlsx",
    nombreArchivo: "reajuste-arriendo-ipc-chile.xlsx",
  },
  sumarSiConjuntoVentas: {
    recurso: "sumar-si-conjunto-ventas-excel",
    archivoUrl: "/plantillas/guias/ejercicios-sumar-si-conjunto-ventas.xlsx",
    nombreArchivo: "ejercicios-sumar-si-conjunto-ventas.xlsx",
  },
  analiticaFinancieraStarter: {
    recurso: "modelo-analitica-financiera-starter",
    archivoUrl: "/plantillas/guias/modelo-analitica-financiera-starter.xlsx",
    nombreArchivo: "modelo-analitica-financiera-starter.xlsx",
  },
  sueldoAnalistaMx: {
    recurso: "ruta-salarial-analista-datos-mx",
    archivoUrl: "/mx/plantillas/ruta-salarial-analista-datos-mexico.xlsx",
    nombreArchivo: "ruta-salarial-analista-datos-mexico.xlsx",
  },
  reciboSueldoAr: {
    recurso: "recibo-de-sueldo-argentina-2026",
    archivoUrl: "/ar/plantillas/recibo-de-sueldo-argentina.xlsx",
    nombreArchivo: "recibo-de-sueldo-argentina.xlsx",
  },
  horasExtrasRecargosCo: {
    recurso: "horas-extras-recargos-colombia-2026",
    archivoUrl: "/co/plantillas/horas-extras-recargos-colombia.xlsx",
    nombreArchivo: "horas-extras-recargos-colombia.xlsx",
  },
  oeeMineriaPowerBi: {
    recurso: "oee-mantenimiento-mineria-pbi",
    archivoUrl: "/plantillas/dataset-mineria-oee-flota.csv",
    nombreArchivo: "dataset-mineria-oee-flota.csv",
  },
  vacacionesTruncasPe: {
    recurso: "vacaciones-truncas-peru-2026",
    archivoUrl: "/pe/plantillas/vacaciones-truncas-peru-2026.xlsx",
    nombreArchivo: "vacaciones-truncas-peru-2026.xlsx",
  },
  sueldoAnalistaAr: {
    recurso: "ruta-salarial-analista-datos-ar",
    archivoUrl: "/ar/plantillas/ruta-salarial-analista-datos-argentina.xlsx",
    nombreArchivo: "ruta-salarial-analista-datos-argentina.xlsx",
  },
  liquidacionSueldoCl: {
    recurso: "liquidacion-sueldo-chile-2026",
    archivoUrl: "/plantillas/guias/liquidacion-de-sueldo-chile-2026.xlsx",
    nombreArchivo: "liquidacion-de-sueldo-chile-2026.xlsx",
  },
  finiquitoCl: {
    recurso: "finiquito-chile-2026",
    archivoUrl: "/plantillas/guias/finiquito-chile-2026.xlsx",
    nombreArchivo: "finiquito-chile-2026.xlsx",
  },
  vacacionesFeriadoLegalCl: {
    recurso: "vacaciones-feriado-legal-cl",
    archivoUrl: "/plantillas/guias/vacaciones-feriado-legal-chile.xlsx",
    nombreArchivo: "vacaciones-feriado-legal-chile.xlsx",
  },
  operacionRenta2027Cl: {
    recurso: "operacion-renta-2027-cl",
    archivoUrl: "/plantillas/guias/operacion-renta-2027-chile.xlsx",
    nombreArchivo: "operacion-renta-2027-chile.xlsx",
  },
  vacacionesAr: {
    recurso: "vacaciones-argentina-2026",
    archivoUrl: "/ar/plantillas/vacaciones-argentina.xlsx",
    nombreArchivo: "vacaciones-argentina.xlsx",
  },
  salarioVacacionalUy: {
    recurso: "salario-vacacional-uruguay",
    archivoUrl: "/uy/plantillas/salario-vacacional-uruguay.xlsx",
    nombreArchivo: "salario-vacacional-uruguay.xlsx",
  },
  boletasHonorarios2027Cl: {
    recurso: "boletas-honorarios-chile-2027",
    archivoUrl: "/plantillas/guias/boletas-honorarios-chile-2027.xlsx",
    nombreArchivo: "boletas-honorarios-chile-2027.xlsx",
  },
  claudeParaExcelPractica: {
    recurso: "claude-para-excel-practica",
    archivoUrl: "/plantillas/guias/claude-para-excel-practica.xlsx",
    nombreArchivo: "claude-para-excel-practica.xlsx",
  },
  liquidacionSueldoUy: {
    recurso: "liquidacion-sueldo-uruguay",
    archivoUrl: "/uy/plantillas/liquidacion-sueldo-uruguay.xlsx",
    nombreArchivo: "liquidacion-sueldo-uruguay.xlsx",
  },
  reajusteSueldoIpcCl: {
    recurso: "reajuste-sueldo-ipc-chile",
    archivoUrl: "/plantillas/guias/reajuste-sueldo-ipc-chile.xlsx",
    nombreArchivo: "reajuste-sueldo-ipc-chile.xlsx",
  },
  aumentoAlquilerIpcAr: {
    recurso: "aumento-alquiler-ipc-argentina",
    archivoUrl: "/ar/plantillas/aumento-alquiler-ipc-argentina.xlsx",
    nombreArchivo: "aumento-alquiler-ipc-argentina.xlsx",
  },
  packContableClaude: {
    recurso: "pack-contable-claude",
    archivoUrl: "/plantillas/guias/pack-contable-claude.xlsx",
    nombreArchivo: "pack-contable-claude.xlsx",
  },
  libroRemuneracionesCl: {
    recurso: "libro-remuneraciones-chile",
    archivoUrl: "/plantillas/guias/libro-de-remuneraciones-chile.xlsx",
    nombreArchivo: "libro-de-remuneraciones-chile.xlsx",
  },
  conciliacionBancariaExcel: {
    recurso: "conciliacion-bancaria-excel",
    archivoUrl: "/plantillas/guias/conciliacion-bancaria-excel.xlsx",
    nombreArchivo: "conciliacion-bancaria-excel.xlsx",
  },
  f29IvaPpmCl: {
    recurso: "f29-iva-ppm-chile",
    archivoUrl: "/plantillas/guias/f29-iva-ppm-chile.xlsx",
    nombreArchivo: "f29-iva-ppm-chile.xlsx",
  },
  rutaPowerBi8Semanas: {
    recurso: "ruta-aprendizaje-power-bi-8-semanas",
    archivoUrl: "/plantillas/guias/ruta-aprendizaje-power-bi-8-semanas.xlsx",
    nombreArchivo: "ruta-aprendizaje-power-bi-8-semanas.xlsx",
  },
  checklistPowerBiMx: {
    recurso: "checklist-elegir-curso-power-bi-mx",
    archivoUrl: "/mx/plantillas/checklist-elegir-curso-power-bi.xlsx",
    nombreArchivo: "checklist-elegir-curso-power-bi.xlsx",
  },
  checklistPowerBiCo: {
    recurso: "checklist-elegir-curso-power-bi-co",
    archivoUrl: "/co/plantillas/checklist-elegir-curso-power-bi.xlsx",
    nombreArchivo: "checklist-elegir-curso-power-bi.xlsx",
  },
  checklistPowerBiAr: {
    recurso: "checklist-elegir-curso-power-bi-ar",
    archivoUrl: "/ar/plantillas/checklist-elegir-curso-power-bi.xlsx",
    nombreArchivo: "checklist-elegir-curso-power-bi.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const PLANTILLAS_DATOS_CARRERAS = {
  comparadorChile: {
    recurso: "comparador-carreras-chile",
    archivoUrl: "/plantillas/datos/comparador-carreras-chile.xlsx",
    nombreArchivo: "comparador-carreras-chile.xlsx",
  },
  comparadorPeru: {
    recurso: "comparador-carreras-peru",
    archivoUrl: "/plantillas/datos/comparador-carreras-peru.xlsx",
    nombreArchivo: "comparador-carreras-peru.xlsx",
  },
  comparadorColombia: {
    recurso: "comparador-carreras-colombia",
    archivoUrl: "/plantillas/datos/comparador-carreras-colombia.xlsx",
    nombreArchivo: "comparador-carreras-colombia.xlsx",
  },
} as const satisfies Record<string, PlantillaLeadMagnet>;

export const RECURSO_PRUEBA_TECNICA_DATOS = "prueba-tecnica-datos";

const RECURSOS_PERMITIDOS = new Set<string>([
  RECURSO_PLANTILLA_VENTAS,
  RECURSO_GENERADOR_DATASETS,
  RECURSO_TRADUCTOR_EXCEL,
  RECURSO_PRUEBA_TECNICA_DATOS,
  "test-sql",
  "test-excel",
  ...Object.values(PLANTILLAS_PERU).map((item) => item.recurso),
  ...Object.values(PLANTILLAS_ECUADOR_2027).map((item) => item.recurso),
  ...Object.values(PLANTILLAS_COLOMBIA_2026).map((item) => item.recurso),
  ...Object.values(PLANTILLAS_MX).map((item) => item.recurso),
  ...Object.values(PLANTILLAS_GUIAS).map((item) => item.recurso),
  ...Object.values(PLANTILLAS_DATOS_CARRERAS).map((item) => item.recurso),
  RECURSO_PLANTILLA_AGUINALDO_AR,
]);

export function esRecursoLeadMagnet(recurso: string): boolean {
  return RECURSOS_PERMITIDOS.has(recurso);
}
