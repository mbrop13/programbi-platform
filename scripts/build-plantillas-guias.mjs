#!/usr/bin/env node
/**
 * Genera los recursos descargables reales (.xlsx, .sql, .pdf) para las guías
 * informativas (punto 3 y punto 5) y las guías nuevas (punto 6).
 *
 * Requiere: exceljs, jspdf (ambas en package.json).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const OUT_GUIAS = path.join(ROOT, "public", "plantillas", "guias");
const OUT_MX = path.join(ROOT, "public", "mx", "plantillas");
const OUT_AR = path.join(ROOT, "public", "ar", "plantillas");
const OUT_CO = path.join(ROOT, "public", "co", "plantillas");
const OUT_PE = path.join(ROOT, "public", "pe", "plantillas");

for (const dir of [OUT_GUIAS, OUT_MX, OUT_AR, OUT_CO, OUT_PE]) {
  fs.mkdirSync(dir, { recursive: true });
}

const COLOR_HEADER_BG = "FF0F172A";
const COLOR_HEADER_FG = "FFFFFFFF";
const COLOR_INPUT_BG = "FFFEF9C3";
const COLOR_RESULT_BG = "FFECFDF5";
const COLOR_BORDER = "FFCBD5E1";

const CLP_FMT = '"$"#,##0';
const MXN_FMT = '"$"#,##0.00';
const ARS_FMT = '"$"#,##0.00';
const COP_FMT = '"$"#,##0';
const PEN_FMT = '"S/"#,##0.00';
const USD_FMT = '"USD "#,##0.00';
const PCT_FMT = "0.00%";

function styleHeaderRow(row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: COLOR_HEADER_FG }, size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_HEADER_BG } };
    cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  });
  row.height = 24;
}

function styleInputCell(cell) {
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_INPUT_BG } };
  cell.border = {
    top: { style: "thin", color: { argb: COLOR_BORDER } },
    left: { style: "thin", color: { argb: COLOR_BORDER } },
    bottom: { style: "thin", color: { argb: COLOR_BORDER } },
    right: { style: "thin", color: { argb: COLOR_BORDER } },
  };
}

function styleResultCell(cell) {
  cell.font = { bold: true, size: 11 };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_RESULT_BG } };
  cell.border = {
    top: { style: "thin", color: { argb: COLOR_BORDER } },
    left: { style: "thin", color: { argb: COLOR_BORDER } },
    bottom: { style: "thin", color: { argb: COLOR_BORDER } },
    right: { style: "thin", color: { argb: COLOR_BORDER } },
  };
}

function addStyledTable(ws, headers, rows, widths) {
  if (widths) ws.columns = widths.map((w) => ({ width: w }));
  const h = ws.addRow(headers);
  styleHeaderRow(h);
  for (const r of rows) {
    const row = ws.addRow(r);
    row.eachCell((c) => {
      c.alignment = { vertical: "top", wrapText: true };
    });
  }
}

/* 1. 30 formulas Excel + ejercicios */
async function buildFormulasExcel30() {
  const wb = new ExcelJS.Workbook();
  const ws1 = wb.addWorksheet("Indice_30_Formulas");
  const formulas = [
    ["1", "Básica", "SUMA / SUM", "=SUMA(B2:B10)", "Suma un rango de celdas numéricas"],
    ["2", "Básica", "PROMEDIO / AVERAGE", "=PROMEDIO(B2:B10)", "Media aritmética de un rango"],
    ["3", "Básica", "MIN / MIN", "=MIN(B2:B10)", "Valor mínimo del rango"],
    ["4", "Básica", "MAX / MAX", "=MAX(B2:B10)", "Valor máximo del rango"],
    ["5", "Básica", "CONTAR / COUNT", "=CONTAR(B2:B10)", "Cuenta celdas con números"],
    ["6", "Básica", "CONTARA / COUNTA", "=CONTARA(A2:A10)", "Cuenta celdas no vacías"],
    ["7", "Básica", "REDONDEAR / ROUND", "=REDONDEAR(C2;0)", "Redondea a N decimales"],
    ["8", "Lógica", "SI / IF", '=SI(D2>=100000;"Alto";"Normal")', "Evalúa una condición lógica"],
    ["9", "Lógica", "Y / AND", '=Y(D2>0;E2="Pagado")', "Verdadero si todas las condiciones se cumplen"],
    ["10", "Lógica", "O / OR", '=O(E2="Vencido";E2="Pendiente")', "Verdadero si al menos una se cumple"],
    ["11", "Lógica", "SI.ERROR / IFERROR", "=SI.ERROR(D2/F2;0)", "Captura errores como #DIV/0! o #N/D"],
    ["12", "Condicional", "SUMAR.SI / SUMIF", '=SUMAR.SI(B2:B13;"Norte";D2:D13)', "Suma con 1 criterio"],
    ["13", "Condicional", "SUMAR.SI.CONJUNTO / SUMIFS", '=SUMAR.SI.CONJUNTO(D2:D13;B2:B13;"Norte";C2:C13;"Software")', "Suma con múltiples criterios"],
    ["14", "Condicional", "CONTAR.SI / COUNTIF", '=CONTAR.SI(E2:E13;"Pagado")', "Cuenta registros que cumplen 1 criterio"],
    ["15", "Condicional", "CONTAR.SI.CONJUNTO / COUNTIFS", '=CONTAR.SI.CONJUNTO(B2:B13;"Norte";E2:E13;"Pagado")', "Cuenta con múltiples criterios"],
    ["16", "Condicional", "PROMEDIO.SI / AVERAGEIF", '=PROMEDIO.SI(B2:B13;"Norte";D2:D13)', "Promedio condicional simple"],
    ["17", "Búsqueda", "BUSCARX / XLOOKUP", '=BUSCARX(A2;Clientes!A:A;Clientes!B:B;"No existe")', "Búsqueda moderna en cualquier dirección"],
    ["18", "Búsqueda", "BUSCARV / VLOOKUP", "=BUSCARV(A2;Clientes!A:C;2;FALSO)", "Búsqueda vertical clásica por primera columna"],
    ["19", "Búsqueda", "INDICE + COINCIDIR / INDEX+MATCH", "=INDICE(Clientes!B:B;COINCIDIR(A2;Clientes!A:A;0))", "Alternativa flexible a BUSCARV"],
    ["20", "Texto", "ESPACIOS / TRIM", "=ESPACIOS(A2)", "Elimina espacios sobrantes al inicio, medio y fin"],
    ["21", "Texto", "MAYUSC / UPPER", "=MAYUSC(A2)", "Convierte texto a mayúsculas"],
    ["22", "Texto", "NOMPROPIO / PROPER", "=NOMPROPIO(A2)", "Capitaliza la primera letra de cada palabra"],
    ["23", "Texto", "IZQUIERDA / LEFT", "=IZQUIERDA(A2;4)", "Extrae N caracteres desde el inicio"],
    ["24", "Texto", "DERECHA / RIGHT", "=DERECHA(A2;3)", "Extrae N caracteres desde el final"],
    ["25", "Texto", "UNIRCADENAS / TEXTJOIN", '=UNIRCADENAS(" - ";VERDADERO;A2:C2)', "Concatena rangos con separador ignorando vacíos"],
    ["26", "Fecha", "HOY / TODAY", "=HOY()", "Fecha actual dinámica del sistema"],
    ["27", "Fecha", "FIN.MES / EOMONTH", "=FIN.MES(A2;0)", "Último día del mes de una fecha"],
    ["28", "Fecha", "DIAS / DAYS", "=DIAS(B2;A2)", "Días calendario entre dos fechas"],
    ["29", "Dinámica", "FILTRAR / FILTER", '=FILTRAR(A2:E13;B2:B13="Norte")', "Devuelve tabla filtrada dinámicamente (Excel 365)"],
    ["30", "Dinámica", "UNICOS / UNIQUE", "=UNICOS(B2:B13)", "Lista de valores únicos sin duplicados (Excel 365)"],
  ];
  addStyledTable(ws1, ["#", "Categoría", "Fórmula (ES / EN)", "Ejemplo (ES)", "Para qué sirve"], formulas, [6, 15, 32, 52, 48]);

  const ws2 = wb.addWorksheet("Datos_Ejemplo");
  const ventas = [
    ["V-001", "Norte", "Software", 1250000, "Pagado"],
    ["V-002", "Centro", "Servicios", 840000, "Pagado"],
    ["V-003", "Norte", "Hardware", 2100000, "Pendiente"],
    ["V-004", "Sur", "Software", 960000, "Pagado"],
    ["V-005", "Centro", "Software", 1450000, "Pagado"],
    ["V-006", "Norte", "Software", 1120000, "Pagado"],
    ["V-007", "Sur", "Servicios", 670000, "Vencido"],
    ["V-008", "Centro", "Hardware", 1890000, "Pagado"],
  ];
  addStyledTable(ws2, ["ID", "Zona", "Categoría", "Monto", "Estado"], ventas, [12, 14, 16, 18, 14]);
  for (let r = 2; r <= 9; r++) ws2.getCell(`D${r}`).numFmt = CLP_FMT;

  const ws3 = wb.addWorksheet("Ejercicios_Resueltos");
  ws3.columns = [{ width: 42 }, { width: 22 }, { width: 38 }];
  styleHeaderRow(ws3.addRow(["Ejercicio", "Resultado (Fórmula)", "Fórmula usada"]));
  const ex = [
    ["Total ventas zona Norte", { formula: 'SUMIF(Datos_Ejemplo!B2:B9,"Norte",Datos_Ejemplo!D2:D9)' }, 'SUMAR.SI(B2:B9;"Norte";D2:D9)', CLP_FMT],
    ["Total Software en zona Norte", { formula: 'SUMIFS(Datos_Ejemplo!D2:D9,Datos_Ejemplo!B2:B9,"Norte",Datos_Ejemplo!C2:C9,"Software")' }, 'SUMAR.SI.CONJUNTO(...)', CLP_FMT],
    ["Cantidad de ventas pagadas", { formula: 'COUNTIF(Datos_Ejemplo!E2:E9,"Pagado")' }, 'CONTAR.SI(E2:E9;"Pagado")', "#,##0"],
    ["Promedio general de ventas", { formula: "AVERAGE(Datos_Ejemplo!D2:D9)" }, "PROMEDIO(D2:D9)", CLP_FMT],
    ['Clasificación venta V-001 (>=1M Alto)', { formula: 'IF(Datos_Ejemplo!D2>=1000000,"Alto","Normal")' }, 'SI(D2>=1000000;"Alto";"Normal")', "@"],
  ];
  for (const [lbl, val, desc, fmt] of ex) {
    const row = ws3.addRow([lbl, val, desc]);
    styleResultCell(row.getCell(2));
    row.getCell(2).numFmt = fmt;
  }

  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "30-formulas-excel-ejercicios.xlsx"));
}

