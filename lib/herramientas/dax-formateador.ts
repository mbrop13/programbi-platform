/**
 * Formateador determinista de DAX y diagnóstico básico en el cliente.
 *
 * Respeta textos entre comillas dobles, nombres de tabla entre comillas simples,
 * referencias entre corchetes `[Columna]` y comentarios de línea o bloque.
 */

export interface DaxDiagnostic {
  nivel: "error" | "aviso";
  mensaje: string;
}

export interface DaxFormatOptions {
  maxLineLength?: number;
  functionCase?: "upper" | "lower";
}

export type DaxTokenKind =
  | "keyword"
  | "function"
  | "string"
  | "table"
  | "column"
  | "comment"
  | "number"
  | "operator"
  | "punct"
  | "ident"
  | "whitespace";

export interface DaxToken {
  kind: DaxTokenKind;
  value: string;
}

export interface DaxFormatResult {
  output: string;
  diagnostics: DaxDiagnostic[];
  tokens: DaxToken[];
}

export const DAX_EXAMPLES: readonly { label: string; code: string }[] = [
  {
    label: "Ventas YTD",
    code: "Ventas YTD = CALCULATE(SUM(Ventas[Monto_CLP]),DATESYTD('Calendario'[Fecha]))",
  },
  {
    label: "Margen %",
    code: "Margen % = DIVIDE([Margen],[Ventas Netas],0)",
  },
  {
    label: "VAR / RETURN",
    code: "Crecimiento YoY = VAR Actual=[Ventas] VAR Anterior=CALCULATE([Ventas],SAMEPERIODLASTYEAR('Calendario'[Fecha])) RETURN IF(NOT ISBLANK(Anterior),DIVIDE(Actual-Anterior,Anterior),BLANK())",
  },
];

const DAX_KEYWORDS = new Set([
  "VAR",
  "RETURN",
  "EVALUATE",
  "DEFINE",
  "MEASURE",
  "ORDER",
  "BY",
  "ASC",
  "DESC",
  "TRUE",
  "FALSE",
  "IN",
  "NOT",
  "AND",
  "OR",
]);

const DAX_FUNCTIONS = new Set([
  "CALCULATE",
  "CALCULATETABLE",
  "SUM",
  "SUMX",
  "AVERAGE",
  "AVERAGEX",
  "COUNT",
  "COUNTA",
  "COUNTROWS",
  "DISTINCTCOUNT",
  "MIN",
  "MINX",
  "MAX",
  "MAXX",
  "DIVIDE",
  "IF",
  "IFERROR",
  "SWITCH",
  "FILTER",
  "ALL",
  "ALLEXCEPT",
  "ALLSELECTED",
  "REMOVEFILTERS",
  "KEEPFILTERS",
  "VALUES",
  "DISTINCT",
  "SELECTEDVALUE",
  "HASONEVALUE",
  "ISBLANK",
  "BLANK",
  "RELATED",
  "RELATEDTABLE",
  "LOOKUPVALUE",
  "DATESYTD",
  "DATESQTD",
  "DATESMTD",
  "DATEADD",
  "SAMEPERIODLASTYEAR",
  "TOTALYTD",
  "PARALLELPERIOD",
  "USERELATIONSHIP",
  "CROSSFILTER",
  "TREATAS",
  "SUMMARIZE",
  "SUMMARIZECOLUMNS",
  "ADDCOLUMNS",
  "SELECTCOLUMNS",
  "TOPN",
  "RANKX",
  "COALESCE",
  "FORMAT",
  "YEAR",
  "MONTH",
  "DAY",
  "TODAY",
  "NOW",
]);

