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

async function buildVacacionesCo() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 34 }, { width: 16 }, { width: 52 }];
  wsP.addRow(["Parámetro Colombia", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Días hábiles por año (CST Art. 186)", 15, "https://www.funcionpublica.gov.co/eva/gestornormativo/"]);
  wsP.addRow(["Días base año laboral", 360, "Convención laboral CST"]);
  wsP.addRow(["Tope compensación dinero (CST Art. 189)", 0.5, "Hasta el 50 % de los días causados"]);

  const ws = wb.addWorksheet("Vacaciones");
  ws.columns = [{ width: 38 }, { width: 18 }, { width: 42 }];
  ws.addRow(["Concepto", "Valor", "Fórmula / regla"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });

  const inputs = [
    ["Salario mensual ordinario (COP)", 2500000, "Sin auxilio de transporte (CST Art. 192)"],
    ["Promedio variables último año (COP)", 0, "Comisiones / recargos habituales"],
    ["Días trabajados (base 360)", 360, "Periodo a liquidar"],
    ["Días a disfrutar", 10, "Según solicitud"],
    ["Días a compensar en dinero", 5, "Máximo 50 % de los causados"],
  ];
  inputs.forEach((r) => {
    const row = ws.addRow(r);
    row.getCell(2).fill = FILL_AMARILLO;
    row.getCell(2).protection = { locked: false };
    if (r[1] >= 1000) row.getCell(2).numFmt = "$#,##0";
  });

  const calcs = [
    ["Salario base diario", { formula: "ROUND((B2+B3)/30,0)", result: 83333 }, "Salario base / 30", "$#,##0"],
    ["Días causados", { formula: "ROUND(B4*Parametros!B2/Parametros!B3,2)", result: 15 }, "Días × 15 / 360", "0.00"],
    ["Pago vacaciones disfrutadas", { formula: "ROUND(B7*B5,0)", result: 833330 }, "Valor día × días disfrutados", "$#,##0"],
    ["Pago vacaciones compensadas", { formula: "ROUND(B7*MIN(B6,B8*Parametros!B4),0)", result: 416665 }, "Tope 50 % de días causados", "$#,##0"],
    ["Saldo pendiente (días)", { formula: "MAX(0,B8-B5-MIN(B6,B8*Parametros!B4))", result: 0 }, "Días restantes por disfrutar", "0.00"],
  ];
  calcs.forEach(([label, formula, nota, fmt]) => {
    const row = ws.addRow([label, formula, nota]);
    row.getCell(2).numFmt = fmt;
    row.getCell(2).fill = FILL_VERDE;
    row.getCell(2).font = FONT_BOLD;
  });
  proteger(ws);

  const out = path.join(ROOT, "public", "co", "plantillas", "vacaciones-colombia.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function buildLiquidacionUy() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 34 }, { width: 16 }, { width: 52 }];
  wsP.addRow(["Parámetro Uruguay 2026", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Aporte jubilatorio personal (BPS)", 0.15, "https://www.bps.gub.uy"]);
  wsP.addRow(["Fondo Reconversión Laboral (FRL)", 0.001, "https://www.bps.gub.uy"]);
  wsP.addRow(["FONASA sin carga (>2,5 BPC)", 0.045, "https://www.bps.gub.uy"]);
  wsP.addRow(["FONASA con hijos (>2,5 BPC)", 0.06, "https://www.bps.gub.uy"]);
  wsP.addRow(["FONASA con cónyuge (>2,5 BPC)", 0.065, "https://www.bps.gub.uy"]);
  wsP.addRow(["FONASA hijos y cónyuge (>2,5 BPC)", 0.08, "https://www.bps.gub.uy"]);
  wsP.addRow(["Valor BPC 2026 (UYU)", 6864, "Decreto 11/026 — DGI / BPS"]);

  const ws = wb.addWorksheet("Liquidacion_Sueldo");
  ws.columns = [{ width: 38 }, { width: 18 }, { width: 40 }];
  ws.addRow(["Concepto", "Valor", "Detalle"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  const r2 = ws.addRow(["Sueldo nominal mensual (UYU)", 65000, "Dato editable"]);
  r2.getCell(2).fill = FILL_AMARILLO; r2.getCell(2).numFmt = "$#,##0.00"; r2.getCell(2).protection = { locked: false };
  const r3 = ws.addRow(["Tasa FONASA aplicada", { formula: "Parametros!B4", result: 0.045 }, "Ajustar según situación familiar"]);
  r3.getCell(2).numFmt = "0.0%";
  const r4 = ws.addRow(["Aporte jubilatorio BPS (15 %)", { formula: "ROUND(B2*Parametros!B2,2)", result: 9750 }, "15 % sobre nominal"]);
  r4.getCell(2).numFmt = "$#,##0.00"; r4.getCell(2).fill = FILL_VERDE;
  const r5 = ws.addRow(["Aporte FONASA", { formula: "ROUND(B2*B3,2)", result: 2925 }, "Sobre nominal"]);
  r5.getCell(2).numFmt = "$#,##0.00"; r5.getCell(2).fill = FILL_VERDE;
  const r6 = ws.addRow(["Aporte FRL (0,10 %)", { formula: "ROUND(B2*Parametros!B3,2)", result: 65 }, "0,10 % sobre nominal"]);
  r6.getCell(2).numFmt = "$#,##0.00"; r6.getCell(2).fill = FILL_VERDE;
  const r7 = ws.addRow(["Total aportes personales", { formula: "SUM(B4:B6)", result: 12740 }, "BPS + FONASA + FRL"]);
  r7.getCell(2).numFmt = "$#,##0.00"; r7.getCell(2).fill = FILL_VERDE; r7.getCell(2).font = FONT_BOLD;
  const r8 = ws.addRow(["Sueldo líquido antes de IRPF", { formula: "B2-B7", result: 52260 }, "Resta IRPF si supera 7 BPC"]);
  r8.getCell(2).numFmt = "$#,##0.00"; r8.getCell(2).fill = FILL_VERDE; r8.getCell(2).font = FONT_BOLD;
  proteger(ws);

  const out = path.join(ROOT, "public", "uy", "plantillas", "liquidacion-sueldo-uruguay.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function buildReajusteSueldoCl() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 32 }, { width: 16 }, { width: 48 }];
  wsP.addRow(["Parámetro Chile (INE)", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["IPC mes inicio (ej. nov 2025)", 110.9, "https://www.ine.gob.cl (Base 2023=100)"]);
  wsP.addRow(["IPC mes término (ej. nov 2026)", 114.77, "https://www.ine.gob.cl (Base 2023=100)"]);
  wsP.addRow(["Variación acumulada (%)", { formula: "(B3-B2)/B2", result: 0.0349 }, "IPC_fin / IPC_inicio - 1"]);
  wsP.getRow(4).getCell(2).numFmt = "0.00%";
  wsP.addRow(["Tope máximo opcional (%)", 1, "100 % = sin tope"]);
  wsP.getRow(5).getCell(2).numFmt = "0.00%";

  const ws = wb.addWorksheet("Nomina_Reajuste");
  ws.columns = [{ width: 28 }, { width: 18 }, { width: 16 }, { width: 18 }, { width: 18 }];
  ws.addRow(["Trabajador (ficticio)", "Sueldo actual", "% aplicado", "Nuevo sueldo", "Diferencia mensual"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["Trabajador Demo 1", 1200000], ["Trabajador Demo 2", 1850000], ["Trabajador Demo 3", 950000]].forEach(([nom, suel], idx) => {
    const r = idx + 2;
    const row = ws.addRow([
      nom,
      suel,
      { formula: "MIN(Parametros!$B$4,Parametros!$B$5)", result: 0.0349 },
      { formula: `ROUND(B${r}*(1+C${r}),0)`, result: Math.round(suel * 1.0349) },
      { formula: `D${r}-B${r}`, result: Math.round(suel * 0.0349) },
    ]);
    row.getCell(1).fill = FILL_AMARILLO;
    row.getCell(2).fill = FILL_AMARILLO; row.getCell(2).numFmt = "$#,##0"; row.getCell(2).protection = { locked: false };
    row.getCell(3).numFmt = "0.00%";
    row.getCell(4).fill = FILL_VERDE; row.getCell(4).numFmt = "$#,##0";
    row.getCell(5).fill = FILL_VERDE; row.getCell(5).numFmt = "$#,##0";
  });
  const tot = ws.addRow(["Costo mensual adicional", { formula: "SUM(B2:B4)", result: 4000000 }, "", { formula: "SUM(D2:D4)", result: 4139600 }, { formula: "SUM(E2:E4)", result: 139600 }]);
  tot.font = FONT_BOLD;
  [2, 4, 5].forEach((c) => { tot.getCell(c).numFmt = "$#,##0"; tot.getCell(c).fill = FILL_VERDE; });
  proteger(ws);

  const out = path.join(ROOT, "public", "plantillas", "guias", "reajuste-sueldo-ipc-chile.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function buildAlquilerAr() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 32 }, { width: 16 }, { width: 52 }];
  wsP.addRow(["Parámetro contrato (AR)", "Valor", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Alquiler actual (ARS)", 450000, "Según contrato vigente (DNU 70/2023)"]);
  wsP.getRow(2).getCell(2).fill = FILL_AMARILLO; wsP.getRow(2).getCell(2).numFmt = "$#,##0";
  wsP.addRow(["Variación mes 1 (%)", 0.024, "https://www.indec.gob.ar (completar)"]);
  wsP.addRow(["Variación mes 2 (%)", 0.027, "https://www.indec.gob.ar (completar)"]);
  wsP.addRow(["Variación mes 3 (%)", 0.025, "https://www.indec.gob.ar (completar)"]);
  [3, 4, 5].forEach((r) => { wsP.getRow(r).getCell(2).fill = FILL_AMARILLO; wsP.getRow(r).getCell(2).numFmt = "0.00%"; });

  const ws = wb.addWorksheet("Ajuste_Alquiler");
  ws.columns = [{ width: 34 }, { width: 20 }, { width: 36 }];
  ws.addRow(["Concepto", "Valor", "Fórmula"]);
  ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  const r2 = ws.addRow(["Factor acumulado", { formula: "(1+Parametros!B3)*(1+Parametros!B4)*(1+Parametros!B5)", result: 1.0779 }, "Producto compuesto"]);
  r2.getCell(2).numFmt = "0.0000";
  const r3 = ws.addRow(["Variación acumulada (%)", { formula: "B2-1", result: 0.0779 }, "Factor - 1"]);
  r3.getCell(2).numFmt = "0.00%"; r3.getCell(2).fill = FILL_VERDE;
  const r4 = ws.addRow(["Nuevo alquiler (ARS)", { formula: "ROUND(Parametros!B2*B2,0)", result: 485055 }, "Alquiler actual × factor"]);
  r4.getCell(2).numFmt = "$#,##0"; r4.getCell(2).fill = FILL_VERDE; r4.getCell(2).font = FONT_BOLD;
  const r5 = ws.addRow(["Aumento en pesos", { formula: "B4-Parametros!B2", result: 35055 }, "Diferencia"]);
  r5.getCell(2).numFmt = "$#,##0"; r5.getCell(2).fill = FILL_VERDE;
  proteger(ws);

  const out = path.join(ROOT, "public", "ar", "plantillas", "aumento-alquiler-ipc-argentina.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function buildPackContableClaude() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Prompts_Contables");
  wsP.columns = [{ width: 28 }, { width: 70 }];
  wsP.addRow(["Ejercicio", "Prompt sugerido para Claude (datos ficticios)"]);
  wsP.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  wsP.addRow(["Conciliación bancaria", "Cruza las hojas Movimientos_Banco y Libro_Compras por monto y fecha e identifica partidas en tránsito."]);
  wsP.addRow(["Revisión de IVA", "Calcula el IVA débito/crédito por tasa 19 % y marca documentos con diferencias."]);
  wsP.addRow(["Resumen para cliente", "Redacta 4 viñetas claras explicando las variaciones de gastos respecto al mes anterior."]);

  const wsB = wb.addWorksheet("Movimientos_Banco");
  wsB.columns = [{ width: 14 }, { width: 32 }, { width: 16 }];
  wsB.addRow(["Fecha", "Glosa ficticia", "Monto"]);
  wsB.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["2027-01-05", "Transferencia Proveedor Alfa", -250000], ["2027-01-08", "Abono Cliente Beta", 980000], ["2027-01-12", "Comisión bancaria", -8500]].forEach((r) => wsB.addRow(r));

  const wsL = wb.addWorksheet("Libro_Compras");
  wsL.columns = [{ width: 14 }, { width: 28 }, { width: 16 }, { width: 16 }];
  wsL.addRow(["Fecha", "Proveedor (ficticio)", "Neto", "IVA (19 %)"]);
  wsL.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
  [["2027-01-05", "Proveedor Alfa SpA", 210084], ["2027-01-14", "Servicios Beta Ltda.", 150000]].forEach((r, idx) => {
    const row = wsL.addRow([r[0], r[1], r[2], { formula: `ROUND(C${idx + 2}*0.19,0)`, result: Math.round(r[2] * 0.19) }]);
    row.getCell(4).fill = FILL_VERDE;
  });

  const out = path.join(ROOT, "public", "plantillas", "guias", "pack-contable-claude.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function addMypeSelectorPeru() {
  const files = [
    "public/pe/plantillas/cts-peru-2026.xlsx",
    "public/pe/plantillas/gratificacion-peru-2026.xlsx",
    "public/pe/plantillas/vacaciones-truncas-peru-2026.xlsx",
  ];
  for (const rel of files) {
    const full = path.join(ROOT, rel);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(full);
    const ws = wb.getWorksheet("Parametros");
    if (ws) {
      let exists = false;
      ws.eachRow((row) => {
        if (String(row.getCell(1).value || "").includes("Régimen laboral")) exists = true;
      });
      if (!exists) {
        const row = ws.addRow([
          "Régimen laboral (GENERAL / PEQUENA / MICRO)",
          "GENERAL",
          "Selector MYPE",
          "TUO Ley MYPE D.S. 013-2013-PRODUCE (gob.pe/produce)",
        ]);
        row.getCell(2).fill = FILL_AMARILLO;
        await wb.xlsx.writeFile(full);
        console.log("Updated MYPE selector:", rel);
      }
    }
  }
}

async function addHogarSheets() {
  // MX
  const mxPath = path.join(ROOT, "public", "mx", "plantillas", "nomina-excel-mexico-2027.xlsx");
  const wbMx = new ExcelJS.Workbook();
  await wbMx.xlsx.readFile(mxPath);
  if (!wbMx.getWorksheet("Hogar")) {
    const ws = wbMx.addWorksheet("Hogar");
    ws.columns = [{ width: 38 }, { width: 20 }, { width: 42 }];
    ws.addRow(["Personas Trabajadoras del Hogar (México)", "Valor", "Referencia LFT / IMSS"]);
    ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
    ws.addRow(["Salario diario pactado (MXN)", 350, "LFT Cap. XIII Bis"]);
    ws.addRow(["Días trabajados al mes", 30, "Cotización mensual o por días"]);
    ws.addRow(["Salario mensual bruto", { formula: "B2*B3", result: 10500 }, "Salario diario × días"]);
    ws.addRow(["Aguinaldo anual mínimo (15 días)", { formula: "B2*15", result: 5250 }, "LFT Art. 87"]);
    ws.addRow(["Prima vacacional (25 % sobre 12 días)", { formula: "B2*12*0.25", result: 1050 }, "LFT Arts. 76 y 80"]);
    await wbMx.xlsx.writeFile(mxPath);
    console.log("Added Hogar sheet to MX");
  }

  // CO
  const coPath = path.join(ROOT, "public", "co", "plantillas", "liquidacion-nomina-colombia-2026.xlsx");
  const wbCo = new ExcelJS.Workbook();
  await wbCo.xlsx.readFile(coPath);
  if (!wbCo.getWorksheet("Hogar")) {
    const ws = wbCo.addWorksheet("Hogar");
    ws.columns = [{ width: 38 }, { width: 20 }, { width: 44 }];
    ws.addRow(["Servicio Doméstico (Colombia)", "Valor", "Referencia MinTrabajo / Ley 1788"]);
    ws.getRow(1).eachCell((c) => { c.fill = FILL_HEADER; c.font = FONT_HEADER; });
    ws.addRow(["Salario mensual (COP)", 1750905, "Mínimo 1 SMMLV (proporcional si por días)"]);
    ws.addRow(["Auxilio de transporte (externa)", 249095, "No aplica si es interna en el domicilio"]);
    ws.addRow(["Prima de servicios anual (Ley 1788/2016)", { formula: "B2+B3", result: 2000000 }, "30 días por año en 2 pagos (jun/dic)"]);
    ws.addRow(["Cesantías anuales", { formula: "B2+B3", result: 2000000 }, "Consignar antes del 14 de febrero"]);
    await wbCo.xlsx.writeFile(coPath);
    console.log("Added Hogar sheet to CO");
  }
}

await buildVacacionesCo();
await buildLiquidacionUy();
await buildReajusteSueldoCl();
await buildAlquilerAr();
await buildPackContableClaude();
await addMypeSelectorPeru();
await addHogarSheets();