/* 2. 20 consultas SQL (.sql) */
function buildConsultasSql20() {
  const sql = `-- ============================================================================
-- ProgramBI | 20 Consultas SQL Listas para Copiar y Practicar
-- Compatible con SQL Server (T-SQL) y adaptable a PostgreSQL / MySQL
-- Guía: https://www.programbi.com/guias/consultas-sql-ejemplos
-- ============================================================================

-- 0. ESQUEMA DE PRÁCTICA
CREATE TABLE Clientes (
  ClienteID INT PRIMARY KEY,
  Nombre VARCHAR(100),
  Pais VARCHAR(50),
  Segmento VARCHAR(30)
);

CREATE TABLE Ventas (
  VentaID INT PRIMARY KEY,
  ClienteID INT,
  Fecha DATE,
  Producto VARCHAR(80),
  Cantidad INT,
  PrecioUnitario DECIMAL(12,2),
  Estado VARCHAR(20)
);

-- 1. Selección básica con alias y cálculo de monto neto
SELECT VentaID, Fecha, Producto, Cantidad * PrecioUnitario AS MontoTotal
FROM Ventas;

-- 2. Filtro por estado y rango de fechas
SELECT VentaID, ClienteID, Fecha, Cantidad * PrecioUnitario AS MontoTotal
FROM Ventas
WHERE Estado = 'Completado' AND Fecha >= '2026-01-01';

-- 3. Top 5 ventas más altas
SELECT TOP 5 VentaID, Producto, Cantidad * PrecioUnitario AS MontoTotal
FROM Ventas
ORDER BY MontoTotal DESC;

-- 4. Valores únicos de países
SELECT DISTINCT Pais FROM Clientes ORDER BY Pais;

-- 5. Agregación total y promedio
SELECT COUNT(*) AS TotalOrdenes, SUM(Cantidad * PrecioUnitario) AS VentaTotal, AVG(Cantidad * PrecioUnitario) AS TicketPromedio
FROM Ventas
WHERE Estado = 'Completado';

-- 6. Ventas agrupadas por producto
SELECT Producto, SUM(Cantidad) AS Unidades, SUM(Cantidad * PrecioUnitario) AS VentaTotal
FROM Ventas
WHERE Estado = 'Completado'
GROUP BY Producto
ORDER BY VentaTotal DESC;

-- 7. Filtrar grupos con HAVING (productos con más de 1.000.000)
SELECT Producto, SUM(Cantidad * PrecioUnitario) AS VentaTotal
FROM Ventas
GROUP BY Producto
HAVING SUM(Cantidad * PrecioUnitario) > 1000000;

-- 8. INNER JOIN entre Ventas y Clientes
SELECT v.VentaID, c.Nombre, c.Pais, v.Fecha, v.Cantidad * v.PrecioUnitario AS Monto
FROM Ventas v
INNER JOIN Clientes c ON v.ClienteID = c.ClienteID;

-- 9. LEFT JOIN + Anti-Join: clientes sin compras
SELECT c.ClienteID, c.Nombre, c.Pais
FROM Clientes c
LEFT JOIN Ventas v ON c.ClienteID = v.ClienteID
WHERE v.VentaID IS NULL;

-- 10. Ventas por país y segmento
SELECT c.Pais, c.Segmento, SUM(v.Cantidad * v.PrecioUnitario) AS VentaTotal
FROM Ventas v
JOIN Clientes c ON v.ClienteID = c.ClienteID
WHERE v.Estado = 'Completado'
GROUP BY c.Pais, c.Segmento;

-- 11. Clasificación condicional con CASE
SELECT VentaID,
       Cantidad * PrecioUnitario AS Monto,
       CASE
         WHEN Cantidad * PrecioUnitario >= 500000 THEN 'Grande'
         WHEN Cantidad * PrecioUnitario >= 150000 THEN 'Mediana'
         ELSE 'Pequeña'
       END AS TamanoTicket
FROM Ventas;

-- 12. Ventas mensuales con FORMAT
SELECT FORMAT(Fecha, 'yyyy-MM') AS Mes, SUM(Cantidad * PrecioUnitario) AS VentaMes
FROM Ventas
WHERE Estado = 'Completado'
GROUP BY FORMAT(Fecha, 'yyyy-MM')
ORDER BY Mes;

-- 13. Subconsulta: ventas sobre el promedio
SELECT VentaID, Producto, Cantidad * PrecioUnitario AS Monto
FROM Ventas
WHERE (Cantidad * PrecioUnitario) > (SELECT AVG(Cantidad * PrecioUnitario) FROM Ventas);

-- 14. CTE para resumir ventas por cliente y filtrar top
WITH ResumenClientes AS (
  SELECT ClienteID, SUM(Cantidad * PrecioUnitario) AS TotalGastado
  FROM Ventas
  WHERE Estado = 'Completado'
  GROUP BY ClienteID
)
SELECT c.Nombre, c.Pais, r.TotalGastado
FROM ResumenClientes r
JOIN Clientes c ON r.ClienteID = c.ClienteID
ORDER BY r.TotalGastado DESC;

-- 15. Window Function: Ranking por país (DENSE_RANK)
WITH PorCliente AS (
  SELECT c.Pais, c.Nombre, SUM(v.Cantidad * v.PrecioUnitario) AS Venta
  FROM Ventas v
  JOIN Clientes c ON v.ClienteID = c.ClienteID
  GROUP BY c.Pais, c.Nombre
)
SELECT Pais, Nombre, Venta,
       DENSE_RANK() OVER (PARTITION BY Pais ORDER BY Venta DESC) AS RankingPais
FROM PorCliente;

-- 16. Acumulado móvil (Running Total) por fecha
SELECT Fecha,
       SUM(Cantidad * PrecioUnitario) AS VentaDia,
       SUM(SUM(Cantidad * PrecioUnitario)) OVER (ORDER BY Fecha) AS VentaAcumulada
FROM Ventas
GROUP BY Fecha
ORDER BY Fecha;

-- 17. Comparación mes contra mes anterior (LAG)
WITH Mensual AS (
  SELECT FORMAT(Fecha, 'yyyy-MM') AS Mes, SUM(Cantidad * PrecioUnitario) AS Venta
  FROM Ventas
  GROUP BY FORMAT(Fecha, 'yyyy-MM')
)
SELECT Mes, Venta,
       LAG(Venta) OVER (ORDER BY Mes) AS MesAnterior,
       Venta - LAG(Venta) OVER (ORDER BY Mes) AS Diferencia
FROM Mensual;

-- 18. Participación porcentual sobre el total
SELECT Producto,
       SUM(Cantidad * PrecioUnitario) AS Venta,
       CAST(100.0 * SUM(Cantidad * PrecioUnitario) / NULLIF(SUM(SUM(Cantidad * PrecioUnitario)) OVER (), 0) AS DECIMAL(5,2)) AS PctTotal
FROM Ventas
GROUP BY Producto;

-- 19. Detectar duplicados potenciales (mismo cliente, fecha y producto)
SELECT ClienteID, Fecha, Producto, COUNT(*) AS Repeticiones
FROM Ventas
GROUP BY ClienteID, Fecha, Producto
HAVING COUNT(*) > 1;

-- 20. Última compra registrada de cada cliente (ROW_NUMBER)
WITH Ordenadas AS (
  SELECT ClienteID, VentaID, Fecha,
         ROW_NUMBER() OVER (PARTITION BY ClienteID ORDER BY Fecha DESC, VentaID DESC) AS rn
  FROM Ventas
)
SELECT ClienteID, VentaID, Fecha
FROM Ordenadas
WHERE rn = 1;
`;
  fs.writeFileSync(path.join(OUT_GUIAS, "20-consultas-sql-ejemplos.sql"), sql, "utf8");
}

