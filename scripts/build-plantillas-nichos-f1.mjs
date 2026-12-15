import ExcelJS from "exceljs";
import path from "node:path";

const ROOT = process.cwd();

const COLOR_VERDE = "FFECDFD5"; // fallback overridden below
const FILL_AMARILLO = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF9C3" } };
const FILL_VERDE = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
const FILL_HEADER = { type: "pattern", pattern: "solid", fgColor: { argb: "FF171716" } };
const FONT_HEADER = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
const FONT_BOLD = { bold: true, size: 11 };
const CLP_FMT = "$#,##0";
const PCT_FMT = "0.00%";

function protegerFormulas(ws) {
  ws.protect("programbi", { selectLockedCells: true, selectUnlockedCells: true });
}

async function buildBoletasHonorarios() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ProgramBI";
  wb.created = new Date("2026-12-15T00:00:00Z");

  // 1. Parametros
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [
    { width: 16 },
    { width: 18 },
    { width: 20 },
    { width: 58 },
  ];
  wsP.addRow(["Año", "Tasa retención", "Vigente desde", "Fuente oficial"]);
  wsP.getRow(1).eachCell((c) => {
    c.fill = FILL_HEADER;
    c.font = FONT_HEADER;
  });

  const tasas = [
    [2025, 0.145, "2025-01-01", "https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html"],
    [2026, 0.1525, "2026-01-01", "https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html"],
    [2027, 0.16, "2027-01-01", "https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html"],
    [2028, 0.17, "2028-01-01", "https://www.bcn.cl/leychile/navegar?idNorma=1128420"],
  ];
  for (const r of tasas) {
    const row = wsP.addRow(r);
    row.getCell(2).numFmt = PCT_FMT;
  }

  // 2. Boletas_Mensuales
  const wsM = wb.addWorksheet("Boletas_Mensuales");
  wsM.columns = [
    { width: 14 },
    { width: 26 },
    { width: 10 },
    { width: 18 },
    { width: 14 },
    { width: 18 },
    { width: 18 },
  ];
  wsM.addRow([
    "Fecha",
    "Cliente (ficticio)",
    "Año",
    "Monto bruto",
    "Tasa",
    "Retención",
    "Líquido",
  ]);
  wsM.getRow(1).eachCell((c) => {
    c.fill = FILL_HEADER;
    c.font = FONT_HEADER;
  });

  const ejemplos = [
    ["2027-01-15", "Empresa Ejemplo Norte SpA", 2027, 1000000],
    ["2027-02-12", "Consultora Demo Sur Ltda.", 2027, 1250000],
    ["2027-03-20", "Servicios Ficticios Pacífico", 2027, 850000],
  ];

  ejemplos.forEach((ej, i) => {
    const r = i + 2;
    const row = wsM.addRow([
      ej[0],
      ej[1],
      ej[2],
      ej[3],
      { formula: `INDEX(Parametros!$B$2:$B$5,MATCH(C${r},Parametros!$A$2:$A$5,0))`, result: 0.16 },
      { formula: `ROUND(D${r}*E${r},0)`, result: Math.round(ej[3] * 0.16) },
      { formula: `D${r}-F${r}`, result: ej[3] - Math.round(ej[3] * 0.16) },
    ]);
    [1, 2, 3, 4].forEach((c) => {
      row.getCell(c).fill = FILL_AMARILLO;
      row.getCell(c).protection = { locked: false };
    });
    row.getCell(4).numFmt = CLP_FMT;
    row.getCell(5).numFmt = PCT_FMT;
    row.getCell(6).numFmt = CLP_FMT;
    row.getCell(7).numFmt = CLP_FMT;
    row.getCell(6).fill = FILL_VERDE;
    row.getCell(7).fill = FILL_VERDE;
  });

  const totRow = wsM.addRow([
    "",
    "Total anual",
    "",
    { formula: "SUM(D2:D4)", result: 3100000 },
    "",
    { formula: "SUM(F2:F4)", result: 496000 },
    { formula: "SUM(G2:G4)", result: 2604000 },
  ]);
  totRow.font = FONT_BOLD;
  [4, 6, 7].forEach((c) => {
    totRow.getCell(c).numFmt = CLP_FMT;
    totRow.getCell(c).fill = FILL_VERDE;
  });
  protegerFormulas(wsM);

  // 3. Liquido_a_Bruto
  const wsI = wb.addWorksheet("Liquido_a_Bruto");
  wsI.columns = [{ width: 32 }, { width: 20 }];
  wsI.addRow(["Concepto", "Valor"]);
  wsI.getRow(1).eachCell((c) => {
    c.fill = FILL_HEADER;
    c.font = FONT_HEADER;
  });
  const r2 = wsI.addRow(["Año de la boleta", 2027]);
  r2.getCell(2).fill = FILL_AMARILLO;
  r2.getCell(2).protection = { locked: false };

  const r3 = wsI.addRow(["Líquido deseado (CLP)", 840000]);
  r3.getCell(2).fill = FILL_AMARILLO;
  r3.getCell(2).numFmt = CLP_FMT;
  r3.getCell(2).protection = { locked: false };

  const r4 = wsI.addRow([
    "Tasa de retención vigente",
    { formula: "INDEX(Parametros!$B$2:$B$5,MATCH(B2,Parametros!$A$2:$A$5,0))", result: 0.16 },
  ]);
  r4.getCell(2).numFmt = PCT_FMT;

  const r5 = wsI.addRow([
    "Monto bruto a emitir",
    { formula: "ROUND(B3/(1-B4),0)", result: 1000000 },
  ]);
  r5.getCell(2).numFmt = CLP_FMT;
  r5.getCell(2).fill = FILL_VERDE;
  r5.getCell(2).font = FONT_BOLD;

  const r6 = wsI.addRow([
    "Retención SII en pesos",
    { formula: "B5-B3", result: 160000 },
  ]);
  r6.getCell(2).numFmt = CLP_FMT;
  r6.getCell(2).fill = FILL_VERDE;
  protegerFormulas(wsI);

  const out = path.join(ROOT, "public", "plantillas", "guias", "boletas-honorarios-chile-2027.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

async function buildClaudePractica() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ProgramBI";
  wb.created = new Date("2026-12-15T00:00:00Z");

  const wsIntro = wb.addWorksheet("Instrucciones");
  wsIntro.columns = [{ width: 24 }, { width: 70 }];
  wsIntro.addRow(["Hoja", "Uso práctico con Claude para Excel"]);
  wsIntro.getRow(1).eachCell((c) => {
    c.fill = FILL_HEADER;
    c.font = FONT_HEADER;
  });

  const hojas = [
    ["01_Limpiar_Texto", "Normaliza espacios, mayúsculas y RUT/códigos ficticios", "Limpia la columna Cliente en A2:A6 quitando espacios extra y aplicando formato Nombre Propio.", ["  juan pérez  ", "MARIA GOMEZ", "pedro  lopez", "  ana torres", "carlos díaz"]],
    ["02_Fechas_Mixtas", "Unifica fechas en formatos distintos a YYYY-MM-DD", "Convierte las fechas de A2:A6 al formato estándar YYYY-MM-DD en la columna B.", ["15/01/2027", "2027-02-03", "04-03-2027", "2027/04/10", "18.05.2027"]],
    ["03_Formulas_BUSCARX", "Genera BUSCARX con manejo de error SI.NO.ENCONTRADO", "Escribe en B2:B5 una fórmula BUSCARX que busque el código de A2:A5 en D2:E4.", ["P-101", "P-102", "P-999", "P-103"]],
    ["04_Validar_Duplicados", "Detecta folios duplicados antes de cerrar el mes", "Marca en la columna B qué facturas de A2:A6 están repetidas usando CONTAR.SI.", ["F-1001", "F-1002", "F-1001", "F-1003", "F-1002"]],
    ["05_Tabla_Dinamica", "Propone estructura de tabla resumen por categoría y mes", "Resume las ventas ficticias de A1:C6 por Categoría y ordena de mayor a menor.", ["Software", "Servicios", "Software", "Capacitación", "Servicios"]],
    ["06_Conciliar_Listas", "Cruza dos listados ficticios y detecta diferencias", "Compara los montos de la columna B contra la columna C y señala las diferencias en D.", ["Doc-01", "Doc-02", "Doc-03", "Doc-04", "Doc-05"]],
    ["07_Auditar_Errores", "Explica y corrige #DIV/0! o #N/D sin romper dependencias", "Revisa las fórmulas de la columna C y envuelve las divisiones en SI.ERROR.", ["Meta A", "Meta B", "Meta C", "Meta D", "Meta E"]],
    ["08_KPI_Margen", "Calcula margen bruto y porcentaje por línea de producto", "Agrega columnas Margen ($) y Margen (%) en D y E con formato moneda y porcentaje.", ["Línea 1", "Línea 2", "Línea 3", "Línea 4", "Línea 5"]],
    ["09_Resumen_Gerencia", "Redacta 3 viñetas ejecutivas a partir de la tabla", "Resume en 3 viñetas qué área creció más y qué línea cayó respecto al presupuesto.", ["Norte", "Centro", "Sur", "Online", "Empresas"]],
    ["10_Checklist_Privacidad", "Verifica qué columnas anonimizar antes de usar IA", "Revisa los campos de A2:A6 e indica cuáles deben reemplazarse por IDs ficticios.", ["Nombre completo", "Correo corporativo", "ID_Empleado", "Sueldo líquido", "Departamento"]],
  ];

  for (const [nombre, desc, prompt, muestra] of hojas) {
    wsIntro.addRow([nombre, desc]);
    const ws = wb.addWorksheet(nombre);
    ws.columns = [{ width: 26 }, { width: 22 }, { width: 22 }, { width: 55 }];
    ws.addRow(["Prompt sugerido para Claude:", prompt]);
    ws.getRow(1).font = FONT_BOLD;
    ws.addRow(["Dato de ejemplo (ficticio)", "Valor A", "Valor B", "Resultado / Notas"]);
    ws.getRow(2).eachCell((c) => {
      c.fill = FILL_HEADER;
      c.font = FONT_HEADER;
    });
    muestra.forEach((item, idx) => {
      const r = ws.addRow([item, (idx + 1) * 1000, (idx + 1) * 950, ""]);
      r.getCell(1).fill = FILL_AMARILLO;
      r.getCell(2).fill = FILL_AMARILLO;
      r.getCell(3).fill = FILL_AMARILLO;
      r.getCell(4).fill = FILL_VERDE;
    });
  }

  const out = path.join(ROOT, "public", "plantillas", "guias", "claude-para-excel-practica.xlsx");
  await wb.xlsx.writeFile(out);
  console.log("Wrote:", out);
}

await buildBoletasHonorarios();
await buildClaudePractica();
