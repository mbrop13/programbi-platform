import { mkdirSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";

const OUT_DIR = join(process.cwd(), "public", "ec", "plantillas");
mkdirSync(OUT_DIR, { recursive: true });

const USD_FMT = '"USD "#,##0.00';
const DATE_FMT = "dd/mm/yyyy";
const INT_FMT = "#,##0";

const STYLE_INPUT = {
  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF9DB" } },
  border: {
    top: { style: "thin", color: { argb: "FFD9C97E" } },
    left: { style: "thin", color: { argb: "FFD9C97E" } },
    bottom: { style: "thin", color: { argb: "FFD9C97E" } },
    right: { style: "thin", color: { argb: "FFD9C97E" } },
  },
};

const STYLE_RESULT = {
  font: { name: "Calibri", size: 11, bold: true, color: { argb: "FF0F3D2E" } },
  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F4EA" } },
  border: {
    top: { style: "thin", color: { argb: "FF81C995" } },
    left: { style: "thin", color: { argb: "FF81C995" } },
    bottom: { style: "thin", color: { argb: "FF81C995" } },
    right: { style: "thin", color: { argb: "FF81C995" } },
  },
};

const STYLE_HEADER = {
  font: { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } },
  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3A5F" } },
  alignment: { vertical: "middle", horizontal: "left", wrapText: true },
};

function styleCell(cell, style) {
  if (style.font) cell.font = style.font;
  if (style.fill) cell.fill = style.fill;
  if (style.border) cell.border = style.border;
  if (style.alignment) cell.alignment = style.alignment;
}

function styleRange(ws, rowNum, colStart, colEnd, style) {
  for (let c = colStart; c <= colEnd; c++) {
    styleCell(ws.getCell(rowNum, c), style);
  }
}

async function buildDecimoCuarto() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ProgramBI Ecuador";

  const ws = wb.addWorksheet("Decimo Cuarto 2027");
  const rows = [
    ["Salario básico unificado", 500, USD_FMT, "input", "Decreto Ejecutivo 538 (pendiente acuerdo MDT)"],
    ["Inicio del período", new Date(Date.UTC(2026, 2, 1)), DATE_FMT, "input", "Costa y Galápagos: 01/03/2026"],
    ["Fin del período", new Date(Date.UTC(2027, 1, 28)), DATE_FMT, "input", "Costa y Galápagos: 28/02/2027"],
    ["Fecha de ingreso del trabajador", new Date(Date.UTC(2026, 8, 1)), DATE_FMT, "input", "Editable (ejemplo: 01/09/2026)"],
    ["Horas por semana", 40, INT_FMT, "input", "Jornada completa = 40 horas"],
    ["Días trabajados", { formula: "MIN(360,DAYS360(MAX(B4,B2),B3+1))" }, INT_FMT, "calc", "Meses de 30 días, máximo 360"],
    ["Décimo cuarto sueldo (USD)", { formula: "ROUND(B1*B6/360*MIN(1,B5/40),2)" }, USD_FMT, "result", "Resultado proporcional a días y horas"],
  ];

  rows.forEach((r, idx) => {
    const rowNum = idx + 1;
    ws.getRow(rowNum).values = [r[0], r[1], r[4]];
    const valCell = ws.getCell(rowNum, 2);
    valCell.numFmt = r[2];
    if (r[3] === "input") styleCell(valCell, STYLE_INPUT);
    if (r[3] === "result") styleRange(ws, rowNum, 1, 3, STYLE_RESULT);
    ws.getCell(rowNum, 1).font = { name: "Calibri", size: 11, bold: r[3] === "result" };
    ws.getCell(rowNum, 3).font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF4A5568" } };
  });

  ws.columns = [{ width: 34 }, { width: 18 }, { width: 46 }];

  const wsCasos = wb.addWorksheet("Casos de prueba");
  wsCasos.getRow(1).values = ["Caso", "SBU", "Inicio", "Fin", "Ingreso", "Horas/sem", "Días", "Décimo cuarto"];
  styleRange(wsCasos, 1, 1, 8, STYLE_HEADER);

  const casos = [
    ["Período completo, 40 horas", 500, new Date(Date.UTC(2026, 2, 1)), new Date(Date.UTC(2027, 1, 28)), new Date(Date.UTC(2026, 2, 1)), 40],
    ["Ingresó 16/11/2026, 40 horas", 500, new Date(Date.UTC(2026, 2, 1)), new Date(Date.UTC(2027, 1, 28)), new Date(Date.UTC(2026, 10, 16)), 40],
    ["Período completo, 20 horas", 500, new Date(Date.UTC(2026, 2, 1)), new Date(Date.UTC(2027, 1, 28)), new Date(Date.UTC(2026, 2, 1)), 20],
  ];

  casos.forEach((c, idx) => {
    const r = idx + 2;
    wsCasos.getRow(r).values = [
      c[0],
      c[1],
      c[2],
      c[3],
      c[4],
      c[5],
      { formula: `MIN(360,DAYS360(MAX(E${r},C${r}),D${r}+1))` },
      { formula: `ROUND(B${r}*G${r}/360*MIN(1,F${r}/40),2)` },
    ];
    wsCasos.getCell(r, 2).numFmt = USD_FMT;
    wsCasos.getCell(r, 3).numFmt = DATE_FMT;
    wsCasos.getCell(r, 4).numFmt = DATE_FMT;
    wsCasos.getCell(r, 5).numFmt = DATE_FMT;
    wsCasos.getCell(r, 6).numFmt = INT_FMT;
    wsCasos.getCell(r, 7).numFmt = INT_FMT;
    wsCasos.getCell(r, 8).numFmt = USD_FMT;
    styleCell(wsCasos.getCell(r, 8), STYLE_RESULT);
  });

  wsCasos.columns = [
    { width: 30 },
    { width: 12 },
    { width: 13 },
    { width: 13 },
    { width: 13 },
    { width: 12 },
    { width: 10 },
    { width: 16 },
  ];

  const outPath = join(OUT_DIR, "decimo-cuarto-sueldo-ecuador-2027.xlsx");
  await wb.xlsx.writeFile(outPath);
  return outPath;
}