/* 3. Control de ventas en Excel */
async function buildControlVentas() {
  const wb = new ExcelJS.Workbook();
  const ws1 = wb.addWorksheet("Registro_Ventas");
  const rows = [
    ["2026-11-02", "Noviembre", "Ana Silva", "Power BI Pro", 4, 290000, { formula: "E2*F2" }],
    ["2026-11-05", "Noviembre", "Luis Rojas", "Excel Avanzado", 6, 169000, { formula: "E3*F3" }],
    ["2026-11-10", "Noviembre", "Ana Silva", "SQL Server", 3, 185000, { formula: "E4*F4" }],
    ["2026-11-18", "Noviembre", "Carla Díaz", "Power BI Pro", 5, 290000, { formula: "E5*F5" }],
    ["2026-12-03", "Diciembre", "Luis Rojas", "Power BI Pro", 7, 290000, { formula: "E6*F6" }],
    ["2026-12-07", "Diciembre", "Ana Silva", "Excel Avanzado", 8, 169000, { formula: "E7*F7" }],
  ];
  addStyledTable(ws1, ["Fecha", "Mes", "Vendedor", "Producto", "Unidades", "Precio Unit.", "Venta Total"], rows, [14, 14, 18, 20, 12, 16, 18]);
  for (let r = 2; r <= 7; r++) {
    ws1.getCell(`F${r}`).numFmt = CLP_FMT;
    ws1.getCell(`G${r}`).numFmt = CLP_FMT;
    styleResultCell(ws1.getCell(`G${r}`));
  }

  const ws2 = wb.addWorksheet("Resumen_y_Metas");
  ws2.columns = [{ width: 20 }, { width: 18 }, { width: 18 }, { width: 16 }, { width: 12 }];
  styleHeaderRow(ws2.addRow(["Vendedor", "Venta Total", "Meta Mensual", "% Cumplimiento", "Ranking"]));
  const vends = [
    ["Ana Silva", 3000000],
    ["Luis Rojas", 2800000],
    ["Carla Díaz", 2000000],
  ];
  vends.forEach(([v, meta], i) => {
    const r = i + 2;
    const row = ws2.addRow([
      v,
      { formula: `SUMIF(Registro_Ventas!C$2:C$7,A${r},Registro_Ventas!G$2:G$7)` },
      meta,
      { formula: `IFERROR(B${r}/C${r},0)` },
      { formula: `RANK(B${r},B$2:B$4)` },
    ]);
    styleInputCell(row.getCell(3));
    styleResultCell(row.getCell(2));
    styleResultCell(row.getCell(4));
    row.getCell(2).numFmt = CLP_FMT;
    row.getCell(3).numFmt = CLP_FMT;
    row.getCell(4).numFmt = PCT_FMT;
  });

  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "control-de-ventas-excel.xlsx"));
}

