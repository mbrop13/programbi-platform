import ExcelJS from "exceljs";
import path from "node:path";

const ROOT = process.cwd();
const FILL_AMARILLO = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF9C3" } };
const FILL_VERDE = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
const FILL_HEADER = { type: "pattern", pattern: "solid", fgColor: { argb: "FF171716" } };
const FONT_HEADER = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
const FONT_BOLD = { bold: true, size: 11 };

function proteger(ws) {
  ws.protect("programbi", { selectLockedCells: true, selectUnlockedCells: true });
}

async function buildLibroRemuneraciones() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 34 }, { width: 16 }, { width: 52 }];
  wsP.addRow(["Parámetro Chile (DT / SII)", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Umbral trabajadores LRE obligatorio", 5, "Art. 62 Código del Trabajo — https://www.dt.gob.cl"]);
  wsP.addRow(["Plazo declaración (días hábiles)", 15, "Dirección del Trabajo — Mi DT"]);
  wsP.addRow(["Tope imponible AFP (UF)", 90, "https://www.spensiones.cl"]);
  wsP.addRow(["Tope imponible AFC (UF)", 135.2, "https://www.spensiones.cl"]);
  wsP.addRow(["AFC trabajador indefinido", 0.006, "https://www.afc.cl"]);

  const ws = wb.addWorksheet("Libro_Remuneraciones");
  ws.columns = [{ width: 22 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }];
  ws.addRow(["Trabajador (ficticio)", "Sueldo base", "Gratificación", "Total haberes", "Descuentos prev.", "Otros desc.", "Líquido"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["Persona Demo 1", 1200000, 190000, 220000, 0], ["Persona Demo 2", 950000, 150000, 175000, 20000]].forEach(([nom, sb, gr, prev, otr], i) => {
    const r = i + 2;
    const row = ws.addRow([
      nom, sb, gr,
      { formula: `B${r}+C${r}`, result: sb + gr },
      prev, otr,
      { formula: `D${r}-E${r}-F${r}`, result: sb + gr - prev - otr },
    ]);
    [2, 3, 5, 6].forEach((c) => { row.getCell(c).fill = FILL_AMARILLO; row.getCell(c).numFmt = "$#,##0"; row.getCell(c).protection = { locked: false }; });
    [4, 7].forEach((c) => { row.getCell(c).fill = FILL_VERDE; row.getCell(c).numFmt = "$#,##0"; });
  });
  const tot = ws.addRow(["Totales", { formula: "SUM(B2:B3)", result: 2150000 }, { formula: "SUM(C2:C3)", result: 340000 }, { formula: "SUM(D2:D3)", result: 2490000 }, { formula: "SUM(E2:E3)", result: 395000 }, { formula: "SUM(F2:F3)", result: 20000 }, { formula: "SUM(G2:G3)", result: 2075000 }]);
  tot.font = FONT_BOLD;
  [2, 3, 4, 5, 6, 7].forEach((c) => { tot.getCell(c).numFmt = "$#,##0"; tot.getCell(c).fill = FILL_VERDE; });
  proteger(ws);

  const wsExp = wb.addWorksheet("Export_LRE");
  wsExp.columns = [{ width: 18 }, { width: 22 }, { width: 18 }, { width: 18 }];
  wsExp.addRow(["RUT_Ficticio", "Nombre", "Total_Haberes", "Liquido_Pago"]);
  wsExp.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsExp.addRow(["11111111-1", { formula: "Libro_Remuneraciones!A2", result: "Persona Demo 1" }, { formula: "Libro_Remuneraciones!D2", result: 1390000 }, { formula: "Libro_Remuneraciones!G2", result: 1170000 }]);
  wsExp.addRow(["22222222-2", { formula: "Libro_Remuneraciones!A3", result: "Persona Demo 2" }, { formula: "Libro_Remuneraciones!D3", result: 1100000 }, { formula: "Libro_Remuneraciones!G3", result: 905000 }]);

  await wb.xlsx.writeFile(path.join(ROOT, "public", "plantillas", "guias", "libro-de-remuneraciones-chile.xlsx"));
}

async function buildConciliacionBancaria() {
  const wb = new ExcelJS.Workbook();
  const wsL = wb.addWorksheet("Libro_Contable");
  wsL.columns = [{ width: 14 }, { width: 28 }, { width: 16 }, { width: 18 }];
  wsL.addRow(["Fecha", "Detalle (ficticio)", "Monto", "Estado cruce"]);
  wsL.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["2027-01-05", "Pago Proveedor A", -250000], ["2027-01-08", "Cobro Cliente B", 980000], ["2027-01-30", "Cheque en tránsito", -120000]].forEach(([f, d, m], i) => {
    const r = i + 2;
    const row = wsL.addRow([f, d, m, { formula: `IF(COUNTIF(Cartola_Bancaria!$C$2:$C$4,C${r})>0,"Conciliado","En tránsito")`, result: i < 2 ? "Conciliado" : "En tránsito" }]);
    row.getCell(3).numFmt = "$#,##0";
  });

  const wsC = wb.addWorksheet("Cartola_Bancaria");
  wsC.columns = [{ width: 14 }, { width: 28 }, { width: 16 }];
  wsC.addRow(["Fecha", "Movimiento banco", "Monto"]);
  wsC.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["2027-01-05", "TEF Proveedor A", -250000], ["2027-01-08", "Abono Cliente B", 980000], ["2027-01-31", "Comisión mantención", -9500]].forEach((r) => {
    const row = wsC.addRow(r);
    row.getCell(3).numFmt = "$#,##0";
  });

  const wsR = wb.addWorksheet("Conciliacion");
  wsR.columns = [{ width: 38 }, { width: 18 }];
  wsR.addRow(["Resumen conciliación bancaria", "Monto"]);
  wsR.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsR.addRow(["Saldo según Libro Contable", { formula: "SUM(Libro_Contable!C2:C4)", result: 610000 }]);
  wsR.addRow(["Saldo según Cartola Bancaria", { formula: "SUM(Cartola_Bancaria!C2:C4)", result: 720500 }]);
  const dif = wsR.addRow(["Diferencia por partidas en tránsito / banco", { formula: "B3-B2", result: 110500 }]);
  dif.getCell(2).fill = FILL_VERDE; dif.getCell(2).font = FONT_BOLD;
  [2, 3, 4].forEach((r) => { wsR.getRow(r).getCell(2).numFmt = "$#,##0"; });
  proteger(wsR);

  await wb.xlsx.writeFile(path.join(ROOT, "public", "plantillas", "guias", "conciliacion-bancaria-excel.xlsx"));
}