async function buildRolDePagos() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ProgramBI Ecuador";

  const ws = wb.addWorksheet("Rol de Pagos 2027");
  const rows = [
    ["Salario básico unificado", 500, USD_FMT, "input", "SBU 2027 (Decreto Ejecutivo 538)"],
    ["Sueldo mensual", 800, USD_FMT, "input", "Editable"],
    ["Horas extra y comisiones", 0, USD_FMT, "input", "Editable"],
    ["¿Más de un año en la empresa? (SI o NO)", "SI", "@", "input", "Escribe SI o NO"],
    ["¿Décimos mensuales? (SI o NO)", "SI", "@", "input", "Escribe SI o NO"],
    ["Ingresos que aportan al IESS", { formula: "B2+B3" }, USD_FMT, "calc", "Sueldo + horas extra y comisiones"],
    ["Aporte personal IESS (9,45 %)", { formula: "ROUND(B6*0.0945,2)" }, USD_FMT, "calc", "Se descuenta al trabajador"],
    ["Décimo tercero mensualizado", { formula: 'IF(B5="SI",ROUND(B6/12,2),0)' }, USD_FMT, "calc", "No paga aporte al IESS"],
    ["Décimo cuarto mensualizado", { formula: 'IF(B5="SI",ROUND(B1/12,2),0)' }, USD_FMT, "calc", "No paga aporte al IESS"],
    ["Fondo de reserva (8,33 %)", { formula: 'IF(B4="SI",ROUND(B6*0.0833,2),0)' }, USD_FMT, "calc", "Desde el segundo año con el empleador"],
    ["Neto a recibir", { formula: "B6+B8+B9+B10-B7" }, USD_FMT, "result", "No incluye impuesto a la renta"],
    ["Aporte patronal IESS (11,15 %)", { formula: "ROUND(B6*0.1115,2)" }, USD_FMT, "calc", "Lo paga la empresa, no se descuenta"],
    ["Costo total para la empresa", { formula: "B6+B8+B9+B10+B12" }, USD_FMT, "result", "Ingresos + décimos + reserva + aporte patronal"],
  ];

  rows.forEach((r, idx) => {
    const rowNum = idx + 1;
    ws.getRow(rowNum).values = [r[0], r[1], r[4]];
    const valCell = ws.getCell(rowNum, 2);
    valCell.numFmt = r[2];
    if (r[3] === "input") styleCell(valCell, STYLE_INPUT);
    if (r[3] === "result") styleRange(ws, rowNum, 1, 3, STYLE_RESULT);
    ws.getCell(rowNum, 1).font = { name: "Calibri", size: 11, bold: r[3] === "result" };
    ws.getCell(rowNum, 3).font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF4A5568" } };
  });

  ws.columns = [{ width: 40 }, { width: 18 }, { width: 44 }];

  const outPath = join(OUT_DIR, "rol-de-pagos-ecuador-2027.xlsx");
  await wb.xlsx.writeFile(outPath);
  return outPath;
}

