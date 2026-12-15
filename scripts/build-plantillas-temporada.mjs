#!/usr/bin/env node
/**
 * Genera las 7 plantillas Excel (.xlsx) de temporada (enero-marzo 2027)
 * con fórmulas vivas sin macros y hoja `Parametros`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const FILL_HEADER = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F172A" } };
const FILL_SECTION = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE2E8F0" } };
const FILL_INPUT = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF9C3" } };
const FILL_TOTAL = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } };
const FONT_HEADER = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
const FONT_BOLD = { bold: true, size: 11 };

const FMT_MONEY = '"$"#,##0';
const FMT_PEN = '"S/ "#,##0';
const FMT_UYU = '"$U "#,##0';
const FMT_PCT = "0.00%";
const FMT_INT = "#,##0";
const FMT_DEC = "0.00";
const FMT_DATE = "yyyy-mm-dd";

function estiloEncabezado(row) {
  row.eachCell((cell) => {
    cell.fill = FILL_HEADER;
    cell.font = FONT_HEADER;
    cell.alignment = { vertical: "middle", horizontal: "left" };
  });
  row.height = 24;
}

function estiloSeccion(row) {
  row.eachCell((cell) => {
    cell.fill = FILL_SECTION;
    cell.font = FONT_BOLD;
  });
}

function celdaInput(cell, numFmt) {
  cell.fill = FILL_INPUT;
  cell.protection = { locked: false };
  if (numFmt) cell.numFmt = numFmt;
}

function celdaResultado(cell, numFmt) {
  cell.fill = FILL_TOTAL;
  cell.font = FONT_BOLD;
  if (numFmt) cell.numFmt = numFmt;
}

async function proteger(ws) {
  await ws.protect("", {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatCells: false,
    insertRows: false,
    deleteRows: false,
  });
}

function outPath(...parts) {
  const full = path.join(ROOT, "public", ...parts);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  return full;
}

// 1. Chile — Vacaciones y feriado legal
async function buildVacacionesCl() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Vacaciones");
  ws.columns = [{ width: 46 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Vacaciones y Feriado Legal Chile", "Valor", "Detalle / fórmula"]));
  estiloSeccion(ws.addRow(["Antecedentes del trabajador", "", ""]));

  ws.addRow(["Fecha de ingreso", new Date("2015-03-01T12:00:00Z"), "Editable (amarillo)"]);
  celdaInput(ws.getCell("B3"), FMT_DATE);
  ws.addRow(["Fecha de inicio de vacaciones", new Date("2027-01-11T12:00:00Z"), "Día hábil de inicio"]);
  celdaInput(ws.getCell("B4"), FMT_DATE);
  ws.addRow(["Días hábiles a tomar", 10, "Lunes a viernes (sábado inhábil Art. 69)"]);
  celdaInput(ws.getCell("B5"), FMT_INT);
  ws.addRow(["Años cotizados con empleadores anteriores (máx. 10)", 2, "Art. 68 Cód. Trabajo (tope 10 años previos)"]);
  celdaInput(ws.getCell("B6"), FMT_INT);
  ws.addRow(["Días hábiles ya tomados en períodos previos", 150, "Historial acumulado"]);
  celdaInput(ws.getCell("B7"), FMT_DEC);
  ws.addRow(["Remuneración íntegra mensual (CLP)", 1400000, "Sueldo fijo o promedio últimos 3 meses variables (Art. 71)"]);
  celdaInput(ws.getCell("B8"), FMT_MONEY);

  estiloSeccion(ws.addRow(["Cálculo de días y feriado progresivo", "", ""]));
  ws.addRow(["Años completos en empresa actual", { formula: 'DATEDIF(B3,B4,"Y")' }, "Antigüedad en empleador actual"]);
  ws.getCell("B10").numFmt = FMT_INT;
  ws.addRow([
    "Años totales computables para progresivo",
    { formula: "MIN(B6,Parametros!B4)+B10" },
    "Máximo 10 años anteriores + años actuales",
  ]);
  ws.getCell("B11").numFmt = FMT_INT;
  ws.addRow([
    "Días de feriado progresivo adicionales",
    { formula: "MAX(0,INT((B11-Parametros!B4)/Parametros!B5))" },
    "1 día adicional cada 3 años sobre 10 base (Art. 68)",
  ]);
  ws.getCell("B12").numFmt = FMT_INT;
  ws.addRow([
    "Días hábiles anuales totales (base + progresivo)",
    { formula: "Parametros!B2+B12" },
    "15 días hábiles base + progresivo",
  ]);
  ws.getCell("B13").numFmt = FMT_INT;
  ws.addRow([
    "Días hábiles devengados acumulados",
    {
      formula:
        'ROUND((DATEDIF(B3,B4,"M")+DATEDIF(B3,B4,"MD")/Parametros!B7)*(B13/12),2)',
    },
    "Proporcional acumulado desde ingreso",
  ]);
  ws.getCell("B14").numFmt = FMT_DEC;
  ws.addRow([
    "Saldo de días hábiles antes de este descanso",
    { formula: "MAX(0,B14-B7)" },
    "Devengados - tomados",
  ]);
  ws.getCell("B15").numFmt = FMT_DEC;
  ws.addRow([
    "Último día hábil de vacaciones",
    { formula: 'WORKDAY.INTL(B4,B5-1,1,Feriados_Chile!$A$2:$A$20)' },
    "Excluye sábados, domingos y feriados",
  ]);
  ws.getCell("B16").numFmt = FMT_DATE;
  ws.addRow([
    "Fecha de regreso al trabajo",
    { formula: 'WORKDAY.INTL(B16,1,1,Feriados_Chile!$A$2:$A$20)' },
    "Día hábil siguiente",
  ]);
  ws.getCell("B17").numFmt = FMT_DATE;
  ws.addRow([
    "Días corridos del período de descanso",
    { formula: "B17-B4" },
    "Incluye fines de semana y feriados intermedios",
  ]);
  ws.getCell("B18").numFmt = FMT_INT;

  estiloSeccion(ws.addRow(["Pago y saldo", "", ""]));
  ws.addRow([
    "Remuneración equivalente por días de descanso (CLP)",
    { formula: "ROUND(B18*(B8/Parametros!B7),0)" },
    "Días corridos * (Remuneración íntegra / 30)",
  ]);
  celdaResultado(ws.getCell("B20"), FMT_MONEY);
  ws.addRow([
    "Saldo pendiente tras estas vacaciones (días hábiles)",
    { formula: "MAX(0,B15-B5)" },
    "Saldo disponible restante",
  ]);
  celdaResultado(ws.getCell("B21"), FMT_DEC);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 42 }, { width: 14 }, { width: 20 }, { width: 58 }];
  estiloEncabezado(p.addRow(["Parámetro Chile", "Valor", "Vigencia", "Fuente oficial (URL)"]));
  p.addRow(["Feriado legal básico (días hábiles)", 15, "Vigente", "https://www.bcn.cl/leychile/navegar?idNorma=207436"]);
  p.addRow(["Feriado regiones extremas (días hábiles)", 20, "Vigente", "https://www.bcn.cl/leychile/navegar?idNorma=207436"]);
  p.addRow(["Base años para feriado progresivo", 10, "Art. 68 Cód. Trabajo", "https://www.bcn.cl/leychile/navegar?idNorma=207436"]);
  p.addRow(["Frecuencia años progresivo (+1 día)", 3, "Art. 68 Cód. Trabajo", "https://www.bcn.cl/leychile/navegar?idNorma=207436"]);
  p.addRow(["Factor mensual base", 1.25, "15 / 12 meses", "https://www.dt.gob.cl"]);
  p.addRow(["Días base mensual", 30, "Criterio DT", "https://www.dt.gob.cl"]);

  const f = wb.addWorksheet("Feriados_Chile");
  f.columns = [{ width: 18 }, { width: 40 }];
  estiloEncabezado(f.addRow(["Fecha", "Feriado legal (editable)"]));
  f.addRow([new Date("2027-01-01T12:00:00Z"), "Año Nuevo"]);
  f.addRow([new Date("2027-03-26T12:00:00Z"), "Viernes Santo (referencial)"]);
  f.addRow([new Date("2027-05-01T12:00:00Z"), "Día del Trabajo"]);
  f.addRow([new Date("2027-05-21T12:00:00Z"), "Glorias Navales"]);
  f.getColumn(1).numFmt = FMT_DATE;

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("plantillas", "guias", "vacaciones-feriado-legal-chile.xlsx"));
}

// 2. Argentina — Vacaciones LCT 20.744
async function buildVacacionesAr() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Vacaciones");
  ws.columns = [{ width: 46 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Vacaciones Argentina (LCT 20.744)", "Valor", "Detalle / fórmula"]));
  ws.addRow(["Fecha de ingreso", new Date("2020-04-10T12:00:00Z"), "Editable (amarillo)"]);
  celdaInput(ws.getCell("B2"), FMT_DATE);
  ws.addRow(["Fecha de cálculo (al 31/12 del año)", new Date("2026-12-31T12:00:00Z"), "Art. 150 al 31/12"]);
  celdaInput(ws.getCell("B3"), FMT_DATE);
  ws.addRow(["Sueldo mensual bruto habitual (ARS)", 1200000, "Remuneración mensual"]);
  celdaInput(ws.getCell("B4"), FMT_MONEY);
  ws.addRow(["Días efectivamente trabajados en el año", 240, "Si < mitad de días hábiles, aplica 1 cada 20"]);
  celdaInput(ws.getCell("B5"), FMT_INT);
  ws.addRow(["Mínimo de días hábiles del año (mitad)", 125, "Umbral Art. 151 LCT"]);
  celdaInput(ws.getCell("B6"), FMT_INT);

  ws.addRow(["Antigüedad en años al 31/12", { formula: 'DATEDIF(B2,B3,"Y")' }, "Años completos"]);
  ws.getCell("B7").numFmt = FMT_INT;
  ws.addRow([
    "Días corridos según escala Art. 150",
    { formula: "IF(B5<B6,INT(B5/Parametros!B4),VLOOKUP(B7,Parametros!$A$7:$B$10,2,TRUE))" },
    "14 / 21 / 28 / 35 días o 1 cada 20 días trabajados",
  ]);
  celdaResultado(ws.getCell("B8"), FMT_INT);
  ws.addRow(["Valor día vacacional (Sueldo / 25)", { formula: "ROUND(B4/Parametros!B2,2)" }, "Art. 155 LCT"]);
  ws.getCell("B9").numFmt = FMT_MONEY;
  ws.addRow(["Valor día normal (Sueldo / 30)", { formula: "ROUND(B4/Parametros!B3,2)" }, "Referencia mes común"]);
  ws.getCell("B10").numFmt = FMT_MONEY;
  ws.addRow(["Importe bruto de vacaciones", { formula: "ROUND(B8*B9,0)" }, "Días * (Sueldo / 25)"]);
  celdaResultado(ws.getCell("B11"), FMT_MONEY);
  ws.addRow(["Plus vacacional bruto", { formula: "ROUND(B8*(B9-B10),0)" }, "Diferencia entre divisor 25 y divisor 30"]);
  celdaResultado(ws.getCell("B12"), FMT_MONEY);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 38 }, { width: 16 }, { width: 58 }];
  estiloEncabezado(p.addRow(["Parámetro LCT 20.744", "Valor", "Fuente oficial (URL)"]));
  p.addRow(["Divisor vacaciones mensualizados (Art. 155)", 25, "https://servicios.infoleg.gob.ar"]);
  p.addRow(["Divisor mes habitual", 30, "https://servicios.infoleg.gob.ar"]);
  p.addRow(["Días trabajados por cada 1 de vacaciones (Art. 151)", 20, "https://servicios.infoleg.gob.ar"]);
  p.addRow([]);
  estiloEncabezado(p.addRow(["Antigüedad desde (años)", "Días corridos", "Art. 150 LCT"]));
  p.addRow([0, 14, "Hasta 5 años"]);
  p.addRow([5.01, 21, "Más de 5 años y hasta 10 años"]);
  p.addRow([10.01, 28, "Más de 10 años y hasta 20 años"]);
  p.addRow([20.01, 35, "Más de 20 años"]);

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("ar", "plantillas", "vacaciones-argentina.xlsx"));
}

// 3. Uruguay — Salario vacacional (Leyes 12.590 y 16.101)
async function buildSalarioVacacionalUy() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Salario_Vacacional");
  ws.columns = [{ width: 46 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Salario Vacacional Uruguay (Leyes 12.590 y 16.101)", "Valor", "Detalle / fórmula"]));
  ws.addRow(["Sueldo nominal mensual ($U)", 60000, "Editable (amarillo)"]);
  celdaInput(ws.getCell("B2"), FMT_UYU);
  ws.addRow(["Años de antigüedad en la empresa", 6, "Editable (amarillo)"]);
  celdaInput(ws.getCell("B3"), FMT_INT);
  ws.addRow(["Tasa FONASA aplicable (%)", 0.045, "Editable según situación familiar (BPS)"]);
  celdaInput(ws.getCell("B4"), FMT_PCT);
  ws.addRow(["Días de licencia generados en egreso (opcional)", 10, "Para cálculo de licencia no gozada"]);
  celdaInput(ws.getCell("B5"), FMT_DEC);

  ws.addRow([
    "Días de licencia anual por antigüedad",
    {
      formula:
        "Parametros!B2+IF(B3>=Parametros!B3,1+INT((B3-Parametros!B3)/Parametros!B4),0)",
    },
    "20 días base + 1 a los 5 años + 1 cada 4 años (Ley 12.590)",
  ]);
  ws.getCell("B6").numFmt = FMT_INT;
  ws.addRow([
    "Total aportes personales (%)",
    { formula: "Parametros!B5+B4+Parametros!B6" },
    "Montepío (15 %) + FONASA + FRL (0,1 %)",
  ]);
  ws.getCell("B7").numFmt = FMT_PCT;
  ws.addRow(["Jornal nominal de licencia ($U)", { formula: "ROUND(B2/30,2)" }, "Sueldo nominal / 30"]);
  ws.getCell("B8").numFmt = FMT_UYU;
  ws.addRow(["Jornal líquido de licencia ($U)", { formula: "ROUND(B8*(1-B7),2)" }, "Nominal * (1 - aportes personales)"]);
  ws.getCell("B9").numFmt = FMT_UYU;
  ws.addRow([
    "Salario vacacional total (100 % líquido, Ley 16.101)",
    { formula: "ROUND(B6*B9,0)" },
    "Exento de aportes BPS/FONASA/FRL; paga IRPF",
  ]);
  celdaResultado(ws.getCell("B10"), FMT_UYU);
  ws.addRow([
    "Licencia no gozada nominal (egreso)",
    { formula: "ROUND(B5*B8,0)" },
    "Días generados * jornal nominal",
  ]);
  celdaResultado(ws.getCell("B11"), FMT_UYU);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 42 }, { width: 14 }, { width: 58 }];
  estiloEncabezado(p.addRow(["Parámetro Uruguay", "Valor", "Fuente oficial (URL)"]));
  p.addRow(["Días base de licencia anual", 20, "https://www.impo.com.uy/bases/leyes/12590-1958"]);
  p.addRow(["Años para primer día adicional", 5, "https://www.impo.com.uy/bases/leyes/12590-1958"]);
  p.addRow(["Frecuencia años adicionales", 4, "https://www.impo.com.uy/bases/leyes/12590-1958"]);
  p.addRow(["Montepío jubilatorio personal", 0.15, "https://www.bps.gub.uy"]);
  p.addRow(["FRL personal", 0.001, "https://www.bps.gub.uy"]);

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("uy", "plantillas", "salario-vacacional-uruguay.xlsx"));
}

// 4. Colombia — Retención en la fuente salarios Art. 383
async function buildRetencionCo() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Retencion");
  ws.columns = [{ width: 48 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Retención en la Fuente Salarios Colombia (Art. 383)", "Valor", "Detalle / fórmula"]));
  ws.addRow(["Salario mensual bruto (COP)", 9500000, "Editable (amarillo)"]);
  celdaInput(ws.getCell("B2"), FMT_MONEY);
  ws.addRow(["Otros pagos laborales gravables del mes (COP)", 0, "Comisiones / bonos salariales"]);
  celdaInput(ws.getCell("B3"), FMT_MONEY);
  ws.addRow(["Deducciones Art. 387 (dependientes / prepagada / vivienda)", 0, "Sujetas al límite global 40 % / 1.340 UVT"]);
  celdaInput(ws.getCell("B4"), FMT_MONEY);

  ws.addRow(["Total ingresos brutos del mes (COP)", { formula: "B2+B3" }, "Suma salario + otros"]);
  ws.getCell("B5").numFmt = FMT_MONEY;
  ws.addRow([
    "Aporte obligatorio salud + pensión (8 %)",
    { formula: "ROUND(B5*(Parametros!B3+Parametros!B4),0)" },
    "Ingresos no constitutivos de renta (INCRNGO)",
  ]);
  ws.getCell("B6").numFmt = FMT_MONEY;
  ws.addRow([
    "Aporte FSP (desde 4 SMMLV, estimado 1 %)",
    { formula: "IF(B5>=Parametros!B5*4,ROUND(B5*0.01,0),0)" },
    "INCRNGO desde 4 SMMLV",
  ]);
  ws.getCell("B7").numFmt = FMT_MONEY;
  ws.addRow(["Ingreso neto (Bruto - INCRNGO)", { formula: "B5-B6-B7" }, "Base para límite del 40 %"]);
  ws.getCell("B8").numFmt = FMT_MONEY;
  ws.addRow([
    "Renta exenta 25 % (tope mensual 790/12 UVT)",
    { formula: "ROUND(MIN((B8-B4)*Parametros!B6,Parametros!B7*Parametros!B2/12),0)" },
    "Art. 206 num. 10 (máx. 790 UVT anuales)",
  ]);
  ws.getCell("B9").numFmt = FMT_MONEY;
  ws.addRow([
    "Límite global deducciones + exentas (MIN 40 %, 1340/12 UVT)",
    { formula: "ROUND(MIN(B8*Parametros!B8,Parametros!B9*Parametros!B2/12),0)" },
    "Art. 336 E.T.",
  ]);
  ws.getCell("B10").numFmt = FMT_MONEY;
  ws.addRow([
    "Deducciones y rentas exentas aceptadas (COP)",
    { formula: "MIN(B4+B9,B10)" },
    "Aplicando tope global",
  ]);
  ws.getCell("B11").numFmt = FMT_MONEY;
  ws.addRow(["Base gravable mensual en COP", { formula: "MAX(0,B8-B11)" }, "Ingreso neto - aceptadas"]);
  ws.getCell("B12").numFmt = FMT_MONEY;
  ws.addRow(["Base gravable mensual en UVT", { formula: "ROUND(B12/Parametros!B2,2)" }, "Base COP / UVT"]);
  ws.getCell("B13").numFmt = FMT_DEC;
  ws.addRow([
    "Retención en la fuente mensual (UVT)",
    {
      formula:
        "ROUND((B13-VLOOKUP(B13,Parametros!$A$12:$D$18,1,TRUE))*VLOOKUP(B13,Parametros!$A$12:$D$18,3,TRUE)+VLOOKUP(B13,Parametros!$A$12:$D$18,4,TRUE),2)",
    },
    "Tabla Art. 383 E.T.",
  ]);
  ws.getCell("B14").numFmt = FMT_DEC;
  ws.addRow([
    "Retención en la fuente a descontar (COP)",
    { formula: "ROUND(B14*Parametros!B2,0)" },
    "Retención UVT * Valor UVT",
  ]);
  celdaResultado(ws.getCell("B15"), FMT_MONEY);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 38 }, { width: 16 }, { width: 22 }, { width: 52 }];
  estiloEncabezado(p.addRow(["Parámetro Colombia", "Valor", "Vigencia", "Fuente oficial"]));
  p.addRow(["UVT (provisional 2026 hasta resolución 2027)", 52374, "2026 (Provisional)", "https://www.dian.gov.co"]);
  p.addRow(["Salud empleado", 0.04, "Vigente", "https://www.mintrabajo.gov.co"]);
  p.addRow(["Pensión empleado", 0.04, "Vigente", "https://www.mintrabajo.gov.co"]);
  p.addRow(["SMMLV (provisional 2026)", 1750905, "2026 (Provisional)", "https://www.mintrabajo.gov.co"]);
  p.addRow(["Renta exenta laboral", 0.25, "Art. 206 num. 10", "https://www.dian.gov.co"]);
  p.addRow(["Tope anual renta exenta 25 % (UVT)", 790, "Ley 2277 de 2022", "https://www.dian.gov.co"]);
  p.addRow(["Límite global porcentaje", 0.4, "Art. 336 E.T.", "https://www.dian.gov.co"]);
  p.addRow(["Límite global anual (UVT)", 1340, "Art. 336 E.T.", "https://www.dian.gov.co"]);

  p.addRow([]);
  estiloEncabezado(p.addRow(["Desde UVT", "Hasta UVT", "Tarifa marginal", "Impuesto base (UVT) — Art. 383"]));
  const tramos = [
    [0, 95, 0, 0],
    [95, 150, 0.19, 0],
    [150, 360, 0.28, 10],
    [360, 640, 0.33, 69],
    [640, 945, 0.35, 162],
    [945, 2300, 0.37, 268],
    [2300, 999999, 0.39, 770],
  ];
  for (const r of tramos) {
    const row = p.addRow(r);
    row.getCell(3).numFmt = FMT_PCT;
  }

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("co", "plantillas", "retencion-fuente-salarios-colombia.xlsx"));
}

// 5. Chile — Operación Renta 2027 (AT 2027)
async function buildOperacionRentaCl() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Operacion_Renta");
  ws.columns = [{ width: 48 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Operación Renta AT 2027 (Rentas 2026 — Chile)", "Valor", "Detalle / fórmula"]));
  ws.addRow(["Sueldos anuales netos tributables (CLP)", 18000000, "Suma bases tributables año 2026"]);
  celdaInput(ws.getCell("B2"), FMT_MONEY);
  ws.addRow(["Impuesto Único retenido por empleador (CLP)", 450000, "Crédito por Impuesto Único pagado"]);
  celdaInput(ws.getCell("B3"), FMT_MONEY);
  ws.addRow(["Boletas de honorarios brutas año 2026 (CLP)", 6000000, "Total bruto emitido en 2026"]);
  celdaInput(ws.getCell("B4"), FMT_MONEY);
  ws.addRow(["Retenciones de honorarios 2026 (CLP)", { formula: "ROUND(B4*Parametros!B3,0)" }, "15,25 % Ley 21.133 (editable si difiere)"]);
  celdaInput(ws.getCell("B5"), FMT_MONEY);

  ws.addRow([
    "Gasto presunto 30 % honorarios (tope 15 UTA)",
    { formula: "ROUND(MIN(B4*0.3,15*Parametros!B2),0)" },
    "Art. 50 LIR",
  ]);
  ws.getCell("B6").numFmt = FMT_MONEY;
  ws.addRow(["Honorarios tributables (Bruto - Gasto presunto)", { formula: "MAX(0,B4-B6)" }, "Renta líquida de honorarios"]);
  ws.getCell("B7").numFmt = FMT_MONEY;
  ws.addRow(["Base imponible Global Complementario (CLP)", { formula: "B2+B7" }, "Sueldos + honorarios netos"]);
  ws.getCell("B8").numFmt = FMT_MONEY;
  ws.addRow(["Base imponible en UTA", { formula: "B8/Parametros!B2" }, "Base CLP / UTA"]);
  ws.getCell("B9").numFmt = FMT_DEC;
  ws.addRow([
    "Impuesto Global Complementario determinado (CLP)",
    {
      formula:
        "ROUND(MAX(0,(B8*VLOOKUP(B9,Parametros!$A$6:$D$13,3,TRUE))-(VLOOKUP(B9,Parametros!$A$6:$D$13,4,TRUE)*Parametros!B2)),0)",
    },
    "Tabla por tramos en UTA",
  ]);
  ws.getCell("B10").numFmt = FMT_MONEY;
  ws.addRow(["Total créditos y retenciones (I. Único + Honorarios)", { formula: "B3+B5" }, "Pagos provisionales / créditos"]);
  ws.getCell("B11").numFmt = FMT_MONEY;
  ws.addRow([
    "Saldo final (+ a pagar / - devolución)",
    { formula: "B10-B11" },
    "Negativo = devolución estimada; positivo = saldo a pagar",
  ]);
  celdaResultado(ws.getCell("B12"), FMT_MONEY);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 38 }, { width: 16 }, { width: 22 }, { width: 52 }];
  estiloEncabezado(p.addRow(["Parámetro Chile AT 2027", "Valor", "Vigencia", "Fuente oficial"]));
  p.addRow(["UTA referencial (dic 2026 provisional)", 873624, "Provisional AT 2027", "https://www.sii.cl"]);
  p.addRow(["Tasa retención honorarios 2026", 0.1525, "Año comercial 2026", "https://www.sii.cl"]);
  p.getCell("B3").numFmt = FMT_PCT;

  p.addRow([]);
  estiloEncabezado(p.addRow(["Desde UTA", "Hasta UTA", "Factor", "Rebaja (UTA)"]));
  const tramos = [
    [0, 13.5, 0, 0],
    [13.5, 30, 0.04, 0.54],
    [30, 50, 0.08, 1.74],
    [50, 70, 0.135, 4.49],
    [70, 90, 0.23, 11.14],
    [90, 120, 0.304, 17.8],
    [120, 310, 0.35, 23.32],
    [310, 999999, 0.4, 38.82],
  ];
  for (const r of tramos) p.addRow(r);

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("plantillas", "guias", "operacion-renta-2027-chile.xlsx"));
}

// 6. México — Declaración Anual Personas Físicas (Ejercicio 2026)
async function buildDeclaracionMx() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Declaracion_Anual");
  ws.columns = [{ width: 48 }, { width: 22 }, { width: 52 }];

  estiloEncabezado(ws.addRow(["Declaración Anual Personas Físicas (Ejercicio 2026)", "Valor", "Detalle / fórmula"]));
  ws.addRow(["Ingresos acumulables por sueldos y salarios (MXN)", 480000, "Ejercicio 2026"]);
  celdaInput(ws.getCell("B2"), FMT_MONEY);
  ws.addRow(["Otros ingresos acumulables (MXN)", 0, "Honorarios / arrendamiento / intereses"]);
  celdaInput(ws.getCell("B3"), FMT_MONEY);
  ws.addRow(["Ingresos exentos del ejercicio (ej. aguinaldo 30 UMA)", 3519.3, "Art. 93 LISR"]);
  celdaInput(ws.getCell("B4"), FMT_MONEY);
  ws.addRow(["Deducciones personales Art. 151 capturadas (MXN)", 45000, "Honorarios médicos, colegiaturas, etc."]);
  celdaInput(ws.getCell("B5"), FMT_MONEY);
  ws.addRow(["ISR retenido por empleador / pagos provisionales", 78000, "Constancias / CFDI 2026"]);
  celdaInput(ws.getCell("B6"), FMT_MONEY);

  ws.addRow(["Total de ingresos del ejercicio (MXN)", { formula: "B2+B3+B4" }, "Incluye exentos para el límite 15 %"]);
  ws.getCell("B7").numFmt = FMT_MONEY;
  ws.addRow([
    "Tope máximo deducciones personales (MIN 5 UMA, 15 %)",
    { formula: "ROUND(MIN(5*Parametros!B2,B7*Parametros!B3),2)" },
    "Art. 151 último párrafo LISR",
  ]);
  ws.getCell("B8").numFmt = FMT_MONEY;
  ws.addRow(["Deducciones personales deducibles", { formula: "MIN(B5,B8)" }, "Aplicando límite global"]);
  ws.getCell("B9").numFmt = FMT_MONEY;
  ws.addRow(["Base gravable anual (MXN)", { formula: "MAX(0,(B2+B3)-B9)" }, "Acumulables - deducciones"]);
  ws.getCell("B10").numFmt = FMT_MONEY;
  ws.addRow([
    "ISR anual causado (Art. 152 / Anexo 8 RMF 2026)",
    {
      formula:
        "ROUND((B10-VLOOKUP(B10,Parametros!$A$6:$D$16,1,TRUE))*VLOOKUP(B10,Parametros!$A$6:$D$16,4,TRUE)+VLOOKUP(B10,Parametros!$A$6:$D$16,3,TRUE),2)",
    },
    "(Excedente * %) + cuota fija",
  ]);
  ws.getCell("B11").numFmt = FMT_MONEY;
  ws.addRow([
    "Saldo anual (+ a cargo / - a favor)",
    { formula: "ROUND(B11-B6,2)" },
    "Negativo = saldo a favor",
  ]);
  celdaResultado(ws.getCell("B12"), FMT_MONEY);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 38 }, { width: 16 }, { width: 22 }, { width: 52 }];
  estiloEncabezado(p.addRow(["Parámetro México 2026", "Valor", "Vigencia", "Fuente oficial"]));
  p.addRow(["UMA anual ejercicio 2026 (MXN)", 42794.64, "Ejercicio 2026", "https://www.inegi.org.mx/temas/uma/"]);
  p.addRow(["Tope % ingresos Art. 151", 0.15, "Vigente", "https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf"]);
  p.getCell("B3").numFmt = FMT_PCT;

  const mxParam = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "mx", "parametros-laborales-2026.json"), "utf8"));
  p.addRow([]);
  estiloEncabezado(p.addRow(["Límite inferior", "Límite superior", "Cuota fija", "% Excedente (Anexo 8 RMF 2026)"]));
  mxParam.isrArt96Mensual.tramos.forEach((t, idx) => {
    const inf = idx === 0 ? 0.01 : Number((t.limiteInferior * 12 - 0.11).toFixed(2));
    const sup = t.limiteSuperior === null ? 999999999 : Number((t.limiteSuperior * 12).toFixed(2));
    const cf = Number((t.cuotaFija * 12).toFixed(2));
    const row = p.addRow([inf, sup, cf, t.porcentajeExcedente / 100]);
    row.getCell(4).numFmt = FMT_PCT;
  });

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("mx", "plantillas", "declaracion-anual-personas-fisicas-mexico.xlsx"));
}

// 7. Perú — Utilidades (D.L. 892)
async function buildUtilidadesPe() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Utilidades");
  ws.columns = [{ width: 30 }, { width: 16 }, { width: 20 }, { width: 18 }, { width: 18 }, { width: 20 }];

  estiloEncabezado(ws.addRow(["Reparto de Utilidades Perú (D.L. 892)", "Valor", "", "", "", ""]));
  ws.addRow(["Renta neta anual antes de impuestos (S/)", 1200000, "", "", "", ""]);
  celdaInput(ws.getCell("B2"), FMT_PEN);
  ws.addRow(["Actividad económica", "Comercio / Minería / Restaurantes (8 %)", "", "", "", ""]);
  celdaInput(ws.getCell("B3"));
  ws.getCell("B3").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: [
      '"Pesquera / Telecom / Industrial (10 %),Comercio / Minería / Restaurantes (8 %),Otras actividades (5 %),Agraria 2026 (7.5 %)"',
    ],
  };
  ws.addRow([
    "Porcentaje de participación aplicable",
    { formula: "VLOOKUP(B3,Parametros!$A$6:$B$9,2,FALSE)" },
    "",
    "",
    "",
    "",
  ]);
  ws.getCell("B4").numFmt = FMT_PCT;
  ws.addRow(["Monto total a repartir (S/)", { formula: "ROUND(B2*B4,2)" }, "", "", "", ""]);
  ws.getCell("B5").numFmt = FMT_PEN;
  ws.addRow(["50 % por días laborados (S/)", { formula: "B5*0.5" }, "50 % por remuneraciones (S/)", { formula: "B5*0.5" }, "", ""]);
  ws.getCell("B6").numFmt = FMT_PEN;
  ws.getCell("D6").numFmt = FMT_PEN;

  ws.addRow([]);
  estiloEncabezado(
    ws.addRow([
      "Trabajador (ejemplo)",
      "Días laborados",
      "Remuneración anual (S/)",
      "Utilidad calculada (S/)",
      "Tope 18 sueldos (S/)",
      "Utilidad a pagar (S/)",
    ]),
  );

  const ej = [
    ["Ana Torres", 300, 72000],
    ["Luis Paredes", 280, 54000],
    ["Sofía Quispe", 240, 42000],
  ];
  ej.forEach((item, i) => {
    const r = 9 + i;
    const row = ws.addRow([
      item[0],
      item[1],
      item[2],
      { formula: `ROUND((B${r}/SUM($B$9:$B$11))*$B$6+(C${r}/SUM($C$9:$C$11))*$D$6,2)` },
      { formula: `ROUND((C${r}/12)*Parametros!$B$3,2)` },
      { formula: `MIN(D${r},E${r})` },
    ]);
    celdaInput(row.getCell(2), FMT_INT);
    celdaInput(row.getCell(3), FMT_PEN);
    row.getCell(4).numFmt = FMT_PEN;
    row.getCell(5).numFmt = FMT_PEN;
    celdaResultado(row.getCell(6), FMT_PEN);
  });

  const tot = ws.addRow([
    "Totales",
    { formula: "SUM(B9:B11)" },
    { formula: "SUM(C9:C11)" },
    { formula: "SUM(D9:D11)" },
    "",
    { formula: "SUM(F9:F11)" },
  ]);
  tot.font = FONT_BOLD;
  tot.getCell(2).numFmt = FMT_INT;
  tot.getCell(3).numFmt = FMT_PEN;
  tot.getCell(4).numFmt = FMT_PEN;
  celdaResultado(tot.getCell(6), FMT_PEN);

  const p = wb.addWorksheet("Parametros");
  p.columns = [{ width: 42 }, { width: 14 }, { width: 54 }];
  estiloEncabezado(p.addRow(["Parámetro Perú (D.L. 892)", "Valor", "Fuente oficial"]));
  p.addRow(["Umbral promedio trabajadores", 20, "https://www.gob.pe/mtpe"]);
  p.addRow(["Tope remuneraciones mensuales", 18, "https://www.gob.pe/mtpe"]);
  p.addRow(["Plazo días tras DJ anual", 30, "https://www.gob.pe/mtpe"]);
  p.addRow([]);
  estiloEncabezado(p.addRow(["Actividad económica", "Porcentaje", "Norma"]));
  p.addRow(["Pesquera / Telecom / Industrial (10 %)", 0.1, "D.L. 892 Art. 2"]);
  p.addRow(["Comercio / Minería / Restaurantes (8 %)", 0.08, "D.L. 892 Art. 2"]);
  p.addRow(["Otras actividades (5 %)", 0.05, "D.L. 892 Art. 2"]);
  p.addRow(["Agraria 2026 (7.5 %)", 0.075, "Ley 31110 (10 % desde 2027)"]);
  for (let r = 6; r <= 9; r++) p.getCell(`B${r}`).numFmt = FMT_PCT;

  await proteger(ws);
  await proteger(p);
  await wb.xlsx.writeFile(outPath("pe", "plantillas", "utilidades-peru.xlsx"));
}

async function main() {
  await buildVacacionesCl();
  await buildVacacionesAr();
  await buildSalarioVacacionalUy();
  await buildRetencionCo();
  await buildOperacionRentaCl();
  await buildDeclaracionMx();
  await buildUtilidadesPe();
  console.log("OK: 7 plantillas de temporada generadas");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