/* 4. Prompts para Excel */
async function buildPromptsExcel() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Prompts_Excel");
  const rows = [
    ["Fórmulas", "Generar fórmula BUSCARX en español", "Actúa como analista senior de Excel en español (separador ';'). Tengo una tabla Ventas[RUT] y otra Clientes[RUT;RazonSocial]. Dame la fórmula BUSCARX para traer la razón social con manejo de no encontrado y explica cada argumento.", "Cambiar nombres de tabla/columna", "Probar en 3 filas con un RUT inexistente"],
    ["Limpieza", "Normalizar fechas y montos como texto", "Tengo una columna con fechas mezcladas (DD/MM/AAAA y texto) y montos con '$' y puntos. Dame los pasos exactos en Power Query (lenguaje M) para tipar ambos sin perder decimales.", "Especificar región (Chile/MX/CO)", "Confirmar fila de totales antes y después"],
    ["Auditoría", "Explicar fórmula anidada compleja", "Explica paso a paso qué hace esta fórmula de Excel y señala dónde podría fallar por división por cero o tipos de texto: [PEGAR FÓRMULA]", "Pegar fórmula exacta", "Evaluar con F9 o Evaluar fórmula en Excel"],
    ["Reportes", "Resumir tabla dinámica para gerencia", "A partir de esta tabla agregada (anonimizada, sin nombres ni RUT), redacta 3 hallazgos ejecutivos y 2 alertas sobre caídas mayores al 10%.", "Pegar solo tabla agregada", "Cotejar cada porcentaje contra la tabla"],
  ];
  addStyledTable(ws, ["Categoría", "Objetivo", "Prompt listo para copiar", "Variables a ajustar", "Cómo verificar"], rows, [16, 30, 62, 26, 30]);
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "plantilla-prompts-excel.xlsx"));
}

/* 5. Checklist MCP Power BI + Claude (.pdf) */
function buildMcpPdf() {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Checklist MCP: Power BI + Claude Desktop", 14, 20);
  doc.setFontSize(10);
  doc.text("ProgramBI | https://www.programbi.com/guias/mcp-power-bi-claude", 14, 28);
  const lines = [
    "1. Requisitos previos:",
    "   - Claude Desktop instalado (Windows o macOS) y cuenta activa.",
    "   - Node.js LTS o Python/uv según el servidor MCP elegido.",
    "   - Modelo tabular / Power BI Desktop abierto o dataset de prueba (sin datos confidenciales).",
    "",
    "2. Archivo claude_desktop_config.json:",
    "   - Windows: %APPDATA%\\Claude\\claude_desktop_config.json",
    "   - macOS: ~/Library/Application Support/Claude/claude_desktop_config.json",
    "   - Validar sintaxis JSON antes de reiniciar Claude Desktop.",
    "",
    "3. Verificacion de seguridad y privacidad:",
    "   - Otorgar permisos solo a carpetas/modelos de trabajo autorizados.",
    "   - Nunca exponer credenciales en texto plano dentro de prompts.",
    "   - Confirmar modo solo lectura antes de ejecutar consultas sobre modelos productivos.",
    "",
    "4. Pruebas de humo en Claude:",
    "   - Listar tablas y medidas del modelo.",
    "   - Pedir explicacion de una medida DAX existente.",
    "   - Validar los resultados contra DAX Studio o Power BI Desktop.",
  ];
  let y = 40;
  for (const line of lines) {
    doc.text(line, 14, y);
    y += 7;
  }
  const buf = Buffer.from(doc.output("arraybuffer"));
  fs.writeFileSync(path.join(OUT_GUIAS, "checklist-mcp-power-bi-claude.pdf"), buf);
}

/* 6. Gemini analisis de datos (.xlsx) */
async function buildPromptsGemini() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Prompts_Gemini_Excel_CSV");
  const rows = [
    ["Exploración CSV", "Detectar columnas sucias y nulos", "Analiza este CSV de ventas (anonimizado). Lista columnas, tipo detectado, cantidad de nulos, duplicados por ID y valores atípicos. No inventes filas.", "Revisar conteo de filas real"],
    ["Google Sheets", "Fórmula en español para Sheets", "Dame una fórmula para Google Sheets en español (punto y coma) que sume la columna D si B='Norte' y C='Pagado', usando SUMAR.SI.CONJUNTO.", "Validar contra filtro manual"],
    ["Gráficos", "Elegir gráfico y ejes", "Según esta tabla resumen de 12 meses por categoría, sugiere el tipo de gráfico adecuado en Sheets o Excel, eje X, serie y KPI principal.", "Comprobar escala y etiquetas"],
    ["Validación", "Cruzar totales de tabla", "Verifica si la suma de subtotales por categoría coincide con el total general de la fila final y marca cualquier diferencia.", "Revisar con =SUMA()"],
  ];
  addStyledTable(ws, ["Caso", "Objetivo", "Prompt para Gemini", "Verificación obligatoria"], rows, [18, 28, 65, 32]);
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "plantilla-prompts-gemini-datos.xlsx"));
}

/* 7. IA para Excel ChatGPT / Claude / Gemini */
async function buildPromptsIaExcel() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Prompts_Multi_IA");
  const rows = [
    ["Fórmulas complejas", "BUSCARX / SI anidado", "Claude / ChatGPT", "Genera fórmula Excel en español (;) para clasificar comisiones por tramo y explica qué devuelve si el valor es vacío."],
    ["Power Query", "Limpiar carpeta de archivos", "Claude", "Escribe código M en Power Query para combinar 12 Excel mensuales eliminando filas de totales y normalizando fechas."],
    ["Google Sheets", "Integrar con Workspace", "Gemini", "Sugiere fórmula ARRAYFORMULA / QUERY en Google Sheets para consolidar respuestas de formulario por mes."],
    ["Privacidad", "Anonimizar antes de subir", "Todas", "Checklist: eliminar RUT/DNI, nombres propios, correos y sueldos nominales antes de adjuntar el archivo a cualquier chat."],
  ];
  addStyledTable(ws, ["Tarea", "Caso de uso", "IA recomendada", "Prompt base"], rows, [20, 26, 20, 68]);
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "plantilla-prompts-ia-excel.xlsx"));
}

/* 8. Plan estudio Power BI (6.1) */
async function buildPlanEstudioPowerBi() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Plan_8_Semanas");
  const rows = [
    ["Semana 1", "Básico-Intermedio", "Conexión a fuentes y Power Query (limpieza ETL)", "2 clases (4 h)", "Pendiente"],
    ["Semana 2", "Básico-Intermedio", "Modelado estrella: hechos, dimensiones y calendario", "2 clases (4 h)", "Pendiente"],
    ["Semana 3", "Básico-Intermedio", "DAX esencial: CALCULATE, DIVIDE, FILTER", "2 clases (4 h)", "Pendiente"],
    ["Semana 4", "Básico-Intermedio", "Time Intelligence (YTD, YoY) y proyecto tablero", "2 clases (4 h)", "Pendiente"],
    ["Semana 5", "Básico-Intermedio", "Visualización ejecutiva y presentación de proyecto", "2 clases (4 h)", "Pendiente"],
    ["Semana 6-10", "Avanzado", "DAX avanzado, Power BI Service, Gateway y RLS", "20 h en vivo", "Opcional"],
  ];
  addStyledTable(ws, ["Etapa", "Nivel", "Temario principal", "Carga", "Estado"], rows, [14, 20, 48, 16, 14]);
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "plan-estudio-power-bi-en-vivo.xlsx"));
}

