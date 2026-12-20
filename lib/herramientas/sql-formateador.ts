/**
 * Formateador SQL 100% en el cliente usando `sql-formatter` (carga diferida)
 * más tokenizer liviano para resaltado sobrio en la salida.
 */

export type SqlDialect = "tsql" | "postgresql" | "mysql" | "sql";

export interface SqlFormatOptions {
  language: SqlDialect;
  keywordCase: "upper" | "lower";
  tabWidth: 2 | 4;
}

export interface SqlFormatResult {
  output: string;
  error: string | null;
}

export const SQL_DIALECTS: readonly { value: SqlDialect; label: string }[] = [
  { value: "tsql", label: "SQL Server (T-SQL)" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "sql", label: "DuckDB / Estándar" },
] as const;

export const SQL_EXAMPLES: readonly { label: string; code: string }[] = [
  {
    label: "Ventas por sucursal",
    code: "select s.nombre_sucursal, sum(v.monto_clp) as ventas from ventas v join sucursales s on s.id_sucursal=v.id_sucursal where v.fecha>='2026-01-01' group by s.nombre_sucursal order by ventas desc;",
  },
  {
    label: "CTE + RANK",
    code: "with ranking as (select region, producto, sum(monto_total) as total, rank() over (partition by region order by sum(monto_total) desc) as pos from ventas group by region, producto) select * from ranking where pos<=3;",
  },
];

const SQL_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "OUTER", "CROSS",
  "ON", "AND", "OR", "NOT", "IN", "IS", "NULL", "AS", "GROUP", "BY", "HAVING", "ORDER",
  "ASC", "DESC", "LIMIT", "OFFSET", "TOP", "DISTINCT", "WITH", "UNION", "ALL", "CASE",
  "WHEN", "THEN", "ELSE", "END", "OVER", "PARTITION", "SUM", "COUNT", "AVG", "MIN", "MAX",
  "RANK", "ROW_NUMBER", "DENSE_RANK", "COALESCE", "CAST", "CONVERT", "DATE", "BETWEEN",
  "LIKE", "EXISTS", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE",
]);

export type SqlTokenKind = "keyword" | "string" | "comment" | "number" | "punct" | "ident" | "whitespace";

export interface SqlToken {
  kind: SqlTokenKind;
  value: string;
}

export function tokenizeSql(input: string): SqlToken[] {
  const tokens: SqlToken[] = [];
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

    if (two === "--") {
      let j = i + 2;
      while (j < n && input[j] !== "\n") j++;
      tokens.push({ kind: "comment", value: input.slice(i, j) });
      i = j;
      continue;
    }

    if (two === "/*") {
      const end = input.indexOf("*/", i + 2);
      const j = end === -1 ? n : end + 2;
      tokens.push({ kind: "comment", value: input.slice(i, j) });
      i = j;
      continue;
    }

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
      tokens.push({ kind: "string", value: input.slice(i, j) });
      i = j;
      continue;
    }

    if (ch >= "0" && ch <= "9") {
      let j = i + 1;
      while (j < n && /[0-9.]/.test(input[j]!)) j++;
      tokens.push({ kind: "number", value: input.slice(i, j) });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_]/.test(input[j]!)) j++;
      const word = input.slice(i, j);
      tokens.push({
        kind: SQL_KEYWORDS.has(word.toUpperCase()) ? "keyword" : "ident",
        value: word,
      });
      i = j;
      continue;
    }

    tokens.push({ kind: "punct", value: ch });
    i++;
  }

  return tokens;
}

export async function formatSqlClient(
  input: string,
  options: SqlFormatOptions
): Promise<SqlFormatResult> {
  if (!input.trim()) return { output: "", error: null };
  try {
    const { format } = await import("sql-formatter");
    const output = format(input, {
      language: options.language,
      keywordCase: options.keywordCase,
      tabWidth: options.tabWidth,
    });
    return { output, error: null };
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Error de sintaxis SQL.";
    return {
      output: input,
      error: `No pudimos formatear la consulta (${detail}). Revisa paréntesis o comillas sin cerrar.`,
    };
  }
}
