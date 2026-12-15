#!/usr/bin/env node
/**
 * Genera los 3 libros Excel «Comparador de carreras» (Chile, Perú y Colombia)
 * en `public/plantillas/datos/`, usando exclusivamente los datos y fuentes
 * oficiales ya presentes en `data/`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "plantillas", "datos");

const FILL_HEADER = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F172A" } };
const FILL_SECTION = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE2E8F0" } };
const FILL_INPUT = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF9C3" } };
const FILL_TOTAL = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } };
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

function celdaInput(cell) {
  cell.fill = FILL_INPUT;
  cell.protection = { locked: false };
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

function agregarComparadorGenerico({
  wb,
  titulo,
  etiquetas,
  opcionesEjemplo,
  totalFilasDatos,
  fmtMoneda,
  fmtPct,
  columnasLookup,
  filasExtra,
}) {
  const ws = wb.addWorksheet("Comparador");
  ws.columns = [
    { width: 38 },
    { width: 30 },
    { width: 30 },
    { width: 30 },
  ];

  estiloEncabezado(ws.addRow([titulo, "Carrera 1", "Carrera 2", "Carrera 3"]));

  const rowSel = ws.addRow(["Selecciona carrera (lista)", ...opcionesEjemplo]);
  ["B2", "C2", "D2"].forEach((ref) => {
    const c = ws.getCell(ref);
    celdaInput(c);
    c.dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [`=Datos_Oficiales!$A$2:$A$${totalFilasDatos + 1}`],
    };
  });

  columnasLookup.forEach(({ label, colIdx, numFmt, highlight }) => {
    const row = ws.addRow([
      label,
      { formula: `IF(B2="","",IFERROR(VLOOKUP(B2,Datos_Oficiales!$A$2:$H$${totalFilasDatos + 1},${colIdx},FALSE),""))` },
      { formula: `IF(C2="","",IFERROR(VLOOKUP(C2,Datos_Oficiales!$A$2:$H$${totalFilasDatos + 1},${colIdx},FALSE),""))` },
      { formula: `IF(D2="","",IFERROR(VLOOKUP(D2,Datos_Oficiales!$A$2:$H$${totalFilasDatos + 1},${colIdx},FALSE),""))` },
    ]);
    [2, 3, 4].forEach((ci) => {
      const cell = row.getCell(ci);
      if (highlight) {
        celdaResultado(cell, numFmt);
      } else if (numFmt) {
        cell.numFmt = numFmt;
      }
    });
  });

  if (filasExtra) {
    filasExtra(ws, fmtMoneda, fmtPct);
  }

  return ws;
}

async function buildChile() {
  const carreras = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "carreras", "carreras.json"), "utf8"));
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "carreras", "meta.json"), "utf8"));

  const rows = [];
  for (const c of carreras) {
    for (const [tipoKey, d] of Object.entries(c.tipos || {})) {
      const tipoCorto = tipoKey === "u" ? "Univ." : tipoKey === "ip" ? "IP" : "CFT";
      const label = `${c.nombre} (${tipoCorto})`;
      const ing1 = Array.isArray(d.ing) ? d.ing[0] ?? null : null;
      const ing4 = Array.isArray(d.ing) ? d.ing[3] ?? null : null;
      const emp1 = d.emp1 ?? null;
      const durReal = d.dur_real ?? null;
      const arancelMed = d.oferta?.arancel?.med ?? null;
      rows.push([
        label,
        c.area || "",
        tipoCorto,
        ing1,
        ing4,
        emp1,
        durReal,
        arancelMed,
      ]);
    }
  }
  rows.sort((a, b) => a[0].localeCompare(b[0], "es"));

  const wb = new ExcelJS.Workbook();
  const FMT_CLP = '"$"#,##0';
  const FMT_PCT = "0.0%";
  const FMT_DEC = "0.0";

  const wsComp = agregarComparadorGenerico({
    wb,
    titulo: "Comparador de Carreras Chile (mifuturo.cl)",
    etiquetas: ["Carrera 1", "Carrera 2", "Carrera 3"],
    opcionesEjemplo: [
      rows.find((r) => r[0].startsWith("Medicina ("))?.[0] || rows[0][0],
      rows.find((r) => r[0].startsWith("Ingeniería Civil en Minas ("))?.[0] || rows[1][0],
      rows.find((r) => r[0].startsWith("Técnico en Enfermería ("))?.[0] || rows[2][0],
    ],
    totalFilasDatos: rows.length,
    fmtMoneda: FMT_CLP,
    fmtPct: FMT_PCT,
    columnasLookup: [
      { label: "Área de conocimiento", colIdx: 2 },
      { label: "Tipo de institución", colIdx: 3 },
      { label: "Sueldo bruto promedio 1.er año (CLP)", colIdx: 4, numFmt: FMT_CLP },
      { label: "Sueldo bruto promedio 4.º año (CLP)", colIdx: 5, numFmt: FMT_CLP, highlight: true },
      { label: "Empleabilidad 1.er año", colIdx: 6, numFmt: FMT_PCT, highlight: true },
      { label: "Duración real (semestres)", colIdx: 7, numFmt: FMT_DEC },
      { label: "Arancel anual mediano (CLP)", colIdx: 8, numFmt: FMT_CLP },
    ],
    filasExtra: (ws) => {
      const rCosto = ws.addRow([
        "Costo total estimado arancel (arancel * años reales)",
        { formula: 'IF(OR(B8="",B9=""),"",ROUND(B9*(B8/2),0))' },
        { formula: 'IF(OR(C8="",C9=""),"",ROUND(C9*(C8/2),0))' },
        { formula: 'IF(OR(D8="",D9=""),"",ROUND(D9*(D8/2),0))' },
      ]);
      [2, 3, 4].forEach((i) => celdaResultado(rCosto.getCell(i), FMT_CLP));
    },
  });

  const wsData = wb.addWorksheet("Datos_Oficiales");
  wsData.columns = [
    { width: 46 },
    { width: 28 },
    { width: 12 },
    { width: 18 },
    { width: 18 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
  ];
  estiloEncabezado(
    wsData.addRow([
      "Carrera (Tipo)",
      "Área",
      "Tipo",
      "Sueldo 1.er año (CLP)",
      "Sueldo 4.º año (CLP)",
      "Empleabilidad 1.er año",
      "Duración real (sem.)",
      "Arancel mediano (CLP)",
    ]),
  );
  for (const r of rows) {
    const row = wsData.addRow(r);
    row.getCell(4).numFmt = FMT_CLP;
    row.getCell(5).numFmt = FMT_CLP;
    row.getCell(6).numFmt = FMT_PCT;
    row.getCell(7).numFmt = FMT_DEC;
    row.getCell(8).numFmt = FMT_CLP;
  }

  const wsParam = wb.addWorksheet("Parametros");
  wsParam.columns = [{ width: 34 }, { width: 70 }];
  estiloEncabezado(wsParam.addRow(["Parámetro / Fuente", "Valor oficial"]));
  wsParam.addRow(["Fuente oficial", "mifuturo.cl (SIES, Mineduc Chile)"]);
  wsParam.addRow(["Edición", meta.edicion || "2026-2027"]);
  wsParam.addRow(["Moneda homogénea", `Pesos chilenos de ${meta.pesos_de || "2026-09"}`]);
  wsParam.addRow(["Fecha de consulta / corte", (meta.fetched_at || "").slice(0, 10)]);
  wsParam.addRow(["URL metodología", meta.metodologia_pdf_url || "https://www.mifuturo.cl"]);

  await protegerHoja(wsComp);
  await protegerHoja(wsData);
  await protegerHoja(wsParam);
  await wb.xlsx.writeFile(path.join(OUT_DIR, "comparador-carreras-chile.xlsx"));
}

async function buildPeru() {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "pe", "carreras", "carreras-pe.json"), "utf8"));
  const meta = data.meta || {};
  const rows = (data.carreras || [])
    .map((c) => [
      `${c.nombre} (${c.tipo === "universitaria" ? "Univ." : "Técnica"})`,
      c.tipo === "universitaria" ? "Universitaria" : "Técnica",
      c.rankGeneral ?? null,
      c.enaho?.mediana ?? null,
      c.mtpe?.nacional ?? null,
      c.enaho?.pctOcupados != null ? c.enaho.pctOcupados / 100 : null,
      c.enaho?.pctPension != null ? c.enaho.pctPension / 100 : null,
      c.sunedu?.universidades ?? null,
    ])
    .sort((a, b) => a[0].localeCompare(b[0], "es"));

  const wb = new ExcelJS.Workbook();
  const FMT_PEN = '"S/ "#,##0';
  const FMT_PCT = "0.0%";
  const FMT_INT = "#,##0";

  const wsComp = agregarComparadorGenerico({
    wb,
    titulo: "Comparador de Carreras Perú (ENAHO / MTPE / SUNEDU)",
    opcionesEjemplo: [rows[0][0], rows[1][0], rows[2][0]],
    totalFilasDatos: rows.length,
    fmtMoneda: FMT_PEN,
    fmtPct: FMT_PCT,
    columnasLookup: [
      { label: "Nivel formativo", colIdx: 2 },
      { label: "Ranking general", colIdx: 3, numFmt: FMT_INT },
      { label: "Mediana ingreso mensual (ENAHO, S/)", colIdx: 4, numFmt: FMT_PEN, highlight: true },
      { label: "Sueldo formal joven (MTPE, S/)", colIdx: 5, numFmt: FMT_PEN },
      { label: "% Ocupados (ENAHO)", colIdx: 6, numFmt: FMT_PCT, highlight: true },
      { label: "% Con pensión (formalidad)", colIdx: 7, numFmt: FMT_PCT },
      { label: "Universidades licenciadas (SUNEDU)", colIdx: 8, numFmt: FMT_INT },
    ],
  });

  const wsData = wb.addWorksheet("Datos_Oficiales");
  wsData.columns = [
    { width: 44 },
    { width: 16 },
    { width: 12 },
    { width: 20 },
    { width: 20 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
  ];
  estiloEncabezado(
    wsData.addRow([
      "Carrera (Nivel)",
      "Nivel",
      "Rank",
      "Mediana ENAHO (S/)",
      "Sueldo MTPE (S/)",
      "% Ocupados",
      "% Con pensión",
      "Univ. SUNEDU",
    ]),
  );
  for (const r of rows) {
    const row = wsData.addRow(r);
    row.getCell(4).numFmt = FMT_PEN;
    row.getCell(5).numFmt = FMT_PEN;
    row.getCell(6).numFmt = FMT_PCT;
    row.getCell(7).numFmt = FMT_PCT;
    row.getCell(8).numFmt = FMT_INT;
  }

  const wsParam = wb.addWorksheet("Parametros");
  wsParam.columns = [{ width: 32 }, { width: 72 }];
  estiloEncabezado(wsParam.addRow(["Parámetro / Fuente", "Valor oficial"]));
  wsParam.addRow(["Fuentes oficiales", "INEI ENAHO, MTPE-DISEL, SUNEDU, BCRP"]);
  wsParam.addRow(["Unidad monetaria", meta.unidad || "S/ mensuales"]);
  wsParam.addRow(["Período ENAHO", meta.periodoEnaho || "2022-2024"]);
  wsParam.addRow(["Fecha de corte", meta.fechaCorte || "2026-11-25"]);

  await protegerHoja(wsComp);
  await protegerHoja(wsData);
  await protegerHoja(wsParam);
  await wb.xlsx.writeFile(path.join(OUT_DIR, "comparador-carreras-peru.xlsx"));
}

async function buildColombia() {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "co", "carreras.json"), "utf8"));
  const meta = data.meta || {};
  const rows = (data.programas || [])
    .map((p) => [
      `${p.programa_normalizado} (${p.nivel_formacion})`,
      p.area_conocimiento || "",
      p.nivel_formacion || "",
      p.mediana_cop_2026 ?? null,
      p.mediana_smmlv ?? null,
      p.pct_4plus_smmlv != null ? p.pct_4plus_smmlv / 100 : null,
      p.graduados_cotizantes ?? null,
      p.n_ies ?? null,
    ])
    .sort((a, b) => a[0].localeCompare(b[0], "es"));

  const wb = new ExcelJS.Workbook();
  const FMT_COP = '"$"#,##0';
  const FMT_PCT = "0.0%";
  const FMT_DEC = "0.00";
  const FMT_INT = "#,##0";

  const wsComp = agregarComparadorGenerico({
    wb,
    titulo: "Comparador de Carreras Colombia (OLE / SNIES 2026)",
    opcionesEjemplo: [rows[0][0], rows[1][0], rows[2][0]],
    totalFilasDatos: rows.length,
    fmtMoneda: FMT_COP,
    fmtPct: FMT_PCT,
    columnasLookup: [
      { label: "Área de conocimiento", colIdx: 2 },
      { label: "Nivel de formación", colIdx: 3 },
      { label: "Mediana salarial 2026 (COP)", colIdx: 4, numFmt: FMT_COP, highlight: true },
      { label: "Mediana en SMMLV", colIdx: 5, numFmt: FMT_DEC },
      { label: "% Graduados ≥ 4 SMMLV", colIdx: 6, numFmt: FMT_PCT, highlight: true },
      { label: "Graduados cotizantes (OLE)", colIdx: 7, numFmt: FMT_INT },
      { label: "N.º de IES", colIdx: 8, numFmt: FMT_INT },
    ],
  });

  const wsData = wb.addWorksheet("Datos_Oficiales");
  wsData.columns = [
    { width: 48 },
    { width: 32 },
    { width: 20 },
    { width: 20 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
    { width: 12 },
  ];
  estiloEncabezado(
    wsData.addRow([
      "Programa (Nivel)",
      "Área",
      "Nivel",
      "Mediana COP 2026",
      "Mediana SMMLV",
      "% ≥ 4 SMMLV",
      "Cotizantes",
      "IES",
    ]),
  );
  for (const r of rows) {
    const row = wsData.addRow(r);
    row.getCell(4).numFmt = FMT_COP;
    row.getCell(5).numFmt = FMT_DEC;
    row.getCell(6).numFmt = FMT_PCT;
    row.getCell(7).numFmt = FMT_INT;
    row.getCell(8).numFmt = FMT_INT;
  }

  const wsParam = wb.addWorksheet("Parametros");
  wsParam.columns = [{ width: 32 }, { width: 72 }];
  estiloEncabezado(wsParam.addRow(["Parámetro / Fuente", "Valor oficial"]));
  wsParam.addRow(["Fuente OLE", meta.fuente_ole || "Observatorio Laboral para la Educación (Mineducación)"]);
  wsParam.addRow(["URL OLE", meta.fuente_ole_url || "https://ole.mineducacion.gov.co"]);
  wsParam.addRow(["Cohorte / seguimiento", `${meta.cohorte || "2020-2022"} / ${meta.anio_seguimiento || 2023}`]);
  wsParam.addRow(["SMMLV 2026 aplicado (COP)", meta.smmlv_2026_cop || 1750905]);

  await protegerHoja(wsComp);
  await protegerHoja(wsData);
  await protegerHoja(wsParam);
  await wb.xlsx.writeFile(path.join(OUT_DIR, "comparador-carreras-colombia.xlsx"));
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await buildChile();
  await buildPeru();
  await buildColombia();
  console.log("OK: comparadores de carreras generados en", OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