/* 9. Vacaciones y Prima Vacacional MX 2027 (6.2) */
async function buildVacacionesMx2027() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 38 }, { width: 18 }, { width: 44 }];
  styleHeaderRow(wsP.addRow(["Parámetro oficial México", "Valor", "Fuente oficial (consultada dic 2026)"]));
  wsP.addRow(["UMA diaria 2026 (ref. hasta ene 2027)", 117.31, "INEGI (DOF ene 2026). UMA 2027 rige desde 1 feb 2027."]);
  wsP.addRow(["Exención prima vacacional (15 UMA)", { formula: "B2*15" }, "Art. 93 fracc. XIV LISR"]);
  wsP.addRow(["Prima vacacional mínima (%)", 0.25, "Art. 80 Ley Federal del Trabajo"]);
  wsP.addRow(["SMG diario 2027 (desde 1 ene 2027)", 348.12, "CONASAMI 2027 (zona general)"]);
  wsP.addRow(["SM ZLFN diario 2027 (desde 1 ene 2027)", 462.91, "CONASAMI 2027 (Zona Libre Frontera Norte)"]);
  wsP.getCell("B2").numFmt = MXN_FMT;
  wsP.getCell("B3").numFmt = MXN_FMT;
  wsP.getCell("B4").numFmt = PCT_FMT;
  wsP.getCell("B5").numFmt = MXN_FMT;
  wsP.getCell("B6").numFmt = MXN_FMT;

  wsP.addRow(["", "", ""]);
  styleHeaderRow(wsP.addRow(["Años cumplidos (desde)", "Días LFT art. 76", "Referencia Vacaciones Dignas"]));
  const tablaLft = [
    [1, 12, "Año 1"], [2, 14, "Año 2"], [3, 16, "Año 3"], [4, 18, "Año 4"], [5, 20, "Año 5"],
    [6, 22, "6 a 10 años"], [11, 24, "11 a 15 años"], [16, 26, "16 a 20 años"], [21, 28, "21 a 25 años"], [26, 30, "26 a 30 años"],
  ];
  for (const r of tablaLft) wsP.addRow(r);

  const wsC = wb.addWorksheet("Calculo_Vacaciones");
  wsC.columns = [{ width: 38 }, { width: 22 }];
  styleHeaderRow(wsC.addRow(["Concepto", "Valor"]));
  wsC.addRow(["Salario diario cuota diaria (MXN)", 650]);
  wsC.addRow(["Años de antigüedad cumplidos", 3]);
  wsC.addRow(["Días laborados en el año en curso (proporcional)", 180]);
  wsC.addRow(["Días de vacaciones por tabla LFT", { formula: "VLOOKUP(B3,Parametros!A9:B18,2,TRUE)" }]);
  wsC.addRow(["Días proporcionales devengados", { formula: "ROUND(B5*(B4/365),2)" }]);
  wsC.addRow(["Pago de vacaciones proporcionales", { formula: "ROUND(B6*B2,2)" }]);
  wsC.addRow(["Prima vacacional (25 % mínimo)", { formula: "ROUND(B7*Parametros!B4,2)" }]);
  wsC.addRow(["Prima vacacional exenta ISR (tope 15 UMA)", { formula: "MIN(B8,Parametros!B3)" }]);
  wsC.addRow(["Prima vacacional gravada para ISR", { formula: "MAX(0,B8-B9)" }]);
  [2, 3, 4].forEach((r) => styleInputCell(wsC.getCell(`B${r}`)));
  [5, 6, 7, 8, 9, 10].forEach((r) => styleResultCell(wsC.getCell(`B${r}`)));
  [2, 7, 8, 9, 10].forEach((r) => (wsC.getCell(`B${r}`).numFmt = MXN_FMT));

  await wb.xlsx.writeFile(path.join(OUT_MX, "vacaciones-prima-vacacional-mexico-2027.xlsx"));
}

/* 10. Comparador planes Claude (6.3) */
async function buildComparadorClaude() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Planes_Claude_USD");
  ws.columns = [{ width: 20 }, { width: 16 }, { width: 16 }, { width: 18 }, { width: 46 }];
  styleHeaderRow(ws.addRow(["Plan Anthropic", "Mensual (USD)", "Anual/mes (USD)", "Local estimado", "Uso recomendado"]));
  const tcRow = ["Tipo cambio local", 950, "", "", "Edita B2 según tu país (CLP 950, MXN 19, PEN 3.45, COP 3600)"];
  const plans = [
    ["Claude Free", 0, 0, { formula: "B2*$B$7" }, "Pruebas ocasionales con límite cada 5 h"],
    ["Claude Pro", 20, 17, { formula: "B3*$B$7" }, "Uso diario en Excel, PDFs, Proyectos y Artefactos"],
    ["Claude Max (5x)", 100, 100, { formula: "B4*$B$7" }, "Trabajo intensivo diario (5x capacidad de Pro)"],
    ["Claude Max (20x)", 200, 200, { formula: "B5*$B$7" }, "Uso intensivo continuo sin tope práctico cada 5 h"],
    ["Claude Team Std", 25, 20, { formula: "B6*$B$7" }, "Equipos (2–150 asientos), administración y privacidad"],
  ];
  for (const p of plans) {
    const row = ws.addRow(p);
    row.getCell(2).numFmt = USD_FMT;
    row.getCell(3).numFmt = USD_FMT;
    row.getCell(4).numFmt = "#,##0";
    styleResultCell(row.getCell(4));
  }
  const rTc = ws.addRow(["Tipo de cambio (editable)", 950, "", "", tcRow[4]]);
  styleInputCell(rTc.getCell(2));
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "comparador-planes-claude-ia.xlsx"));
}