async function buildF29Chile() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 32 }, { width: 16 }, { width: 48 }];
  wsP.addRow(["Parámetro SII", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Tasa IVA Chile", 0.19, "https://www.sii.cl (D.L. 825)"]);
  wsP.getRow(2).getCell(2).numFmt = "0%";
  wsP.addRow(["Tasa PPM empresa (editable)", 0.015, "Dato propio según ingresos / año"]);
  wsP.getRow(3).getCell(2).numFmt = "0.00%"; wsP.getRow(3).getCell(2).fill = FILL_AMARILLO;

  const ws = wb.addWorksheet("F29_Mensual");
  ws.columns = [{ width: 34 }, { width: 18 }, { width: 38 }];
  ws.addRow(["Concepto F29", "Valor (CLP)", "Detalle"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  const r2 = ws.addRow(["Ventas netas del mes", 10000000, "Suma libro de ventas neto"]);
  const r3 = ws.addRow(["Compras netas con crédito", 6000000, "Suma libro de compras neto"]);
  const r4 = ws.addRow(["Remanente mes anterior", 0, "Crédito fiscal arrastrado"]);
  [r2, r3, r4].forEach((r) => { r.getCell(2).fill = FILL_AMARILLO; r.getCell(2).numFmt = "$#,##0"; r.getCell(2).protection = { locked: false }; });

  const calcs = [
    ["IVA Débito (19 %)", { formula: "ROUND(B2*Parametros!B2,0)", result: 1900000 }, "Ventas × 19 %"],
    ["IVA Crédito + remanente", { formula: "ROUND(B3*Parametros!B2,0)+B4", result: 1140000 }, "Compras × 19 % + remanente"],
    ["IVA a pagar", { formula: "MAX(0,B5-B6)", result: 760000 }, "Si débito > crédito"],
    ["Remanente mes siguiente", { formula: "MAX(0,B6-B5)", result: 0 }, "Si crédito > débito"],
    ["PPM del mes", { formula: "ROUND(B2*Parametros!B3,0)", result: 150000 }, "Ventas netas × tasa PPM"],
    ["Total estimado F29", { formula: "B7+B9", result: 910000 }, "IVA a pagar + PPM"],
  ];
  calcs.forEach(([l, f, d]) => {
    const row = ws.addRow([l, f, d]);
    row.getCell(2).numFmt = "$#,##0"; row.getCell(2).fill = FILL_VERDE; row.getCell(2).font = FONT_BOLD;
  });
  proteger(ws);

  await wb.xlsx.writeFile(path.join(ROOT, "public", "plantillas", "guias", "f29-iva-ppm-chile.xlsx"));
}

async function buildRutaYChecklists() {
  const wbR = new ExcelJS.Workbook();
  const wsR = wbR.addWorksheet("Ruta_8_Semanas");
  wsR.columns = [{ width: 12 }, { width: 32 }, { width: 48 }, { width: 14 }];
  wsR.addRow(["Semana", "Tema principal", "Práctica sugerida", "Estado"]);
  wsR.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [
    [1, "Conexión y Power Query", "Importar CSV/Excel y limpiar columnas", "Pendiente"],
    [2, "Modelado estrella", "Separar hechos y dimensiones", "Pendiente"],
    [3, "DAX básico", "SUM, DIVIDE y medidas explícitas", "Pendiente"],
    [4, "CALCULATE y filtros", "Modificar contexto sin columnas extra", "Pendiente"],
    [5, "Time Intelligence", "Tabla calendario, YTD y YoY", "Pendiente"],
    [6, "Visualización UX", "Jerarquía visual y tarjetas KPI", "Pendiente"],
    [7, "Publicación y RLS", "Power BI Service y roles", "Pendiente"],
    [8, "Proyecto final", "Dashboard completo de portafolio", "Pendiente"],
  ].forEach((r) => { const row = wsR.addRow(r); row.getCell(4).fill = FILL_AMARILLO; });
  await wbR.xlsx.writeFile(path.join(ROOT, "public", "plantillas", "guias", "ruta-aprendizaje-power-bi-8-semanas.xlsx"));

  for (const [pais, label] of [["mx", "México"], ["co", "Colombia"], ["ar", "Argentina"]]) {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Checklist_Cursos");
    ws.columns = [{ width: 34 }, { width: 22 }, { width: 22 }, { width: 22 }];
    ws.addRow([`Criterio de evaluación (${label})`, "Opción en vivo", "Curso gratuito", "Universidad"]);
    ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
    ["Profesor en vivo con feedback", "Casos reales de negocio", "Resolución de dudas DAX/M", "Certificado al aprobar"].forEach((c) => {
      const row = ws.addRow([c, "Sí", "No", "Variable"]);
      [2, 3, 4].forEach((idx) => { row.getCell(idx).fill = FILL_AMARILLO; });
    });
    await wb.xlsx.writeFile(path.join(ROOT, "public", pais, "plantillas", "checklist-elegir-curso-power-bi.xlsx"));
  }
}

await buildLibroRemuneraciones();
await buildConciliacionBancaria();
await buildF29Chile();
await buildRutaYChecklists();
console.log("Fase 3 templates built.");
