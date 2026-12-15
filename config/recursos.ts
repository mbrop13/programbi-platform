import type { CursoGuiaSlug, PaisGuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

export type TipoRecurso = "calculadora" | "plantilla-excel" | "plantilla-pbix";

export type AreaRecurso =
  | "nomina"
  | "impuestos"
  | "indicadores"
  | "contabilidad"
  | "rrhh"
  | "ventas"
  | "inventario"
  | "finanzas"
  | "ia";

export type FormatoPlantilla = "xlsx" | "csv-dax" | "sql" | "ipynb" | "pdf";

export interface RecursoCatalogo {
  id: string;
  tipo: TipoRecurso;
  pais: PaisGuiaPasoAPaso;
  area: AreaRecurso;
  titulo: string;
  descripcionCorta: string;
  url: string;
  cursoSlug: CursoGuiaSlug;
  plantilla?: {
    recursoId: string;
    formato: FormatoPlantilla;
  };
  estado: "publicado" | "pendiente";
  calculadoraId?: string;
}

/** Áreas que se muestran en los hubs `/calculadoras` y `/[pais]/calculadoras`. */
export const AREAS_CALCULADORAS: readonly AreaRecurso[] = [
  "nomina",
  "impuestos",
  "indicadores",
] as const;

export const ETIQUETA_AREA_CALCULADORA: Record<"nomina" | "impuestos" | "indicadores", string> = {
  nomina: "Nómina y prestaciones",
  impuestos: "Impuestos y retenciones",
  indicadores: "Indicadores y reajustes",
};

/**
 * Países habilitados para publicar `/calculadoras` o `/[pais]/calculadoras` en la fase actual.
 * Fase 1: cl, mx, co, pe. Fase 2 suma ar y uy cuando quedan con >= 2 recursos publicados.
 */
const PAISES_HUB_ACTIVOS = new Set<PaisGuiaPasoAPaso>(["cl", "mx", "co", "pe"]);

/**
 * Registro único de recursos (calculadoras y plantillas descargables).
 * Solo las entradas con `estado: "publicado"` se muestran en hubs y bloques relacionados.
 */
export const RECURSOS: readonly RecursoCatalogo[] = [
  // ── Chile (calculadoras, impuestos, nómina e indicadores) ──────────────────
  {
    id: "boleta-honorarios-2027-cl",
    tipo: "calculadora",
    pais: "cl",
    area: "impuestos",
    titulo: "Calculadora de boleta de honorarios 2027 (retención 16 %)",
    descripcionCorta: "Calcula de bruto a líquido y de líquido a bruto según la escala gradual de la Ley 21.133 (SII).",
    url: "/guias/boleta-de-honorarios-2027-calculadora-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "boletas-honorarios-chile-2027", formato: "xlsx" },
    estado: "publicado",
    calculadoraId: "boleta-honorarios-cl",
  },
  {
    id: "liquidacion-sueldo-cl",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "nomina",
    titulo: "Liquidación de sueldo en Excel (Chile)",
    descripcionCorta: "Haberes imponibles, AFP, salud, seguro de cesantía AFC, impuesto único y sueldo líquido.",
    url: "/guias/liquidacion-de-sueldo-en-excel-chile",
    cursoSlug: "excel",
    plantilla: { recursoId: "liquidacion-sueldo-chile-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "finiquito-cl",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "nomina",
    titulo: "Cálculo de finiquito en Excel (Chile)",
    descripcionCorta: "Indemnización por años de servicio, aviso previo, feriado proporcional y topes legales.",
    url: "/guias/calcular-finiquito-chile-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "finiquito-chile-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "vacaciones-cl",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "nomina",
    titulo: "Vacaciones y feriado legal en Excel (Chile)",
    descripcionCorta: "Días hábiles devengados (1,25 por mes), feriado progresivo y cálculo de feriado proporcional.",
    url: "/guias/vacaciones-feriado-legal-excel-chile",
    cursoSlug: "excel",
    plantilla: { recursoId: "vacaciones-feriado-legal-cl", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "operacion-renta-2027-cl",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "impuestos",
    titulo: "Operación Renta 2027 en Excel (Chile)",
    descripcionCorta: "Simulación de Global Complementario en UTA, gastos presuntos del 30 % y devolución de honorarios.",
    url: "/guias/operacion-renta-2027-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "operacion-renta-2027-cl", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "reajuste-arriendo-ipc-cl",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "indicadores",
    titulo: "Reajuste de arriendo por IPC o UF en Excel",
    descripcionCorta: "Actualiza contratos de arriendo con la variación oficial del IPC del INE o en UF.",
    url: "/guias/reajuste-arriendo-ipc-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "reajuste-arriendo-ipc-chile", formato: "xlsx" },
    estado: "publicado",
  },
  // ── México ────────────────────────────────────────────────────────────────
  {
    id: "aguinaldo-mx",
    tipo: "calculadora",
    pais: "mx",
    area: "nomina",
    titulo: "Calculadora de aguinaldo en México (LFT e ISR)",
    descripcionCorta: "Calcula días proporcionales, parte exenta hasta 30 UMA, ISR estimado y aguinaldo neto.",
    url: "/mx/guias/plantilla-aguinaldo-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "aguinaldo-mexico-2026", formato: "xlsx" },
    estado: "publicado",
    calculadoraId: "aguinaldo-mx",
  },
  {
    id: "finiquito-liquidacion-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "nomina",
    titulo: "Finiquito y liquidación en Excel (México)",
    descripcionCorta: "Partes proporcionales de aguinaldo y vacaciones, 3 meses, 20 días por año y prima de antigüedad.",
    url: "/mx/guias/finiquito-liquidacion-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "finiquito-liquidacion-mexico-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "tabla-isr-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "impuestos",
    titulo: "Tabla ISR en Excel (México)",
    descripcionCorta: "Cálculo mensual y anual de ISR por tramos con límite inferior, cuota fija y porcentaje sobre excedente.",
    url: "/mx/guias/tabla-isr-2026-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "tabla-isr-2026-mexico", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "ptu-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "nomina",
    titulo: "Reparto de utilidades (PTU) en Excel (México)",
    descripcionCorta: "Reparto 50 % por días trabajados y 50 % por salarios devengados con tope de 3 meses.",
    url: "/mx/guias/calcular-ptu-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "ptu-mexico-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "vacaciones-prima-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "nomina",
    titulo: "Vacaciones y prima vacacional en Excel (México)",
    descripcionCorta: "Días por antigüedad (reforma Vacaciones Dignas) y prima vacacional mínima del 25 %.",
    url: "/mx/guias/vacaciones-prima-vacacional-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "vacaciones-prima-vacacional-mx-2027", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "nomina-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "nomina",
    titulo: "Nómina mensual en Excel (México)",
    descripcionCorta: "Percepciones, ISR, cuotas IMSS obreras y neto a pagar por trabajador.",
    url: "/mx/guias/calcular-nomina-excel-mexico",
    cursoSlug: "excel",
    plantilla: { recursoId: "nomina-excel-mexico-2027", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "declaracion-anual-mx",
    tipo: "plantilla-excel",
    pais: "mx",
    area: "impuestos",
    titulo: "Declaración anual de personas físicas en Excel (México)",
    descripcionCorta: "Ingresos acumulables, deducciones personales con tope SAT y saldo a favor o a pagar.",
    url: "/mx/guias/declaracion-anual-personas-fisicas-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "declaracion-anual-mx-2026", formato: "xlsx" },
    estado: "publicado",
  },
  // ── Colombia ──────────────────────────────────────────────────────────────
  {
    id: "nomina-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Liquidación de nómina en Excel (Colombia)",
    descripcionCorta: "Devengado, auxilio de transporte, salud 4 %, pensión 4 %, FSP y provisiones de prestaciones.",
    url: "/co/guias/liquidacion-de-nomina-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "liquidacion-de-nomina-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "prima-servicios-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Prima de servicios en Excel (Colombia)",
    descripcionCorta: "Cálculo semestral con DIAS360, salario base y auxilio de transporte.",
    url: "/co/guias/prima-de-servicios-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "prima-de-servicios-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "cesantias-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Cesantías en Excel (Colombia)",
    descripcionCorta: "Liquidación anual de cesantías sobre salario más auxilio de transporte.",
    url: "/co/guias/cesantias-2026",
    cursoSlug: "excel",
    plantilla: { recursoId: "cesantias-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "intereses-cesantias-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Intereses a las cesantías en Excel (Colombia)",
    descripcionCorta: "Cálculo del 12 % anual proporcional a los días trabajados en el año.",
    url: "/co/guias/intereses-de-cesantias-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "intereses-de-cesantias-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "liquidacion-contrato-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Liquidación de contrato en Excel (Colombia)",
    descripcionCorta: "Prima, cesantías, intereses, vacaciones e indemnización por terminación de contrato.",
    url: "/co/guias/liquidacion-de-contrato-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "liquidacion-contrato-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "horas-extras-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "nomina",
    titulo: "Horas extras y recargos en Excel (Colombia)",
    descripcionCorta: "Recargos diurnos, nocturnos, dominicales y festivos según jornada laboral vigente.",
    url: "/co/guias/horas-extras-recargos-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "horas-extras-recargos-colombia-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "retencion-fuente-co",
    tipo: "plantilla-excel",
    pais: "co",
    area: "impuestos",
    titulo: "Retención en la fuente sobre salarios (Colombia)",
    descripcionCorta: "Depuración de ingresos no constitutivos, renta exenta del 25 % y tabla Art. 383 en UVT.",
    url: "/co/guias/retencion-en-la-fuente-salarios-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "retencion-fuente-salarios-co-2026", formato: "xlsx" },
    estado: "publicado",
  },
  // ── Perú ──────────────────────────────────────────────────────────────────
  {
    id: "gratificacion-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Gratificación de julio y diciembre en Excel (Perú)",
    descripcionCorta: "Cálculo por meses completos trabajados más bonificación extraordinaria del 9 % (EsSalud) o 6,75 % (EPS).",
    url: "/pe/guias/calcular-gratificacion-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "gratificacion-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "cts-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Cálculo de CTS en Excel (Perú)",
    descripcionCorta: "Remuneración computable con 1/6 de gratificación y depósito semestral de mayo y noviembre.",
    url: "/pe/guias/calcular-cts-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "cts-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "liquidacion-beneficios-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Liquidación de beneficios sociales en Excel (Perú)",
    descripcionCorta: "CTS trunca, vacaciones truncas y vencidas, gratificación trunca e indemnización por despido.",
    url: "/pe/guias/liquidacion-beneficios-sociales-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "liquidacion-beneficios-sociales-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "renta-quinta-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "impuestos",
    titulo: "Renta de quinta categoría en Excel (Perú)",
    descripcionCorta: "Proyección anual, deducción de 7 UIT, tramos progresivos (8 % a 30 %) y divisor mensual.",
    url: "/pe/guias/renta-quinta-categoria-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "renta-quinta-categoria-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "vacaciones-truncas-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Vacaciones truncas y no gozadas en Excel (Perú)",
    descripcionCorta: "Proporcional por meses y días, remuneración vacacional e indemnización (triple vacacional).",
    url: "/pe/guias/vacaciones-truncas-no-gozadas-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "vacaciones-truncas-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "boleta-pago-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Boleta de pago de remuneraciones en Excel (Perú)",
    descripcionCorta: "Ingresos, asignación familiar, ONP/AFP, renta de quinta y aporte EsSalud.",
    url: "/pe/guias/boleta-de-pago-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "boleta-de-pago-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "utilidades-pe",
    tipo: "plantilla-excel",
    pais: "pe",
    area: "nomina",
    titulo: "Participación de utilidades en Excel (Perú)",
    descripcionCorta: "Distribución 50 % días laborados y 50 % remuneraciones según porcentaje por actividad (D.L. 892).",
    url: "/pe/guias/calcular-utilidades-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "utilidades-peru-2026", formato: "xlsx" },
    estado: "publicado",
  },
  // ── Argentina (hub se publica en Fase 2) ──────────────────────────────────
  {
    id: "aguinaldo-ar",
    tipo: "plantilla-excel",
    pais: "ar",
    area: "nomina",
    titulo: "Aguinaldo (SAC) en Excel (Argentina)",
    descripcionCorta: "50 % de la mejor remuneración mensual del semestre o proporcional por días trabajados.",
    url: "/ar/guias/calcular-aguinaldo-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "aguinaldo-sac-argentina-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "recibo-sueldo-ar",
    tipo: "plantilla-excel",
    pais: "ar",
    area: "nomina",
    titulo: "Recibo de sueldo en Excel (Argentina)",
    descripcionCorta: "Haberes remunerativos, aportes (jubilación 11 %, Ley 19.032 3 %, obra social 3 %) y sueldo neto.",
    url: "/ar/guias/recibo-de-sueldo-excel-argentina",
    cursoSlug: "excel",
    plantilla: { recursoId: "recibo-de-sueldo-argentina-2026", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "vacaciones-ar",
    tipo: "plantilla-excel",
    pais: "ar",
    area: "nomina",
    titulo: "Vacaciones en Excel (Argentina, LCT Art. 150)",
    descripcionCorta: "Días por antigüedad (14 a 35 días), plus vacacional (divisor 25) y liquidación en el recibo.",
    url: "/ar/guias/calcular-vacaciones-excel-argentina",
    cursoSlug: "excel",
    plantilla: { recursoId: "vacaciones-argentina-2026", formato: "xlsx" },
    estado: "publicado",
  },
  // ── Uruguay (hub se publica en Fase 2) ────────────────────────────────────
  {
    id: "salario-vacacional-uy",
    tipo: "plantilla-excel",
    pais: "uy",
    area: "nomina",
    titulo: "Salario vacacional y licencia en Excel (Uruguay)",
    descripcionCorta: "Días de licencia (20 base + antigüedad) y 100 % del jornal líquido según Leyes 12.590 y 16.101.",
    url: "/uy/guias/salario-vacacional-excel-uruguay",
    cursoSlug: "excel",
    plantilla: { recursoId: "salario-vacacional-uruguay", formato: "xlsx" },
    estado: "publicado",
  },
  // ── Otras plantillas Excel / IA / Finanzas / Ventas / Inventario ──────────
  {
    id: "claude-para-excel-practica",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "ia",
    titulo: "Excel de práctica con Claude (10 casos)",
    descripcionCorta: "10 hojas con datos ficticios y prompts para limpiar, formular, conciliar y resumir con Claude en Excel.",
    url: "/guias/claude-para-excel-complemento",
    cursoSlug: "claude",
    plantilla: { recursoId: "claude-para-excel-practica", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "control-ventas-excel",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "ventas",
    titulo: "Control de ventas en Excel",
    descripcionCorta: "Registro diario de ventas, metas por vendedor y resumen automático mensual.",
    url: "/guias/control-de-ventas-en-excel",
    cursoSlug: "excel",
    plantilla: { recursoId: "control-ventas-excel-plantilla", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "sumar-si-conjunto-ventas",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "ventas",
    titulo: "Ejercicios SUMAR.SI.CONJUNTO de ventas en Excel",
    descripcionCorta: "Casos prácticos para sumar ventas por vendedor, región y rango de fechas.",
    url: "/guias/sumar-si-conjunto-excel-ventas",
    cursoSlug: "excel",
    plantilla: { recursoId: "sumar-si-conjunto-ventas-excel", formato: "xlsx" },
    estado: "publicado",
  },
  {
    id: "flujo-caja-excel",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "finanzas",
    titulo: "Flujo de caja en Excel",
    descripcionCorta: "Ingresos, egresos operacionales, saldo acumulado y proyección mensual.",
    url: "/guias/como-hacer-flujo-de-caja-en-excel",
    cursoSlug: "excel",
    estado: "publicado",
  },
  {
    id: "inventario-excel",
    tipo: "plantilla-excel",
    pais: "cl",
    area: "inventario",
    titulo: "Control de inventario en Excel (entradas y salidas)",
    descripcionCorta: "Kardex simple de stock inicial, movimientos y alerta de reposición.",
    url: "/guias/inventario-en-excel-entradas-y-salidas",
    cursoSlug: "excel",
    estado: "publicado",
  },
  // ── Packs de Power BI, SQL y Python (/plantillas/*) ───────────────────────
  {
    id: "pbix-ventas",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "ventas",
    titulo: "Plantilla Power BI de ventas gratis (CSV + DAX)",
    descripcionCorta: "Dataset comercial LATAM y 16 medidas DAX (Margen %, YoY, YTD, Ticket Promedio y Ranking).",
    url: "/plantillas/dashboard-ventas-power-bi",
    cursoSlug: "power-bi",
    plantilla: { recursoId: "dashboard-ventas-power-bi", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pbix-rrhh",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "rrhh",
    titulo: "Plantilla Power BI de RR. HH. gratis (CSV + DAX)",
    descripcionCorta: "Nómina sintética de 65 colaboradores y 11 medidas DAX de dotación, rotación y ausentismo.",
    url: "/plantillas/rrhh-dotacion-rotacion-power-bi",
    cursoSlug: "power-bi",
    plantilla: { recursoId: "rrhh-dotacion-rotacion-power-bi", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pbix-inventario",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "inventario",
    titulo: "Plantilla Power BI de inventario gratis (CSV + DAX)",
    descripcionCorta: "Dataset multi-bodega de 30 SKUs y 12 medidas DAX para cobertura, quiebre de stock y ABC.",
    url: "/plantillas/control-inventario-stock-power-bi",
    cursoSlug: "power-bi",
    plantilla: { recursoId: "control-inventario-stock-power-bi", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pbix-flujo-caja",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "finanzas",
    titulo: "Plantilla Power BI de flujo de caja gratis (CSV + DAX)",
    descripcionCorta: "Dataset financiero Real vs Presupuesto y 14 medidas DAX de EBITDA, flujo neto y morosidad.",
    url: "/plantillas/flujo-caja-finanzas-power-bi",
    cursoSlug: "power-bi",
    plantilla: { recursoId: "flujo-caja-finanzas-power-bi", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pbix-mineria-oee",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "inventario",
    titulo: "Plantilla Power BI de OEE para minería gratis (CSV + DAX)",
    descripcionCorta: "72 turnos de flota CAEX y palas con 14 medidas DAX de OEE, disponibilidad, MTBF y MTTR.",
    url: "/plantillas/oee-mantenimiento-mineria-power-bi",
    cursoSlug: "analitica-mineria",
    plantilla: { recursoId: "oee-mantenimiento-mineria-power-bi", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pack-sql-entrevistas",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "contabilidad",
    titulo: "40 ejercicios de SQL Server resueltos (.sql)",
    descripcionCorta: "Script T-SQL autocontenido con 5 tablas y 40 consultas resueltas para entrevistas.",
    url: "/plantillas/ejercicios-sql-server-entrevistas",
    cursoSlug: "sql-server",
    plantilla: { recursoId: "ejercicios-sql-server-entrevistas", formato: "sql" },
    estado: "publicado",
  },
  {
    id: "pack-35-dax",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "contabilidad",
    titulo: "Pack de 35 patrones DAX listos (.dax)",
    descripcionCorta: "35 medidas DAX comentadas: Time Intelligence, iteradores X, rankings y patrones LATAM.",
    url: "/plantillas/guia-practica-dax-ejercicios",
    cursoSlug: "power-bi",
    plantilla: { recursoId: "guia-practica-dax-ejercicios", formato: "csv-dax" },
    estado: "publicado",
  },
  {
    id: "pack-python-pandas",
    tipo: "plantilla-pbix",
    pais: "cl",
    area: "contabilidad",
    titulo: "Limpieza de Excel y CSV con Python Pandas (.ipynb)",
    descripcionCorta: "Jupyter Notebook y CSV sucio realista para normalizar fechas, montos y exportar a Excel.",
    url: "/plantillas/limpieza-excel-python-pandas",
    cursoSlug: "python",
    plantilla: { recursoId: "limpieza-excel-python-pandas", formato: "ipynb" },
    estado: "publicado",
  },
];

export function recursosPublicadosPorPais(pais: PaisGuiaPasoAPaso): RecursoCatalogo[] {
  return RECURSOS.filter((r) => r.estado === "publicado" && r.pais === pais);
}

export function recursosCalculadorasHubPorPais(pais: PaisGuiaPasoAPaso): RecursoCatalogo[] {
  const areaSet = new Set<AreaRecurso>(AREAS_CALCULADORAS);
  return RECURSOS.filter(
    (r) => r.estado === "publicado" && r.pais === pais && areaSet.has(r.area)
  );
}

export function paisesConHubCalculadoras(): PaisGuiaPasoAPaso[] {
  const todos: PaisGuiaPasoAPaso[] = ["cl", "mx", "co", "pe", "ar", "uy"];
  return todos.filter(
    (pais) =>
      PAISES_HUB_ACTIVOS.has(pais) && recursosCalculadorasHubPorPais(pais).length >= 2
  );
}

export function tieneHubCalculadoras(pais: PaisGuiaPasoAPaso): boolean {
  return paisesConHubCalculadoras().includes(pais);
}