/* 11. Nómina México 2027 (6.4) */
async function buildNominaMx2027() {
  const wb = new ExcelJS.Workbook();
  const params = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "mx", "parametros-laborales-2026.json"), "utf8"));
  const wsP = wb.addWorksheet("Parametros");
  wsP.columns = [{ width: 38 }, { width: 18 }, { width: 18 }, { width: 42 }];
  styleHeaderRow(wsP.addRow(["Parámetro México", "Valor", "Vigencia", "Fuente oficial"]));
  wsP.addRow(["UMA diaria", 117.31, "2026 (ref. ene 2027)", "INEGI DOF ene 2026"]);
  wsP.addRow(["UMA mensual", 3566.22, "2026 (ref. ene 2027)", "INEGI DOF ene 2026"]);
  wsP.addRow(["Salario mínimo general diario 2027", 348.12, "Desde 1 ene 2027", "CONASAMI 2027"]);
  wsP.addRow(["Salario mínimo ZLFN diario 2027", 462.91, "Desde 1 ene 2027", "CONASAMI 2027"]);
  wsP.addRow(["Subsidio al empleo mensual (15.02% UMA)", 535.65, "Vigente", "Decreto subsidio al empleo"]);
  wsP.addRow(["Tope ingresos subsidio al empleo", 11492.66, "Vigente", "Decreto subsidio al empleo"]);
  for (let r = 2; r <= 7; r++) wsP.getCell(`B${r}`).numFmt = MXN_FMT;

  wsP.addRow(["", "", "", ""]);
  styleHeaderRow(wsP.addRow(["Lím. Inferior", "Lím. Superior", "Cuota Fija", "% Excedente"]));
  for (const t of params.isrArt96Mensual.tramos) {
    wsP.addRow([t.limiteInferior, t.limiteSuperior ?? 999999999, t.cuotaFija, t.porcentajeExcedente / 100]);
  }

  const wsN = wb.addWorksheet("Nomina_Mensual");
  wsN.columns = [{ width: 36 }, { width: 22 }];
  styleHeaderRow(wsN.addRow(["Concepto de nómina mensual", "Importe (MXN)"]));
  wsN.addRow(["Sueldo mensual bruto", 18000]);
  wsN.addRow(["Otras percepciones gravadas", 0]);
  wsN.addRow(["Total percepciones gravadas", { formula: "B2+B3" }]);
  wsN.addRow(["Cuota obrera IMSS estimada (2.375% ref.)", { formula: "ROUND(B4*0.02375,2)" }]);
  wsN.addRow(["Límite inferior ISR aplicable", { formula: "VLOOKUP(B4,Parametros!A10:D20,1,TRUE)" }]);
  wsN.addRow(["Cuota fija ISR", { formula: "VLOOKUP(B4,Parametros!A10:D20,3,TRUE)" }]);
  wsN.addRow(["% sobre excedente", { formula: "VLOOKUP(B4,Parametros!A10:D20,4,TRUE)" }]);
  wsN.addRow(["ISR causado antes de subsidio", { formula: "ROUND((B4-B6)*B8+B7,2)" }]);
  wsN.addRow(["Subsidio al empleo aplicable", { formula: "IF(B4<=Parametros!B7,MIN(Parametros!B6,B9),0)" }]);
  wsN.addRow(["ISR neto a retener", { formula: "MAX(0,B9-B10)" }]);
  wsN.addRow(["Neto a pagar al trabajador", { formula: "ROUND(B4-B5-B11,2)" }]);
  [2, 3].forEach((r) => styleInputCell(wsN.getCell(`B${r}`)));
  [4, 5, 9, 10, 11, 12].forEach((r) => styleResultCell(wsN.getCell(`B${r}`)));
  for (let r = 2; r <= 12; r++) wsN.getCell(`B${r}`).numFmt = r === 8 ? PCT_FMT : MXN_FMT;

  await wb.xlsx.writeFile(path.join(OUT_MX, "nomina-excel-mexico-2027.xlsx"));
}

/* 12. Matriz Diplomado vs Curso Power BI (6.5) */
async function buildMatrizDiplomado() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Matriz_Decision");
  const rows = [
    ["Horas de clase", 5, 4, 5, { formula: "B2*C2" }, { formula: "B2*D2" }],
    ["Práctica en vivo (Power Query + DAX)", 5, 3, 5, { formula: "B3*C3" }, { formula: "B3*D3" }],
    ["Costo / retorno en 3 meses", 4, 2, 5, { formula: "B4*C4" }, { formula: "B4*D4" }],
    ["Flexibilidad horaria y grabaciones", 4, 3, 5, { formula: "B5*C5" }, { formula: "B5*D5" }],
    ["Preparación base PL-300", 4, 4, 4, { formula: "B6*C6" }, { formula: "B6*D6" }],
  ];
  addStyledTable(ws, ["Criterio", "Peso (1-5)", "Diplomado (1-5)", "Curso en vivo (1-5)", "Puntaje Diplomado", "Puntaje Curso"], rows, [34, 14, 18, 20, 18, 18]);
  const tot = ws.addRow(["TOTAL PONDERADO", "", "", "", { formula: "SUM(E2:E6)" }, { formula: "SUM(F2:F6)" }]);
  styleResultCell(tot.getCell(5));
  styleResultCell(tot.getCell(6));
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "matriz-decision-diplomado-vs-curso-pbi.xlsx"));
}

/* 13. Reajuste Arriendo IPC Chile (6.6) */
async function buildReajusteIpcChile() {
  const wb = new ExcelJS.Workbook();
  const wsC = wb.addWorksheet("Calculadora_Arriendo");
  wsC.columns = [{ width: 42 }, { width: 22 }];
  styleHeaderRow(wsC.addRow(["Cálculo de reajuste por IPC (INE Chile)", "Valor"]));
  wsC.addRow(["Arriendo actual (CLP)", 650000]);
  wsC.addRow(["IPC acumulado período (ej. 4,5 % = 0,045)", 0.045]);
  wsC.addRow(["Aumento en pesos", { formula: "ROUND(B2*B3,0)" }]);
  wsC.addRow(["Nuevo arriendo reajustado", { formula: "B2+B4" }]);
  wsC.addRow(["Diferencia anual acumulada (12 meses)", { formula: "B4*12" }]);
  [2, 3].forEach((r) => styleInputCell(wsC.getCell(`B${r}`)));
  [4, 5, 6].forEach((r) => styleResultCell(wsC.getCell(`B${r}`)));
  wsC.getCell("B2").numFmt = CLP_FMT;
  wsC.getCell("B3").numFmt = PCT_FMT;
  wsC.getCell("B4").numFmt = CLP_FMT;
  wsC.getCell("B5").numFmt = CLP_FMT;
  wsC.getCell("B6").numFmt = CLP_FMT;
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "reajuste-arriendo-ipc-chile.xlsx"));
}

/* 14. SUMAR.SI.CONJUNTO ventas (6.7) */
async function buildSumarSiConjunto() {
  const wb = new ExcelJS.Workbook();
  const ws1 = wb.addWorksheet("Ventas_Base");
  const rows = [
    ["Enero", "Santiago", "Camila", "Laptop", 3, 750000, { formula: "E2*F2" }],
    ["Enero", "Valparaíso", "Diego", "Monitor", 5, 220000, { formula: "E3*F3" }],
    ["Febrero", "Santiago", "Camila", "Laptop", 2, 750000, { formula: "E4*F4" }],
    ["Febrero", "Santiago", "Diego", "Licencia", 10, 95000, { formula: "E5*F5" }],
    ["Marzo", "Concepción", "Camila", "Monitor", 4, 220000, { formula: "E6*F6" }],
  ];
  addStyledTable(ws1, ["Mes", "Sucursal", "Vendedor", "Producto", "Unidades", "Precio", "Total"], rows, [12, 16, 14, 14, 12, 14, 16]);
  for (let r = 2; r <= 6; r++) {
    ws1.getCell(`F${r}`).numFmt = CLP_FMT;
    ws1.getCell(`G${r}`).numFmt = CLP_FMT;
  }

  const ws2 = wb.addWorksheet("Ejercicios");
  ws2.columns = [{ width: 44 }, { width: 22 }];
  styleHeaderRow(ws2.addRow(["Pregunta de negocio", "Resultado"]));
  ws2.addRow(["Total vendido de Laptop (SUMAR.SI)", { formula: 'SUMIF(Ventas_Base!D2:D6,"Laptop",Ventas_Base!G2:G6)' }]);
  ws2.addRow(["Ventas de Camila en Santiago (SUMAR.SI.CONJUNTO)", { formula: 'SUMIFS(Ventas_Base!G2:G6,Ventas_Base!C2:C6,"Camila",Ventas_Base!B2:B6,"Santiago")' }]);
  ws2.addRow(["Total enero en Santiago (SUMAR.SI.CONJUNTO)", { formula: 'SUMIFS(Ventas_Base!G2:G6,Ventas_Base!A2:A6,"Enero",Ventas_Base!B2:B6,"Santiago")' }]);
  ws2.addRow(["Total con SUMAPRODUCTO (Unidades * Precio)", { formula: "SUMPRODUCT(Ventas_Base!E2:E6,Ventas_Base!F2:F6)" }]);
  for (let r = 2; r <= 5; r++) {
    styleResultCell(ws2.getCell(`B${r}`));
    ws2.getCell(`B${r}`).numFmt = CLP_FMT;
  }
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "ejercicios-sumar-si-conjunto-ventas.xlsx"));
}

