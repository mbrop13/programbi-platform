#!/usr/bin/env node
/**
 * Genera las 2 plantillas Excel (.xlsx) laborales de Chile 2026
 * en `public/plantillas/guias/`, con fórmulas vivas sin macros y hoja `Parametros`.
 *
 * Requiere `exceljs` instalado en el repositorio principal.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "plantillas", "guias");

const FMT_CLP = '"$"#,##0';
const FMT_UF = '#,##0.00" UF"';
const FMT_PCT = "0.00%";
const FMT_INT = "#,##0";
const FMT_DEC = "0.00";
const FMT_DATE = "yyyy-mm-dd";

const FILL_HEADER = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF0F172A" },
};
const FILL_SECTION = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFE2E8F0" },
};
const FILL_INPUT = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFFEF9C3" },
};
const FILL_TOTAL = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFDCFCE7" },
};

const FONT_HEADER = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
const FONT_BOLD = { bold: true, size: 11 };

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

async function protegerHoja(ws) {
  await ws.protect("", {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatCells: false,
    insertRows: false,
    deleteRows: false,
  });
}

async function buildLiquidacionChile() {
  const wb = new ExcelJS.Workbook();

  // ── Hoja 1: Liquidacion ──────────────────────────────────────────────────
  const ws = wb.addWorksheet("Liquidacion");
  ws.columns = [
    { width: 44 },
    { width: 22 },
    { width: 52 },
  ];

  estiloEncabezado(ws.addRow(["Liquidación de Sueldo Chile (2026)", "Valor", "Detalle / fórmula"]));

  // Ficha trabajador
  estiloSeccion(ws.addRow(["Antecedentes del trabajador", "", ""]));
  ws.addRow(["Nombre trabajador (ejemplo)", "Camila Soto", "Editable (amarillo)"])
    .getCell(2).tap?.();
  celdaInput(ws.getCell("B3"));

  ws.addRow(["Tipo de contrato", "Indefinido", "Indefinido o Plazo Fijo"]);
  celdaInput(ws.getCell("B4"));
  ws.getCell("B4").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: ['"Indefinido,Plazo Fijo"'],
  };

  ws.addRow(["AFP", "Modelo", "Selecciona AFP según Previred"]);
  celdaInput(ws.getCell("B5"));
  ws.getCell("B5").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: ["=Parametros!$A$12:$A$18"],
  };

  ws.addRow(["Sistema de salud", "FONASA", "FONASA o ISAPRE"]);
  celdaInput(ws.getCell("B6"));
  ws.getCell("B6").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: ['"FONASA,ISAPRE"'],
  };

  ws.addRow(["Plan pactado Isapre (en UF, 0 si FONASA)", 0, "Solo aplica si Sistema = ISAPRE"]);
  celdaInput(ws.getCell("B7"), FMT_UF);

  // Haberes imponibles
  estiloSeccion(ws.addRow(["Haberes imponibles", "", ""]));
  ws.addRow(["Sueldo base (CLP)", 1200000, "Remuneración base mensual"]);
  celdaInput(ws.getCell("B9"), FMT_CLP);

  ws.addRow(["Gratificación legal (CLP)", 200000, "Tope o pactada"]);
  celdaInput(ws.getCell("B10"), FMT_CLP);

  ws.addRow(["Horas extra / bonos imponibles (CLP)", 0, "Otros haberes imponibles"]);
  celdaInput(ws.getCell("B11"), FMT_CLP);

  ws.addRow(["Total haberes imponibles (CLP)", { formula: "SUM(B9:B11)" }, "Base bruta afecta a cotizaciones"]);
  ws.getCell("B12").numFmt = FMT_CLP;
  ws.getCell("B12").font = FONT_BOLD;

  // Haberes no imponibles
  estiloSeccion(ws.addRow(["Haberes no imponibles", "", ""]));
  ws.addRow(["Asignación de colación (CLP)", 50000, "Exento de cotizaciones e impuesto"]);
  celdaInput(ws.getCell("B14"), FMT_CLP);

  ws.addRow(["Asignación de movilización (CLP)", 40000, "Exento de cotizaciones e impuesto"]);
  celdaInput(ws.getCell("B15"), FMT_CLP);

  ws.addRow(["Otros haberes no imponibles (CLP)", 0, "Viáticos / asignación familiar"]);
  celdaInput(ws.getCell("B16"), FMT_CLP);

  ws.addRow(["Total haberes no imponibles (CLP)", { formula: "SUM(B14:B16)" }, "Suma no imponible"]);
  ws.getCell("B17").numFmt = FMT_CLP;
  ws.getCell("B17").font = FONT_BOLD;

  ws.addRow(["Total haberes (CLP)", { formula: "B12+B17" }, "Imponibles + no imponibles"]);
  ws.getCell("B18").numFmt = FMT_CLP;
  ws.getCell("B18").font = FONT_BOLD;

  // Bases con tope UF
  estiloSeccion(ws.addRow(["Bases imponibles con tope UF", "", ""]));
  ws.addRow([
    "Base imponible AFP y Salud (CLP)",
    { formula: "ROUND(MIN(B12,Parametros!B5*Parametros!B3),0)" },
    "MIN(Total Imponible, Tope AFP/Salud UF * UF)",
  ]);
  ws.getCell("B20").numFmt = FMT_CLP;

  ws.addRow([
    "Base imponible Seguro de Cesantía AFC (CLP)",
    { formula: "ROUND(MIN(B12,Parametros!B6*Parametros!B3),0)" },
    "MIN(Total Imponible, Tope AFC UF * UF)",
  ]);
  ws.getCell("B21").numFmt = FMT_CLP;

  // Descuentos legales
  estiloSeccion(ws.addRow(["Descuentos legales", "", ""]));
  ws.addRow([
    "Descuento AFP (CLP)",
    { formula: "ROUND(B20*IFERROR(VLOOKUP(B5,Parametros!$A$12:$B$18,2,FALSE),0),0)" },
    "Base AFP * tasa total AFP en Parametros",
  ]);
  ws.getCell("B23").numFmt = FMT_CLP;

  ws.addRow([
    "Descuento Salud (CLP)",
    { formula: 'ROUND(IF(B6="FONASA",B20*Parametros!B7,MAX(B20*Parametros!B7,B7*Parametros!B3)),0)' },
    "7 % mínimo legal o plan Isapre en UF",
  ]);
  ws.getCell("B24").numFmt = FMT_CLP;

  ws.addRow([
    "Seguro de Cesantía AFC trabajador (CLP)",
    { formula: 'ROUND(IF(B4="Indefinido",B21*Parametros!B8,B21*Parametros!B9),0)' },
    "0,6 % contrato indefinido; 0 % plazo fijo",
  ]);
  ws.getCell("B25").numFmt = FMT_CLP;

  ws.addRow([
    "Base tributable / Renta líquida imponible (CLP)",
    { formula: "MAX(0,B12-(B23+B24+B25))" },
    "Total Imponible - (AFP + Salud + AFC)",
  ]);
  ws.getCell("B26").numFmt = FMT_CLP;

  ws.addRow([
    "Base tributable en UTM",
    { formula: "B26/Parametros!B4" },
    "Base tributable / UTM del mes",
  ]);
  ws.getCell("B27").numFmt = FMT_DEC;

  ws.addRow([
    "Impuesto Único de Segunda Categoría (CLP)",
    {
      formula:
        "ROUND(MAX(0,(B26*VLOOKUP(B27,Parametros!$A$21:$D$28,3,TRUE))-(VLOOKUP(B27,Parametros!$A$21:$D$28,4,TRUE)*Parametros!B4)),0)",
    },
    "Tramo SII en UTM: (Base * Factor) - (Rebaja UTM * UTM)",
  ]);
  ws.getCell("B28").numFmt = FMT_CLP;

  ws.addRow([
    "Total descuentos legales (CLP)",
    { formula: "SUM(B23:B25)+B28" },
    "AFP + Salud + AFC + Impuesto Único",
  ]);
  ws.getCell("B29").numFmt = FMT_CLP;
  ws.getCell("B29").font = FONT_BOLD;

  // Otros descuentos y líquido
  estiloSeccion(ws.addRow(["Otros descuentos y alcance líquido", "", ""]));
  ws.addRow(["Otros descuentos (anticipos / préstamos, CLP)", 0, "Descuentos pactados"]);
  celdaInput(ws.getCell("B31"), FMT_CLP);

  ws.addRow(["Sueldo líquido a pagar (CLP)", { formula: "B18-(B29+B31)" }, "Total Haberes - (Legales + Otros)"]);
  celdaResultado(ws.getCell("B32"), FMT_CLP);

  // ── Hoja 2: Parametros ───────────────────────────────────────────────────
  const p = wb.addWorksheet("Parametros");
  p.columns = [
    { width: 42 },
    { width: 18 },
    { width: 22 },
    { width: 54 },
  ];
  estiloEncabezado(p.addRow(["Parámetro Chile 2026", "Valor", "Vigencia", "Fuente oficial (URL)"]));

  const paramRows = [
    ["Fecha de vigencia de parámetros", "2026-12-01", "Diciembre 2026", "https://www.previred.com/indicadores-previsionales/"],
    ["Valor UF referencial (CLP)", 41550.02, "15-12-2026 (editable)", "https://www.sii.cl/valores_y_fechas/uf/uf2026.htm"],
    ["Valor UTM del mes (CLP)", 72802, "Diciembre 2026", "https://www.sii.cl/valores_y_fechas/utm/utm2026.htm"],
    ["Tope imponible AFP y Salud (UF)", 90, "Año 2026", "https://www.previred.com/indicadores-previsionales/"],
    ["Tope imponible Seguro de Cesantía AFC (UF)", 135.2, "Año 2026", "https://www.previred.com/indicadores-previsionales/"],
    ["Cotización mínima legal Salud", 0.07, "Vigente", "https://www.previred.com/indicadores-previsionales/"],
    ["AFC Trabajador Contrato Indefinido", 0.006, "Año 2026", "https://www.previred.com/indicadores-previsionales/"],
    ["AFC Trabajador Contrato Plazo Fijo", 0, "Año 2026", "https://www.previred.com/indicadores-previsionales/"],
  ];
  const paramFmts = [null, FMT_DEC, FMT_INT, FMT_DEC, FMT_DEC, FMT_PCT, FMT_PCT, FMT_PCT];

  paramRows.forEach((rowVals, idx) => {
    const r = p.addRow(rowVals);
    if (paramFmts[idx]) r.getCell(2).numFmt = paramFmts[idx];
    if (idx === 0 || idx === 1 || idx === 2) {
      celdaInput(r.getCell(2), paramFmts[idx] || undefined);
    }
  });

  p.addRow([]);
  estiloEncabezado(p.addRow(["AFP (dependientes)", "Tasa total", "Vigencia", "Fuente oficial (URL)"]));
  const afps = [
    ["Uno", 0.1046],
    ["Modelo", 0.1058],
    ["PlanVital", 0.1116],
    ["Habitat", 0.1127],
    ["Capital", 0.1144],
    ["Cuprum", 0.1144],
    ["ProVida", 0.1145],
  ];
  for (const [nombre, tasa] of afps) {
    const r = p.addRow([nombre, tasa, "2026", "https://www.previred.com/indicadores-previsionales/"]);
    r.getCell(2).numFmt = FMT_PCT;
  }

  p.addRow([]);
  estiloEncabezado(p.addRow(["Desde (UTM)", "Hasta (UTM)", "Factor", "Rebaja (UTM) — SII Dic 2026"]));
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
  for (const [desde, hasta, factor, rebaja] of tramos) {
    const r = p.addRow([desde, hasta, factor, rebaja]);
    r.getCell(1).numFmt = FMT_DEC;
    r.getCell(2).numFmt = FMT_DEC;
    r.getCell(3).numFmt = "0.000";
    r.getCell(4).numFmt = FMT_DEC;
  }

  await protegerHoja(ws);
  await protegerHoja(p);
  await wb.xlsx.writeFile(path.join(OUT_DIR, "liquidacion-de-sueldo-chile-2026.xlsx"));
}

async function buildFiniquitoChile() {
  const wb = new ExcelJS.Workbook();

  // ── Hoja 1: Finiquito ────────────────────────────────────────────────────
  const ws = wb.addWorksheet("Finiquito");
  ws.columns = [
    { width: 48 },
    { width: 28 },
    { width: 50 },
  ];

  estiloEncabezado(ws.addRow(["Calculadora de Finiquito Chile (2026)", "Valor", "Detalle / fórmula"]));

  estiloSeccion(ws.addRow(["Antecedentes del término", "", ""]));
  ws.addRow(["Fecha de ingreso", new Date("2023-03-01T12:00:00Z"), "Editable (amarillo)"]);
  celdaInput(ws.getCell("B3"), FMT_DATE);

  ws.addRow(["Fecha de término", new Date("2026-12-15T12:00:00Z"), "Editable (amarillo)"]);
  celdaInput(ws.getCell("B4"), FMT_DATE);

  ws.addRow([
    "Causal de término",
    "Necesidades de la empresa (Art. 161)",
    "Selecciona causal según Código del Trabajo",
  ]);
  celdaInput(ws.getCell("B5"));
  ws.getCell("B5").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: [
      '"Necesidades de la empresa (Art. 161),Renuncia voluntaria (Art. 159 N° 2),Mutuo acuerdo (Art. 159 N° 1),Vencimiento del plazo (Art. 159 N° 4),Causal imputable (Art. 160)"',
    ],
  };

  ws.addRow(["¿Se dio aviso previo con ≥ 30 días?", "No", "Sí o No (Art. 161)"]);
  celdaInput(ws.getCell("B6"));
  ws.getCell("B6").dataValidation = {
    type: "list",
    allowBlank: false,
    formulae: ['"Sí,No"'],
  };

  ws.addRow(["Última remuneración mensual para indemnización (CLP)", 1500000, "Art. 172 (afecta a tope 90 UF)"]);
  celdaInput(ws.getCell("B7"), FMT_CLP);

  ws.addRow(["Base mensual para feriado proporcional (CLP)", 1500000, "Art. 73 (sin tope 90 UF)"]);
  celdaInput(ws.getCell("B8"), FMT_CLP);

  ws.addRow(["Días trabajados pendientes último mes", 15, "Días del mes aún no pagados"]);
  celdaInput(ws.getCell("B9"), FMT_INT);

  ws.addRow(["Días hábiles de vacaciones ya utilizados", 30, "Días hábiles tomados durante el contrato"]);
  celdaInput(ws.getCell("B10"), FMT_DEC);

  ws.addRow(["Días inhábiles/festivos proyectados en feriado", 8, "Sábados, domingos y festivos desde día siguiente"]);
  celdaInput(ws.getCell("B11"), FMT_INT);

  ws.addRow(["Otros descuentos autorizados (ej. aporte empleador AFC)", 0, "Art. 13 Ley 19.728 u otros autorizados"]);
  celdaInput(ws.getCell("B12"), FMT_CLP);

  // Cálculo de antigüedad y tope UF
  estiloSeccion(ws.addRow(["Cálculo de antigüedad y tope UF", "", ""]));
  ws.addRow([
    "Base indemnización con tope 90 UF (CLP)",
    { formula: "ROUND(MIN(B7,Parametros!B3*Parametros!B2),0)" },
    "MIN(Última rem., 90 UF * UF) — Art. 172",
  ]);
  ws.getCell("B14").numFmt = FMT_CLP;

  ws.addRow(["Años completos de servicio", { formula: 'DATEDIF(B3,B4,"Y")' }, "SIFECHA años completos"]);
  ws.getCell("B15").numFmt = FMT_INT;

  ws.addRow(["Meses adicionales tras último año", { formula: 'DATEDIF(B3,B4,"YM")' }, "SIFECHA meses"]);
  ws.getCell("B16").numFmt = FMT_INT;

  ws.addRow(["Días adicionales tras último mes", { formula: 'DATEDIF(B3,B4,"MD")' }, "SIFECHA días"]);
  ws.getCell("B17").numFmt = FMT_INT;

  ws.addRow([
    "Años indemnizables (tope 11 años)",
    { formula: "IF(B15<1,0,MIN(B15+IF(OR(B16>6,AND(B16=6,B17>0)),1,0),Parametros!B4))" },
    "Exige ≥ 1 año; fracción > 6 meses suma 1; máx. 11 (Art. 163)",
  ]);
  ws.getCell("B18").numFmt = FMT_INT;

  // Feriado proporcional
  estiloSeccion(ws.addRow(["Cálculo de feriado proporcional (Art. 73)", "", ""]));
  ws.addRow([
    "Días hábiles de feriado pendientes",
    {
      formula:
        'MAX(0,ROUND(((DATEDIF(B3,B4,"M")+DATEDIF(B3,B4,"MD")/Parametros!B6)*(Parametros!B5/12))-B10,2))',
    },
    "(Meses * 1,25) - días ya tomados",
  ]);
  ws.getCell("B20").numFmt = FMT_DEC;

  ws.addRow([
    "Total días corridos de feriado a pagar",
    { formula: "IF(B20>0,B20+B11,0)" },
    "Días hábiles pendientes + inhábiles proyectados",
  ]);
  ws.getCell("B21").numFmt = FMT_DEC;

  // Resumen del finiquito
  estiloSeccion(ws.addRow(["Resumen del finiquito", "", ""]));
  ws.addRow([
    "Indemnización por años de servicio (CLP)",
    { formula: 'IF(B5="Necesidades de la empresa (Art. 161)",B18*B14,0)' },
    "Solo aplica si causal es Art. 161",
  ]);
  ws.getCell("B23").numFmt = FMT_CLP;

  ws.addRow([
    "Indemnización sustitutiva de aviso previo (CLP)",
    { formula: 'IF(AND(B5="Necesidades de la empresa (Art. 161)",B6="No"),B14,0)' },
    "1 mes base topada si no hubo aviso de 30 días",
  ]);
  ws.getCell("B24").numFmt = FMT_CLP;

  ws.addRow([
    "Feriado (vacaciones) proporcionales (CLP)",
    { formula: "ROUND(B21*(B8/Parametros!B6),0)" },
    "Días corridos * (Base vacaciones / 30) — sin tope 90 UF",
  ]);
  ws.getCell("B25").numFmt = FMT_CLP;

  ws.addRow([
    "Remuneración días trabajados pendientes (CLP)",
    { formula: "ROUND(B9*(B8/Parametros!B6),0)" },
    "Días pendientes * valor día",
  ]);
  ws.getCell("B26").numFmt = FMT_CLP;

  ws.addRow(["Total haberes del finiquito (CLP)", { formula: "SUM(B23:B26)" }, "Suma de conceptos devengados"]);
  ws.getCell("B27").numFmt = FMT_CLP;
  ws.getCell("B27").font = FONT_BOLD;

  ws.addRow(["Total líquido estimado a pagar (CLP)", { formula: "MAX(0,B27-B12)" }, "Total haberes - descuentos autorizados"]);
  celdaResultado(ws.getCell("B28"), FMT_CLP);

  // ── Hoja 2: Parametros ───────────────────────────────────────────────────
  const p = wb.addWorksheet("Parametros");
  p.columns = [
    { width: 42 },
    { width: 18 },
    { width: 22 },
    { width: 58 },
  ];
  estiloEncabezado(p.addRow(["Parámetro Finiquito Chile 2026", "Valor", "Vigencia", "Fuente oficial (URL)"]));

  const params = [
    ["Valor UF referencial (CLP)", 41550.02, "15-12-2026 (editable)", "https://www.sii.cl/valores_y_fechas/uf/uf2026.htm", FMT_DEC],
    ["Tope última remuneración (UF)", 90, "Art. 172 Cód. Trabajo", "https://www.bcn.cl/leychile/navegar?idNorma=207436", FMT_INT],
    ["Tope años de servicio (años)", 11, "Art. 163 Cód. Trabajo", "https://www.bcn.cl/leychile/navegar?idNorma=207436", FMT_INT],
    ["Días hábiles feriado anual", 15, "Art. 67 Cód. Trabajo", "https://www.dt.gob.cl", FMT_INT],
    ["Días base del mes", 30, "Criterio DT", "https://www.dt.gob.cl", FMT_INT],
    ["Días de aviso previo requeridos", 30, "Art. 161 Cód. Trabajo", "https://www.bcn.cl/leychile/navegar?idNorma=207436", FMT_INT],
  ];
  params.forEach(([label, val, vig, url, fmt], idx) => {
    const r = p.addRow([label, val, vig, url]);
    r.getCell(2).numFmt = fmt;
    if (idx === 0) celdaInput(r.getCell(2), fmt);
  });

  await protegerHoja(ws);
  await protegerHoja(p);
  await wb.xlsx.writeFile(path.join(OUT_DIR, "finiquito-chile-2026.xlsx"));
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await buildLiquidacionChile();
  await buildFiniquitoChile();
  console.log("OK: plantillas de Chile generadas en", OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