export function tokenizeDax(input: string): DaxToken[] {
  const tokens: DaxToken[] = [];
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i]!;
    const two = input.slice(i, i + 2);

    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < n && /\s/.test(input[j]!)) j++;
      tokens.push({ kind: "whitespace", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Comentarios de línea // o --
    if (two === "//" || two === "--") {
      let j = i + 2;
      while (j < n && input[j] !== "\n") j++;
      tokens.push({ kind: "comment", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Comentario de bloque /* ... */
    if (two === "/*") {
      const end = input.indexOf("*/", i + 2);
      const j = end === -1 ? n : end + 2;
      tokens.push({ kind: "comment", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // String "..."
    if (ch === '"') {
      let j = i + 1;
      while (j < n) {
        if (input[j] === '"') {
          if (j + 1 < n && input[j + 1] === '"') {
            j += 2;
            continue;
          }
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: "string", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Nombre de tabla 'Calendario'
    if (ch === "'") {
      let j = i + 1;
      while (j < n) {
        if (input[j] === "'") {
          if (j + 1 < n && input[j + 1] === "'") {
            j += 2;
            continue;
          }
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: "table", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Columna / Medida [Ventas Netas]
    if (ch === "[") {
      let j = i + 1;
      while (j < n && input[j] !== "]") j++;
      if (j < n && input[j] === "]") j++;
      tokens.push({ kind: "column", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Número
    if (ch >= "0" && ch <= "9") {
      let j = i + 1;
      while (j < n && /[0-9.]/.test(input[j]!)) j++;
      tokens.push({ kind: "number", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Operadores dobles
    if (["&&", "||", "<>", "<=", ">=", "=="].includes(two)) {
      tokens.push({ kind: "operator", value: two });
      i += 2;
      continue;
    }

    if ("=+-*/<>^&".includes(ch)) {
      tokens.push({ kind: "operator", value: ch });
      i++;
      continue;
    }

    if ("(),;".includes(ch)) {
      tokens.push({ kind: "punct", value: ch });
      i++;
      continue;
    }

    if (/[A-Za-z_\u00C0-\u017F]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_.\u00C0-\u017F]/.test(input[j]!)) j++;
      const word = input.slice(i, j);
      const upper = word.toUpperCase();
      let k = j;
      while (k < n && (input[k] === " " || input[k] === "\t")) k++;
      if (DAX_KEYWORDS.has(upper)) {
        tokens.push({ kind: "keyword", value: word });
      } else if (DAX_FUNCTIONS.has(upper) || (k < n && input[k] === "(")) {
        tokens.push({ kind: "function", value: word });
      } else {
        tokens.push({ kind: "ident", value: word });
      }
      i = j;
      continue;
    }

    tokens.push({ kind: "ident", value: ch });
    i++;
  }

  return tokens;
}

export function diagnoseDax(tokens: DaxToken[]): DaxDiagnostic[] {
  const diagnostics: DaxDiagnostic[] = [];
  let parenDepth = 0;
  let hasSemicolonInCall = false;
  let hasSlash = false;
  let hasIfError = false;
  let hasUnclosedQuote = false;
  let hasUnclosedBracket = false;

  for (const tk of tokens) {
    if (tk.kind === "punct") {
      if (tk.value === "(") parenDepth++;
      if (tk.value === ")") parenDepth--;
      if (tk.value === ";" && parenDepth > 0) hasSemicolonInCall = true;
    } else if (tk.kind === "operator" && tk.value === "/") {
      hasSlash = true;
    } else if (tk.kind === "function" && tk.value.toUpperCase() === "IFERROR") {
      hasIfError = true;
    } else if (tk.kind === "string") {
      if (tk.value.length < 2 || !tk.value.endsWith('"')) hasUnclosedQuote = true;
    } else if (tk.kind === "table") {
      if (tk.value.length < 2 || !tk.value.endsWith("'")) hasUnclosedQuote = true;
    } else if (tk.kind === "column") {
      if (!tk.value.endsWith("]")) hasUnclosedBracket = true;
    }
  }

  if (parenDepth > 0) {
    diagnostics.push({
      nivel: "error",
      mensaje: `Falta cerrar ${parenDepth} paréntesis ")".`,
    });
  } else if (parenDepth < 0) {
    diagnostics.push({
      nivel: "error",
      mensaje: `Hay ${Math.abs(parenDepth)} paréntesis de cierre ")" de más.`,
    });
  }
  if (hasUnclosedBracket) {
    diagnostics.push({
      nivel: "error",
      mensaje: "Hay un corchete '[' de columna o medida sin cerrar.",
    });
  }
  if (hasUnclosedQuote) {
    diagnostics.push({
      nivel: "error",
      mensaje: "Hay comillas dobles o simples sin cerrar.",
    });
  }
  if (hasSemicolonInCall) {
    diagnostics.push({
      nivel: "aviso",
      mensaje:
        "Detectamos ';' dentro de una función DAX. En Power BI estándar suele usarse ',' como separador.",
    });
  }
  if (hasSlash) {
    diagnostics.push({
      nivel: "aviso",
      mensaje:
        "Usaste '/'. Considera DIVIDE(numerador, denominador, 0) para evitar errores por división por cero.",
    });
  }
  if (hasIfError) {
    diagnostics.push({
      nivel: "aviso",
      mensaje:
        "IFERROR en medidas puede ocultar errores reales y reducir rendimiento; prefiere DIVIDE o validaciones explícitas.",
    });
  }

  return diagnostics;
}

function applyCase(value: string, fnCase: "upper" | "lower"): string {
  return fnCase === "upper" ? value.toUpperCase() : value.toLowerCase();
}

export function formatDax(
  input: string,
  options?: DaxFormatOptions
): DaxFormatResult {
  const maxLen = options?.maxLineLength ?? 80;
  const fnCase = options?.functionCase ?? "upper";
  const rawTokens = tokenizeDax(input);
  const diagnostics = diagnoseDax(rawTokens);

  const nonWs = rawTokens.filter((t) => t.kind !== "whitespace");
  if (nonWs.length === 0) {
    return { output: "", diagnostics: [], tokens: [] };
  }

  // Normalizar mayúsculas/minúsculas en keywords y funciones conocidas.
  const norm = nonWs.map((tk) => {
    if (tk.kind === "keyword" || (tk.kind === "function" && DAX_FUNCTIONS.has(tk.value.toUpperCase()))) {
      return { ...tk, value: applyCase(tk.value, fnCase) };
    }
    return tk;
  });

  // Medimos la longitud de cada paréntesis `(` para expandir solo llamadas largas o anidadas.
  const closeMap = new Map<number, number>();
  const stack: number[] = [];
  for (let i = 0; i < norm.length; i++) {
    if (norm[i]!.kind === "punct" && norm[i]!.value === "(") {
      stack.push(i);
    } else if (norm[i]!.kind === "punct" && norm[i]!.value === ")" && stack.length > 0) {
      closeMap.set(stack.pop()!, i);
    }
  }

  function flatLength(start: number, end: number): number {
    let len = 0;
    for (let i = start; i <= end; i++) {
      len += norm[i]!.value.length + 1;
    }
    return len;
  }

  function shouldExpandCall(openIdx: number): boolean {
    const closeIdx = closeMap.get(openIdx);
    if (closeIdx === undefined) return true;
    const len = flatLength(openIdx, closeIdx);
    if (len > Math.max(40, maxLen * 0.65)) return true;
    for (let k = openIdx + 1; k < closeIdx; k++) {
      if (norm[k]!.kind === "punct" && norm[k]!.value === "(") return true;
      if (norm[k]!.kind === "comment") return true;
    }
    return false;
  }

  const expandedStack: boolean[] = [];
  let indent = 0;
  let out = "";
  const IND = "    ";

  const pushNewline = (extra = 0) => {
    out = out.replace(/[ \t]+$/, "");
    out += "\n" + IND.repeat(Math.max(0, indent + extra));
  };

  for (let i = 0; i < norm.length; i++) {
    const tk = norm[i]!;
    const prev = i > 0 ? norm[i - 1]! : null;
    const next = i + 1 < norm.length ? norm[i + 1]! : null;

    if (tk.kind === "comment") {
      if (out.length > 0 && !out.endsWith("\n")) out += " ";
      out += tk.value;
      pushNewline();
      continue;
    }

    if (tk.kind === "keyword" && (tk.value.toUpperCase() === "VAR" || tk.value.toUpperCase() === "RETURN")) {
      if (out.length > 0 && !out.endsWith("\n")) pushNewline();
      out += tk.value + " ";
      continue;
    }

    if (tk.kind === "punct" && tk.value === "(") {
      const expand = shouldExpandCall(i);
      expandedStack.push(expand);
      out += "(";
      if (expand) {
        indent++;
        pushNewline();
      }
      continue;
    }

    if (tk.kind === "punct" && tk.value === ")") {
      const wasExpanded = expandedStack.pop() ?? false;
      if (wasExpanded) {
        indent = Math.max(0, indent - 1);
        pushNewline();
      }
      out += ")";
      continue;
    }

    if (tk.kind === "punct" && (tk.value === "," || tk.value === ";")) {
      out = out.replace(/[ \t]+$/, "");
      out += tk.value;
      const inExpanded = expandedStack.length > 0 && expandedStack[expandedStack.length - 1];
      if (inExpanded) {
        pushNewline();
      } else {
        out += " ";
      }
      continue;
    }

    if (tk.kind === "operator" && (tk.value === "&&" || tk.value === "||")) {
      pushNewline();
      out += tk.value + " ";
      continue;
    }

    if (tk.kind === "operator") {
      if (out.length > 0 && !out.endsWith(" ") && !out.endsWith("\n") && !out.endsWith("(")) {
        out += " ";
      }
      out += tk.value;
      if (next && next.value !== ")" && next.value !== ",") {
        out += " ";
      }
      continue;
    }

    // Evitar espacio entre tabla y columna: 'Calendario'[Fecha]
    const isTableColumnJoin =
      prev && (prev.kind === "table" || prev.kind === "ident") && tk.kind === "column";
    if (
      out.length > 0 &&
      !out.endsWith(" ") &&
      !out.endsWith("\n") &&
      !out.endsWith("(") &&
      !isTableColumnJoin
    ) {
      out += " ";
    }
    out += tk.value;
  }

  const formatted = out.trim();
  return {
    output: formatted,
    diagnostics,
    tokens: tokenizeDax(formatted),
  };
}