/* 15. Modelo analítica financiera starter (6.8) */
async function buildAnaliticaFinanciera() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Retornos_Ejemplo");
  const rows = [
    ["Mes 1 (Ejemplo)", 100.0, 102.5, { formula: "(C2-B2)/B2" }],
    ["Mes 2 (Ejemplo)", 102.5, 101.0, { formula: "(C3-B3)/B3" }],
    ["Mes 3 (Ejemplo)", 101.0, 105.4, { formula: "(C4-B4)/B4" }],
    ["Mes 4 (Ejemplo)", 105.4, 108.2, { formula: "(C5-B5)/B5" }],
  ];
  addStyledTable(ws, ["Período (Datos ilustrativos)", "Valor Inicial", "Valor Final", "Retorno Mensual"], rows, [28, 16, 16, 18]);
  for (let r = 2; r <= 5; r++) ws.getCell(`D${r}`).numFmt = PCT_FMT;
  ws.addRow(["Retorno promedio mensual", "", "", { formula: "AVERAGE(D2:D5)" }]);
  ws.addRow(["Volatilidad mensual (DESVEST.M)", "", "", { formula: "STDEV.S(D2:D5)" }]);
  ws.getCell("D6").numFmt = PCT_FMT;
  ws.getCell("D7").numFmt = PCT_FMT;
  styleResultCell(ws.getCell("D6"));
  styleResultCell(ws.getCell("D7"));
  await wb.xlsx.writeFile(path.join(OUT_GUIAS, "modelo-analitica-financiera-starter.xlsx"));
}

/* 16. Ruta salarial analista MX (6.9) */
async function buildSueldoAnalistaMx() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Sueldos_Mexico");
  const rows = [
    ["Junior (0-2 años)", 15000, 25000, "Excel avanzado, SQL básico, Power BI inicial", "OCCMundial / Indeed / Glassdoor"],
    ["Semi-Senior (2-5 años)", 28000, 42000, "Modelado DAX, SQL avanzado, Python / Pandas", "OCCMundial / Indeed / Glassdoor"],
    ["Senior (5+ años)", 50000, 80000, "Arquitectura BI, Cloud, liderazgo y negocio", "Glassdoor / Levels.fyi / Talentosy"],
  ];
  addStyledTable(ws, ["Nivel", "Mínimo MXN/mes", "Máximo MXN/mes", "Stack clave", "Fuentes de referencia"], rows, [24, 18, 18, 44, 34]);
  for (let r = 2; r <= 4; r++) {
    ws.getCell(`B${r}`).numFmt = MXN_FMT;
    ws.getCell(`C${r}`).numFmt = MXN_FMT;
  }
  await wb.xlsx.writeFile(path.join(OUT_MX, "ruta-salarial-analista-datos-mexico.xlsx"));
}

/* 17. Recibo de sueldo Argentina (6.10) */
async function buildReciboSueldoAr() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros_Ley20744");
  wsP.columns = [{ width: 42 }, { width: 16 }, { width: 42 }];
  styleHeaderRow(wsP.addRow(["Concepto legal (Ley 20.744)", "Alícuota", "Norma"]));
  wsP.addRow(["Aporte Jubilación (SIPA)", 0.11, "Ley 24.241 (11 % trabajador)"]);
  wsP.addRow(["Aporte PAMI (INSSJP)", 0.03, "Ley 19.032 (3 % trabajador)"]);
  wsP.addRow(["Aporte Obra Social", 0.03, "Ley 23.660 (3 % trabajador)"]);
  wsP.addRow(["Cuota sindical referencial (editable)", 0.02, "Según CCT aplicable (0 % si no afiliado)"]);
  for (let r = 2; r <= 5; r++) wsP.getCell(`B${r}`).numFmt = PCT_FMT;
  styleInputCell(wsP.getCell("B5"));

  const wsR = wb.addWorksheet("Recibo_Sueldo");
  wsR.columns = [{ width: 42 }, { width: 22 }];
  styleHeaderRow(wsR.addRow(["Concepto del recibo mensual", "Importe (ARS)"]));
  wsR.addRow(["Sueldo básico remunerativo", 1800000]);
  wsR.addRow(["Adicionales remunerativos (antigüedad / presentismo)", 180000]);
  wsR.addRow(["Conceptos no remunerativos", 0]);
  wsR.addRow(["Total haberes remunerativos", { formula: "B2+B3" }]);
  wsR.addRow(["Descuento Jubilación (11 %)", { formula: "ROUND(B5*Parametros_Ley20744!B2,2)" }]);
  wsR.addRow(["Descuento PAMI (3 %)", { formula: "ROUND(B5*Parametros_Ley20744!B3,2)" }]);
  wsR.addRow(["Descuento Obra Social (3 %)", { formula: "ROUND(B5*Parametros_Ley20744!B4,2)" }]);
  wsR.addRow(["Cuota sindical", { formula: "ROUND(B5*Parametros_Ley20744!B5,2)" }]);
  wsR.addRow(["Total deducciones", { formula: "SUM(B6:B9)" }]);
  wsR.addRow(["SUELDO NETO A COBRAR", { formula: "B5+B4-B10" }]);
  [2, 3, 4].forEach((r) => styleInputCell(wsR.getCell(`B${r}`)));
  [5, 10, 11].forEach((r) => styleResultCell(wsR.getCell(`B${r}`)));
  for (let r = 2; r <= 11; r++) wsR.getCell(`B${r}`).numFmt = ARS_FMT;

  await wb.xlsx.writeFile(path.join(OUT_AR, "recibo-de-sueldo-argentina.xlsx"));
}