async function buildUtilidades() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ProgramBI Ecuador";

  const ws = wb.addWorksheet("Utilidades 2027");
  ws.getRow(1).values = ["Utilidad líquida (USD)", 80000, "Dato editable (ejemplo)"];
  ws.getCell(1, 1).font = { name: "Calibri", size: 11, bold: true };
  ws.getCell(1, 2).numFmt = USD_FMT;
  styleCell(ws.getCell(1, 2), STYLE_INPUT);
  ws.getCell(1, 3).font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF4A5568" } };

  ws.getRow(2).values = ["Total a repartir (15 %)", { formula: "ROUND(B1*0.15,2)" }, "10 % por días + 5 % por días y cargas"];
  ws.getCell(2, 1).font = { name: "Calibri", size: 11, bold: true };
  ws.getCell(2, 2).numFmt = USD_FMT;
  styleCell(ws.getCell(2, 2), STYLE_RESULT);

  ws.getRow(4).values = ["Nombre", "Días trabajados", "Cargas", "Parte del 10 %", "Parte del 5 %", "Total"];
  styleRange(ws, 4, 1, 6, STYLE_HEADER);

  const ejemplo = [
    ["Ana", 360, 2],
    ["Luis", 360, 0],
    ["Marta", 180, 1],
  ];

  ejemplo.forEach((p, idx) => {
    const r = 5 + idx;
    ws.getRow(r).values = [
      p[0],
      p[1],
      p[2],
      { formula: `ROUND($B$1*0.1*B${r}/SUM($B$5:$B$7),2)` },
      { formula: `ROUND($B$1*0.05*B${r}*C${r}/SUMPRODUCT($B$5:$B$7,$C$5:$C$7),2)` },
      { formula: `D${r}+E${r}` },
    ];
    styleCell(ws.getCell(r, 2), STYLE_INPUT);
    styleCell(ws.getCell(r, 3), STYLE_INPUT);
    ws.getCell(r, 2).numFmt = INT_FMT;
    ws.getCell(r, 3).numFmt = INT_FMT;
    ws.getCell(r, 4).numFmt = USD_FMT;
    ws.getCell(r, 5).numFmt = USD_FMT;
    ws.getCell(r, 6).numFmt = USD_FMT;
  });

  ws.getRow(8).values = [
    "Suma",
    { formula: "SUM(B5:B7)" },
    "",
    { formula: "SUM(D5:D7)" },
    { formula: "SUM(E5:E7)" },
    { formula: "SUM(F5:F7)" },
  ];
  ws.getCell(8, 2).numFmt = INT_FMT;
  ws.getCell(8, 4).numFmt = USD_FMT;
  ws.getCell(8, 5).numFmt = USD_FMT;
  ws.getCell(8, 6).numFmt = USD_FMT;
  styleRange(ws, 8, 1, 6, STYLE_RESULT);

  ws.getRow(10).values = ["Nota: las personas y las cifras de esta hoja son inventadas para el ejemplo."];
  ws.getCell(10, 1).font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF4A5568" } };

  ws.columns = [
    { width: 24 },
    { width: 18 },
    { width: 12 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
  ];

  const outPath = join(OUT_DIR, "utilidades-ecuador-2027.xlsx");
  await wb.xlsx.writeFile(outPath);
  return outPath;
}

async function verifyWorkbook(path) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);
  let formulaCount = 0;
  for (const ws of wb.worksheets) {
    ws.eachRow((row) => {
      row.eachCell((cell) => {
        if (cell.value && typeof cell.value === "object" && "formula" in cell.value) {
          formulaCount++;
        }
      });
    });
  }
  if (formulaCount === 0) throw new Error(`Sin fórmulas en ${path}`);
  return { path, sheets: wb.worksheets.map((w) => w.name), formulaCount };
}

async function main() {
  const paths = await Promise.all([
    buildDecimoCuarto(),
    buildRolDePagos(),
    buildUtilidades(),
  ]);
  for (const p of paths) {
    const info = await verifyWorkbook(p);
    console.log(`OK ${info.path} | hojas=[${info.sheets.join(", ")}] | formulas=${info.formulaCount}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