/* 18. Horas extras y recargos Colombia (6.11) */
async function buildHorasExtrasCo() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros_CO");
  wsP.columns = [{ width: 44 }, { width: 18 }, { width: 44 }];
  styleHeaderRow(wsP.addRow(["Parámetro laboral Colombia", "Valor", "Norma oficial vigente (dic 2026)"]));
  wsP.addRow(["SMMLV vigente 2026 (2027 aún sin publicar)", 1750905, "Decreto 1469/2025 y 0159/2026"]);
  wsP.addRow(["Divisor mensual jornada 42 horas", 210, "Ley 2101 de 2021 (desde 15 jul 2026)"]);
  wsP.addRow(["Recargo nocturno (7 p.m. a 6 a.m.)", 0.35, "Ley 2466 de 2025 (+35 %)"]);
  wsP.addRow(["Recargo dominical/festivo (jul 2026 - jun 2027)", 0.90, "Ley 2466 de 2025 (+90 %; 100 % desde jul 2027)"]);
  wsP.addRow(["Extra diurna (+25 %)", 1.25, "Factor multiplicador 1,25"]);
  wsP.addRow(["Extra nocturna (+75 %)", 1.75, "Factor multiplicador 1,75"]);
  wsP.addRow(["Extra dominical diurna (+115 %)", 2.15, "Factor multiplicador 2,15"]);
  wsP.addRow(["Extra dominical nocturna (+165 %)", 2.65, "Factor multiplicador 2,65"]);
  wsP.getCell("B2").numFmt = COP_FMT;
  wsP.getCell("B4").numFmt = PCT_FMT;
  wsP.getCell("B5").numFmt = PCT_FMT;

  const wsC = wb.addWorksheet("Calculo_Horas");
  wsC.columns = [{ width: 38 }, { width: 22 }];
  styleHeaderRow(wsC.addRow(["Cálculo de horas extras y recargos", "Valor (COP)"]));
  wsC.addRow(["Salario mensual básico", 1750905]);
  wsC.addRow(["Valor hora ordinaria (/ 210 h)", { formula: "ROUND(B2/Parametros_CO!B3,0)" }]);
  wsC.addRow(["Horas extra diurnas del mes", 4]);
  wsC.addRow(["Horas extra nocturnas del mes", 2]);
  wsC.addRow(["Horas recargo nocturno ordinario (7 p.m.-6 a.m.)", 8]);
  wsC.addRow(["Horas recargo dominical/festivo (90 %)", 8]);
  wsC.addRow(["Total extras diurnas", { formula: "ROUND(B4*B3*Parametros_CO!B6,0)" }]);
  wsC.addRow(["Total extras nocturnas", { formula: "ROUND(B5*B3*Parametros_CO!B7,0)" }]);
  wsC.addRow(["Total recargo nocturno", { formula: "ROUND(B6*B3*Parametros_CO!B4,0)" }]);
  wsC.addRow(["Total recargo dominical/festivo", { formula: "ROUND(B7*B3*Parametros_CO!B5,0)" }]);
  wsC.addRow(["TOTAL EXTRAS Y RECARGOS", { formula: "SUM(B8:B11)" }]);
  [2, 4, 5, 6, 7].forEach((r) => styleInputCell(wsC.getCell(`B${r}`)));
  [3, 8, 9, 10, 11, 12].forEach((r) => styleResultCell(wsC.getCell(`B${r}`)));
  [2, 3, 8, 9, 10, 11, 12].forEach((r) => (wsC.getCell(`B${r}`).numFmt = COP_FMT));

  await wb.xlsx.writeFile(path.join(OUT_CO, "horas-extras-recargos-colombia.xlsx"));
}

/* 19. Vacaciones truncas Perú (6.13) */
async function buildVacacionesPeru() {
  const wb = new ExcelJS.Workbook();
  const wsP = wb.addWorksheet("Parametros_PE");
  wsP.columns = [{ width: 42 }, { width: 18 }, { width: 44 }];
  styleHeaderRow(wsP.addRow(["Parámetro laboral Perú", "Valor", "Norma oficial vigente (dic 2026)"]));
  wsP.addRow(["RMV vigente desde 1 oct 2026 (S/)", 1230, "D.S. N.° 015-2026-TR (tramo 2: S/ 1.300 en 2027)"]);
  wsP.addRow(["Asignación familiar (10 % RMV)", { formula: "B2*0.1" }, "Ley 25129"]);
  wsP.addRow(["Días de vacaciones Régimen General / CAS", 30, "D.Leg. 713 / D.Leg. 1057"]);
  wsP.addRow(["Días de vacaciones Régimen MYPE", 15, "TUO Ley MYPE (REMYPE)"]);
  wsP.getCell("B2").numFmt = PEN_FMT;
  wsP.getCell("B3").numFmt = PEN_FMT;

  const wsC = wb.addWorksheet("Calculo_Truncas");
  wsC.columns = [{ width: 40 }, { width: 22 }];
  styleHeaderRow(wsC.addRow(["Cálculo vacaciones truncas (Rég. General)", "Valor (S/)"]));
  wsC.addRow(["Remuneración computable mensual (S/)", 3000]);
  wsC.addRow(["Meses completos laborados", 7]);
  wsC.addRow(["Días adicionales laborados", 15]);
  wsC.addRow(["Factor régimen (1 = General/CAS, 0.5 = MYPE)", 1]);
  wsC.addRow(["Vacaciones truncas por meses", { formula: "ROUND((B2/12)*B3*B5,2)" }]);
  wsC.addRow(["Vacaciones truncas por días", { formula: "ROUND((B2/360)*B4*B5,2)" }]);
  wsC.addRow(["TOTAL VACACIONES TRUNCAS BRUTO", { formula: "B6+B7" }]);
  [2, 3, 4, 5].forEach((r) => styleInputCell(wsC.getCell(`B${r}`)));
  [6, 7, 8].forEach((r) => styleResultCell(wsC.getCell(`B${r}`)));
  [2, 6, 7, 8].forEach((r) => (wsC.getCell(`B${r}`).numFmt = PEN_FMT));

  await wb.xlsx.writeFile(path.join(OUT_PE, "vacaciones-truncas-peru-2026.xlsx"));
}

/* 20. Ruta salarial analista Argentina (6.14) */
async function buildSueldoAnalistaAr() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Sueldos_Argentina");
  const rows = [
    ["Junior (0-2 años)", "$1.300.000 - $1.785.000 ARS", "USD 800 - 1.100", "Excel, SQL básico, Power BI"],
    ["Semi-Senior (2-5 años)", "$1.820.000 - $2.557.772 ARS", "USD 1.300 - 2.100", "SQL avanzado, DAX, Python / Pandas"],
    ["Senior (5+ años)", "$2.650.000 - $3.382.000 ARS", "USD 2.100 - 4.300+", "Arquitectura BI, Cloud, inglés fluido"],
  ];
  addStyledTable(ws, ["Nivel", "Mercado local bruto (Sysarmy)", "Remoto exterior (USD/mes)", "Herramientas clave"], rows, [24, 30, 26, 40]);
  await wb.xlsx.writeFile(path.join(OUT_AR, "ruta-salarial-analista-datos-argentina.xlsx"));
}

async function main() {
  await buildFormulasExcel30();
  buildConsultasSql20();
  await buildControlVentas();
  await buildPromptsExcel();
  buildMcpPdf();
  await buildPromptsGemini();
  await buildPromptsIaExcel();
  await buildPlanEstudioPowerBi();
  await buildVacacionesMx2027();
  await buildComparadorClaude();
  await buildNominaMx2027();
  await buildMatrizDiplomado();
  await buildReajusteIpcChile();
  await buildSumarSiConjunto();
  await buildAnaliticaFinanciera();
  await buildSueldoAnalistaMx();
  await buildReciboSueldoAr();
  await buildHorasExtrasCo();
  await buildVacacionesPeru();
  await buildSueldoAnalistaAr();
  console.log("OK: 20 recursos generados en public/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
