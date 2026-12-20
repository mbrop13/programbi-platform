/**
 * Traductor determinista de fórmulas de Excel Español ↔ Inglés.
 *
 * Basado en los nombres oficiales de Microsoft Excel (es-ES / en-US).
 * Implementa un tokenizer propio que preserva textos entre comillas,
 * nombres de hoja (`Ventas!`, `'Ventas 2026'!`), tablas/columnas (`[Columna]`),
 * referencias externas (`[Libro.xlsx]Hoja1!A1`), referencias de celda y saltos de línea.
 */

export type ExcelFunctionCategory =
  | "Búsqueda y referencia"
  | "Lógicas"
  | "Condicionales y agregación"
  | "Texto"
  | "Fecha y hora"
  | "Matemáticas y redondeo"
  | "Información"
  | "Financieras"
  | "Matrices dinámicas";

export interface ExcelFunctionPair {
  id: string;
  es: string;
  en: string;
  category: ExcelFunctionCategory;
  description: string;
}

export type TranslationDirection = "auto" | "es-en" | "en-es";
export type ResolvedDirection = "es-en" | "en-es";
export type ArgSeparatorOption = "auto" | ";" | ",";
export type DecimalSeparatorOption = "auto" | "," | ".";

export type FormulaTokenKind =
  | "function"
  | "boolean"
  | "string"
  | "sheet"
  | "bracket"
  | "number"
  | "arg_sep"
  | "ref"
  | "operator"
  | "paren"
  | "whitespace"
  | "text";

export interface FormulaToken {
  kind: FormulaTokenKind;
  value: string;
}

export interface TranslatedPairDetail {
  from: string;
  to: string;
  id: string;
  category: ExcelFunctionCategory;
}

export interface TranslationResult {
  output: string;
  detectedDirection: ResolvedDirection;
  argSeparatorUsed: ";" | ",";
  decimalSeparatorUsed: "," | ".";
  translatedPairs: TranslatedPairDetail[];
  unrecognizedFunctions: string[];
  tokens: FormulaToken[];
}

export const EXCEL_FUNCTION_CATEGORIES: readonly ExcelFunctionCategory[] = [
  "Búsqueda y referencia",
  "Lógicas",
  "Condicionales y agregación",
  "Texto",
  "Fecha y hora",
  "Matemáticas y redondeo",
  "Información",
  "Financieras",
  "Matrices dinámicas",
] as const;

function pair(
  es: string,
  en: string,
  category: ExcelFunctionCategory,
  description: string
): ExcelFunctionPair {
  const slug = en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { id: slug, es, en, category, description };
}

export const EXCEL_FUNCTIONS_MAP: readonly ExcelFunctionPair[] = [
  // Búsqueda y referencia
  pair("BUSCARV", "VLOOKUP", "Búsqueda y referencia", "Busca un valor en la primera columna y devuelve otro de la misma fila."),
  pair("BUSCARH", "HLOOKUP", "Búsqueda y referencia", "Busca un valor en la primera fila y devuelve otro de la misma columna."),
  pair("BUSCARX", "XLOOKUP", "Búsqueda y referencia", "Búsqueda moderna en cualquier dirección con valor alternativo si no encuentra."),
  pair("BUSCAR", "LOOKUP", "Búsqueda y referencia", "Busca un valor en un vector o matriz ordenada."),
  pair("INDICE", "INDEX", "Búsqueda y referencia", "Devuelve el valor ubicado en una fila y columna específicas."),
  pair("COINCIDIR", "MATCH", "Búsqueda y referencia", "Devuelve la posición relativa de un elemento en un rango."),
  pair("COINCIDIRX", "XMATCH", "Búsqueda y referencia", "Versión moderna de COINCIDIR con búsqueda exacta por defecto."),
  pair("ELEGIR", "CHOOSE", "Búsqueda y referencia", "Selecciona un valor de una lista según su índice."),
  pair("DESREF", "OFFSET", "Búsqueda y referencia", "Devuelve una referencia desplazada respecto de una celda inicial."),
  pair("INDIRECTO", "INDIRECT", "Búsqueda y referencia", "Convierte un texto en una referencia de celda o rango válido."),
  pair("FILA", "ROW", "Búsqueda y referencia", "Devuelve el número de fila de una referencia."),
  pair("FILAS", "ROWS", "Búsqueda y referencia", "Cuenta cuántas filas contiene un rango."),
  pair("COLUMNA", "COLUMN", "Búsqueda y referencia", "Devuelve el número de columna de una referencia."),
  pair("COLUMNAS", "COLUMNS", "Búsqueda y referencia", "Cuenta cuántas columnas contiene un rango."),
  pair("DIRECCION", "ADDRESS", "Búsqueda y referencia", "Crea la dirección de celda como texto dado fila y columna."),
  pair("TRANSPONER", "TRANSPOSE", "Búsqueda y referencia", "Intercambia filas por columnas en un rango o matriz."),
  pair("HIPERVINCULO", "HYPERLINK", "Búsqueda y referencia", "Crea un enlace clicable a una URL o ubicación del libro."),

  // Lógicas
  pair("SI", "IF", "Lógicas", "Evalúa una condición y devuelve un valor si es verdadera y otro si es falsa."),
  pair("SI.CONJUNTO", "IFS", "Lógicas", "Evalúa múltiples condiciones en orden sin anidar varios SI."),
  pair("Y", "AND", "Lógicas", "Devuelve VERDADERO si todas las condiciones se cumplen."),
  pair("O", "OR", "Lógicas", "Devuelve VERDADERO si al menos una condición se cumple."),
  pair("NO", "NOT", "Lógicas", "Invierte el valor lógico (VERDADERO pasa a FALSO)."),
  pair("XOR", "XOR", "Lógicas", "OR exclusivo: verdadero cuando un número impar de condiciones se cumple."),
  pair("SI.ERROR", "IFERROR", "Lógicas", "Devuelve un valor alternativo si la expresión produce error."),
  pair("SI.ND", "IFNA", "Lógicas", "Devuelve un valor alternativo solo ante el error #N/D (#N/A)."),
  pair("CAMBIAR", "SWITCH", "Lógicas", "Compara una expresión contra una lista de valores exactos."),
  pair("VERDADERO", "TRUE", "Lógicas", "Constante lógica verdadera."),
  pair("FALSO", "FALSE", "Lógicas", "Constante lógica falsa."),

  // Condicionales y agregación
  pair("SUMA", "SUM", "Condicionales y agregación", "Suma todos los números de los rangos indicados."),
  pair("SUMAR.SI", "SUMIF", "Condicionales y agregación", "Suma celdas que cumplen una sola condición."),
  pair("SUMAR.SI.CONJUNTO", "SUMIFS", "Condicionales y agregación", "Suma celdas que cumplen múltiples condiciones."),
  pair("CONTAR", "COUNT", "Condicionales y agregación", "Cuenta las celdas que contienen números."),
  pair("CONTARA", "COUNTA", "Condicionales y agregación", "Cuenta las celdas no vacías."),
  pair("CONTAR.BLANCO", "COUNTBLANK", "Condicionales y agregación", "Cuenta las celdas vacías en un rango."),
  pair("CONTAR.SI", "COUNTIF", "Condicionales y agregación", "Cuenta celdas que cumplen una condición."),
  pair("CONTAR.SI.CONJUNTO", "COUNTIFS", "Condicionales y agregación", "Cuenta celdas que cumplen múltiples condiciones."),
  pair("PROMEDIO", "AVERAGE", "Condicionales y agregación", "Calcula la media aritmética de los argumentos."),
  pair("PROMEDIO.SI", "AVERAGEIF", "Condicionales y agregación", "Promedia celdas que cumplen una condición."),
  pair("PROMEDIO.SI.CONJUNTO", "AVERAGEIFS", "Condicionales y agregación", "Promedia celdas que cumplen múltiples condiciones."),
  pair("MAX", "MAX", "Condicionales y agregación", "Devuelve el valor máximo de un rango."),
  pair("MIN", "MIN", "Condicionales y agregación", "Devuelve el valor mínimo de un rango."),
  pair("MAX.SI.CONJUNTO", "MAXIFS", "Condicionales y agregación", "Devuelve el máximo que cumple múltiples condiciones."),
  pair("MIN.SI.CONJUNTO", "MINIFS", "Condicionales y agregación", "Devuelve el mínimo que cumple múltiples condiciones."),
  pair("SUBTOTALES", "SUBTOTAL", "Condicionales y agregación", "Calcula agregaciones respetando filtros y filas ocultas."),
  pair("AGREGAR", "AGGREGATE", "Condicionales y agregación", "Aplica funciones ignorando errores o filas ocultas."),
  pair("SUMAPRODUCTO", "SUMPRODUCT", "Condicionales y agregación", "Multiplica elementos correspondientes de matrices y los suma."),
  pair("MEDIANA", "MEDIAN", "Condicionales y agregación", "Devuelve el valor central de un conjunto de números."),
  pair("MODA", "MODE", "Condicionales y agregación", "Devuelve el valor más frecuente (compatibilidad clásica)."),
  pair("MODA.UNO", "MODE.SNGL", "Condicionales y agregación", "Devuelve el valor más frecuente en un rango."),
  pair("DESVEST", "STDEV", "Condicionales y agregación", "Desviación estándar muestral (compatibilidad clásica)."),
  pair("DESVEST.M", "STDEV.S", "Condicionales y agregación", "Desviación estándar estimada a partir de una muestra."),
  pair("K.ESIMO.MAYOR", "LARGE", "Condicionales y agregación", "Devuelve el k-ésimo valor más grande de un rango."),
  pair("K.ESIMO.MENOR", "SMALL", "Condicionales y agregación", "Devuelve el k-ésimo valor más pequeño de un rango."),
  pair("JERARQUIA", "RANK", "Condicionales y agregación", "Devuelve la posición de un número (compatibilidad clásica)."),
  pair("JERARQUIA.EQV", "RANK.EQ", "Condicionales y agregación", "Devuelve la posición de un número asignando igual rango a empates."),

  // Texto
  pair("CONCATENAR", "CONCATENATE", "Texto", "Une varios textos en uno solo (clásica)."),
  pair("CONCAT", "CONCAT", "Texto", "Une textos o rangos completos en una sola cadena."),
  pair("UNIRCADENAS", "TEXTJOIN", "Texto", "Une textos con un delimitador ignorando vacíos opcionalmente."),
  pair("IZQUIERDA", "LEFT", "Texto", "Extrae caracteres desde el inicio del texto."),
  pair("DERECHA", "RIGHT", "Texto", "Extrae caracteres desde el final del texto."),
  pair("EXTRAE", "MID", "Texto", "Extrae caracteres desde una posición intermedia."),
  pair("LARGO", "LEN", "Texto", "Cuenta el número de caracteres de un texto."),
  pair("ENCONTRAR", "FIND", "Texto", "Busca un texto dentro de otro distinguiendo mayúsculas."),
  pair("HALLAR", "SEARCH", "Texto", "Busca un texto sin distinguir mayúsculas y acepta comodines."),
  pair("SUSTITUIR", "SUBSTITUTE", "Texto", "Reemplaza apariciones de un texto específico por otro."),
  pair("REEMPLAZAR", "REPLACE", "Texto", "Reemplaza caracteres por posición y longitud."),
  pair("ESPACIOS", "TRIM", "Texto", "Elimina espacios sobrantes al inicio, final y dobles."),
  pair("LIMPIAR", "CLEAN", "Texto", "Elimina caracteres no imprimibles del texto."),
  pair("MAYUSC", "UPPER", "Texto", "Convierte el texto a mayúsculas."),
  pair("MINUSC", "LOWER", "Texto", "Convierte el texto a minúsculas."),
  pair("NOMPROPIO", "PROPER", "Texto", "Pone en mayúscula la primera letra de cada palabra."),
  pair("TEXTO", "TEXT", "Texto", "Convierte un número o fecha a texto con un formato específico."),
  pair("VALOR", "VALUE", "Texto", "Convierte una cadena que representa un número a valor numérico."),
  pair("NUMERO.VALOR", "NUMBERVALUE", "Texto", "Convierte texto a número indicando separadores decimal y de miles."),
  pair("IGUAL", "EXACT", "Texto", "Compara dos textos distinguiendo mayúsculas y minúsculas."),
  pair("CARACTER", "CHAR", "Texto", "Devuelve el carácter asociado a un código numérico."),
  pair("CODIGO", "CODE", "Texto", "Devuelve el código numérico del primer carácter de un texto."),
  pair("REPETIR", "REPT", "Texto", "Repite un texto el número de veces indicado."),
  pair("DIVIDIRTEXTO", "TEXTSPLIT", "Texto", "Divide un texto en columnas o filas usando un delimitador."),
  pair("TEXTOANTES", "TEXTBEFORE", "Texto", "Devuelve el texto antes de un delimitador dado."),
  pair("TEXTODESPUES", "TEXTAFTER", "Texto", "Devuelve el texto después de un delimitador dado."),

  // Fecha y hora
  pair("HOY", "TODAY", "Fecha y hora", "Devuelve la fecha actual sin hora."),
  pair("AHORA", "NOW", "Fecha y hora", "Devuelve la fecha y hora actuales."),
  pair("FECHA", "DATE", "Fecha y hora", "Construye una fecha a partir de año, mes y día."),
  pair("FECHANUMERO", "DATEVALUE", "Fecha y hora", "Convierte una fecha escrita como texto en número de serie."),
  pair("DIA", "DAY", "Fecha y hora", "Extrae el día del mes (1 a 31)."),
  pair("MES", "MONTH", "Fecha y hora", "Extrae el número de mes (1 a 12)."),
  pair("AÑO", "YEAR", "Fecha y hora", "Extrae el año de una fecha."),
  pair("DIASEM", "WEEKDAY", "Fecha y hora", "Devuelve el número de día de la semana."),
  pair("NUM.DE.SEMANA", "WEEKNUM", "Fecha y hora", "Devuelve el número de semana del año."),
  pair("FIN.MES", "EOMONTH", "Fecha y hora", "Devuelve el último día del mes desplazado N meses."),
  pair("FECHA.MES", "EDATE", "Fecha y hora", "Desplaza una fecha un número entero de meses."),
  pair("DIAS", "DAYS", "Fecha y hora", "Calcula los días transcurridos entre dos fechas."),
  pair("DIAS.LAB", "NETWORKDAYS", "Fecha y hora", "Cuenta días hábiles entre dos fechas descontando feriados."),
  pair("DIA.LAB", "WORKDAY", "Fecha y hora", "Calcula la fecha resultante tras sumar días hábiles."),
  pair("SIFECHA", "DATEDIF", "Fecha y hora", "Calcula la diferencia entre dos fechas en días, meses o años."),
  pair("HORA", "HOUR", "Fecha y hora", "Extrae la hora (0 a 23)."),
  pair("MINUTO", "MINUTE", "Fecha y hora", "Extrae los minutos (0 a 59)."),
  pair("SEGUNDO", "SECOND", "Fecha y hora", "Extrae los segundos (0 a 59)."),
  pair("NSHORA", "TIME", "Fecha y hora", "Construye una hora a partir de hora, minuto y segundo."),

  // Matemáticas y redondeo
  pair("REDONDEAR", "ROUND", "Matemáticas y redondeo", "Redondea un número a la cantidad de decimales indicada."),
  pair("REDONDEAR.MAS", "ROUNDUP", "Matemáticas y redondeo", "Redondea hacia arriba alejándose de cero."),
  pair("REDONDEAR.MENOS", "ROUNDDOWN", "Matemáticas y redondeo", "Redondea hacia abajo acercándose a cero."),
  pair("ENTERO", "INT", "Matemáticas y redondeo", "Redondea hacia abajo al entero más cercano."),
  pair("TRUNCAR", "TRUNC", "Matemáticas y redondeo", "Trunca un número eliminando decimales sin redondear."),
  pair("RESIDUO", "MOD", "Matemáticas y redondeo", "Devuelve el resto de una división."),
  pair("ABS", "ABS", "Matemáticas y redondeo", "Devuelve el valor absoluto de un número."),
  pair("RAIZ", "SQRT", "Matemáticas y redondeo", "Calcula la raíz cuadrada positiva."),
  pair("POTENCIA", "POWER", "Matemáticas y redondeo", "Eleva un número a la potencia indicada."),
  pair("ALEATORIO", "RAND", "Matemáticas y redondeo", "Genera un número decimal aleatorio entre 0 y 1."),
  pair("ALEATORIO.ENTRE", "RANDBETWEEN", "Matemáticas y redondeo", "Genera un entero aleatorio entre dos límites."),
  pair("MULTIPLO.SUPERIOR", "CEILING", "Matemáticas y redondeo", "Redondea al múltiplo superior más cercano."),
  pair("PRODUCTO", "PRODUCT", "Matemáticas y redondeo", "Multiplica todos los números proporcionados."),
  pair("COCIENTE", "QUOTIENT", "Matemáticas y redondeo", "Devuelve la parte entera de una división."),

  // Información
  pair("ESBLANCO", "ISBLANK", "Información", "Verdadero si la celda está completamente vacía."),
  pair("ESNUMERO", "ISNUMBER", "Información", "Verdadero si el valor es un número."),
  pair("ESTEXTO", "ISTEXT", "Información", "Verdadero si el valor es texto."),
  pair("ESERROR", "ISERROR", "Información", "Verdadero si el resultado es cualquier error de Excel."),
  pair("ESNOD", "ISNA", "Información", "Verdadero si el resultado es #N/D (#N/A)."),
  pair("ES.PAR", "ISEVEN", "Información", "Verdadero si el número es par."),
  pair("ES.IMPAR", "ISODD", "Información", "Verdadero si el número es impar."),
  pair("TIPO", "TYPE", "Información", "Devuelve un código numérico según el tipo de dato."),
  pair("NOD", "NA", "Información", "Devuelve explícitamente el error #N/D (#N/A)."),

  // Financieras
  pair("VNA", "NPV", "Financieras", "Calcula el valor neto actual de flujos periódicos."),
  pair("TIR", "IRR", "Financieras", "Calcula la tasa interna de retorno de una serie de flujos."),
  pair("VA", "PV", "Financieras", "Calcula el valor presente de una anualidad o préstamo."),
  pair("VF", "FV", "Financieras", "Calcula el valor futuro de una inversión."),
  pair("PAGO", "PMT", "Financieras", "Calcula la cuota periódica de un préstamo a tasa fija."),
  pair("TASA", "RATE", "Financieras", "Calcula la tasa de interés por período de un préstamo."),
  pair("NPER", "NPER", "Financieras", "Calcula el número de períodos de una inversión o crédito."),
  pair("PAGOINT", "IPMT", "Financieras", "Calcula el interés pagado en un período determinado."),
  pair("PAGOPRIN", "PPMT", "Financieras", "Calcula la amortización de capital en un período dado."),

  // Matrices dinámicas
  pair("FILTRAR", "FILTER", "Matrices dinámicas", "Filtra dinámicamente un rango según una o más condiciones."),
  pair("ORDENAR", "SORT", "Matrices dinámicas", "Ordena una matriz por una columna ascendente o descendente."),
  pair("ORDENARPOR", "SORTBY", "Matrices dinámicas", "Ordena un rango según los valores de otro rango."),
  pair("UNICOS", "UNIQUE", "Matrices dinámicas", "Devuelve la lista de valores únicos de un rango."),
  pair("SECUENCIA", "SEQUENCE", "Matrices dinámicas", "Genera una secuencia numérica en filas y columnas."),
  pair("APILARV", "VSTACK", "Matrices dinámicas", "Apila varias matrices verticalmente."),
  pair("APILARH", "HSTACK", "Matrices dinámicas", "Une varias matrices horizontalmente."),
  pair("TOMAR", "TAKE", "Matrices dinámicas", "Toma las primeras o últimas filas/columnas de una matriz."),
  pair("EXCLUIR", "DROP", "Matrices dinámicas", "Omite las primeras o últimas filas/columnas de una matriz."),
  pair("LET", "LET", "Matrices dinámicas", "Asigna nombres a cálculos intermedios dentro de la fórmula."),
  pair("LAMBDA", "LAMBDA", "Matrices dinámicas", "Crea funciones personalizadas reutilizables sin VBA."),
  pair("MAP", "MAP", "Matrices dinámicas", "Aplica una función LAMBDA a cada elemento de una matriz."),
  pair("REDUCE", "REDUCE", "Matrices dinámicas", "Reduce una matriz a un único valor acumulado."),
  pair("SCAN", "SCAN", "Matrices dinámicas", "Genera una matriz con los valores acumulados intermedios."),
  pair("BYROW", "BYROW", "Matrices dinámicas", "Aplica una función LAMBDA fila por fila."),
  pair("BYCOL", "BYCOL", "Matrices dinámicas", "Aplica una función LAMBDA columna por columna."),
] as const;

const MAP_ES_TO_EN = new Map<string, ExcelFunctionPair>();
const MAP_EN_TO_ES = new Map<string, ExcelFunctionPair>();
for (const entry of EXCEL_FUNCTIONS_MAP) {
  MAP_ES_TO_EN.set(entry.es.toUpperCase(), entry);
  MAP_EN_TO_ES.set(entry.en.toUpperCase(), entry);
}

const ES_ONLY_NAMES = new Set(
  EXCEL_FUNCTIONS_MAP.filter((p) => p.es !== p.en).map((p) => p.es.toUpperCase())
);
const EN_ONLY_NAMES = new Set(
  EXCEL_FUNCTIONS_MAP.filter((p) => p.es !== p.en).map((p) => p.en.toUpperCase())
);

export const EXCEL_QUICK_EXAMPLES: readonly string[] = [
  "=SI.ERROR(BUSCARV(A2;Productos!A:D;3;FALSO)*C2;0)",
  '=SUMAR.SI.CONJUNTO(Ventas!E:E;Ventas!B:B;"Santiago";Ventas!C:C;">=01/03/2026")',
  '=BUSCARX(B2;TipoCambio[Fecha];TipoCambio[USD_CLP];"Sin dato")',
  "=INDICE(Tarifas!C:C;COINCIDIR(A2;Tarifas!A:A;0))",
  '=TEXTO(HOY();"dd/mm/aaaa")',
] as const;

function isIdentChar(ch: string): boolean {
  return /[A-Za-z0-9_.\u00C0-\u017F]/.test(ch);
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_\u00C0-\u017F]/.test(ch);
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

/** Tokeniza una fórmula de Excel respetando strings, hojas, corchetes anidados y números. */
export function tokenizeExcelFormula(input: string): FormulaToken[] {
  const tokens: FormulaToken[] = [];
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i]!;

    // Espacios / saltos de línea
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < n && /\s/.test(input[j]!)) j++;
      tokens.push({ kind: "whitespace", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // String entre comillas dobles ("texto ""escapado""")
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

    // Nombre de hoja entre comillas simples ('Ventas 2026'!)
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
      if (j < n && input[j] === "!") j++;
      tokens.push({ kind: "sheet", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Referencia entre corchetes ([Columna], [@[Columna]], [Libro.xlsx])
    if (ch === "[") {
      let depth = 1;
      let j = i + 1;
      while (j < n && depth > 0) {
        if (input[j] === "[") depth++;
        else if (input[j] === "]") depth--;
        j++;
      }
      tokens.push({ kind: "bracket", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Paréntesis y llaves
    if (ch === "(" || ch === ")") {
      tokens.push({ kind: "paren", value: ch });
      i++;
      continue;
    }

    // Separadores potenciales de argumentos
    if (ch === ";" || ch === ",") {
      tokens.push({ kind: "arg_sep", value: ch });
      i++;
      continue;
    }

    // Números (incluye decimales con `.` o `,` solo si están seguidos por dígitos)
    if (isDigit(ch)) {
      let j = i + 1;
      while (j < n && isDigit(input[j]!)) j++;
      if (j + 1 < n && (input[j] === "." || input[j] === ",") && isDigit(input[j + 1]!)) {
        j++;
        while (j < n && isDigit(input[j]!)) j++;
      }
      // Exponente científico opcional (ej. 1.5E-3)
      if (j < n && (input[j] === "e" || input[j] === "E")) {
        let k = j + 1;
        if (k < n && (input[k] === "+" || input[k] === "-")) k++;
        if (k < n && isDigit(input[k]!)) {
          while (k < n && isDigit(input[k]!)) k++;
          j = k;
        }
      }
      tokens.push({ kind: "number", value: input.slice(i, j) });
      i = j;
      continue;
    }

    // Identificadores, nombres de hoja sin comillas, referencias o funciones
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < n && isIdentChar(input[j]!)) j++;
      const word = input.slice(i, j);

      // Si inmediatamente sigue `!`, es nombre de hoja (no traducir).
      if (j < n && input[j] === "!") {
        tokens.push({ kind: "sheet", value: input.slice(i, j + 1) });
        i = j + 1;
        continue;
      }

      // Si sigue `:`, es referencia de rango o celda.
      // Si sigue `(`, es llamada a función (permitimos espacios intermedios solo si no hay operador).
      let k = j;
      while (k < n && (input[k] === " " || input[k] === "\t")) k++;
      if (k < n && input[k] === "(") {
        tokens.push({ kind: "function", value: word });
        i = j;
        continue;
      }

      // Booleanos sueltos (VERDADERO/FALSO/TRUE/FALSE) fuera de nombres de hoja/columna.
      const upper = word.toUpperCase();
      if (
        (upper === "VERDADERO" || upper === "FALSO" || upper === "TRUE" || upper === "FALSE") &&
        (j >= n || input[j] !== "!")
      ) {
        tokens.push({ kind: "boolean", value: word });
        i = j;
        continue;
      }

      tokens.push({ kind: "ref", value: word });
      i = j;
      continue;
    }

    // Operadores
    if ("=+-*/^&<>:$%!".includes(ch)) {
      const two = input.slice(i, i + 2);
      if (two === "<>" || two === "<=" || two === ">=") {
        tokens.push({ kind: "operator", value: two });
        i += 2;
      } else {
        tokens.push({ kind: "operator", value: ch });
        i++;
      }
      continue;
    }

    tokens.push({ kind: "text", value: ch });
    i++;
  }

  return tokens;
}

function detectDirection(tokens: FormulaToken[]): ResolvedDirection {
  let esScore = 0;
  let enScore = 0;
  let hasSemicolon = false;
  let hasComma = false;

  for (const tk of tokens) {
    if (tk.kind === "function" || tk.kind === "boolean") {
      const up = tk.value.toUpperCase();
      if (ES_ONLY_NAMES.has(up)) esScore += 2;
      if (EN_ONLY_NAMES.has(up)) enScore += 2;
    } else if (tk.kind === "arg_sep") {
      if (tk.value === ";") hasSemicolon = true;
      if (tk.value === ",") hasComma = true;
    }
  }

  if (esScore > enScore) return "es-en";
  if (enScore > esScore) return "en-es";
  if (hasSemicolon && !hasComma) return "es-en";
  if (hasComma && !hasSemicolon) return "en-es";
  return "es-en";
}

/**
 * Ajusta el separador decimal ÚNICAMENTE en criterios numéricos puros de Excel
 * como `">=1000.5"` ↔ `">=1000,5"` o `"<0.25"` ↔ `"<0,25"`.
 * Textos normales como `"Santiago, Centro"` o `"dd/mm/aaaa"` nunca se alteran.
 */
function translateNumericCriterionString(
  rawToken: string,
  fromDec: "," | ".",
  toDec: "," | "."
): string {
  if (fromDec === toDec) return rawToken;
  const escaped = fromDec === "." ? "\\." : ",";
  const re = new RegExp(`^("(?:>=|<=|<>|>|<|=)\\s*\\d+)${escaped}(\\d+")$`);
  return rawToken.replace(re, `$1${toDec}$2`);
}

export function translateExcelFormula(
  input: string,
  options?: {
    direction?: TranslationDirection;
    argSeparator?: ArgSeparatorOption;
    decimalSeparator?: DecimalSeparatorOption;
  }
): TranslationResult {
  const dirOpt = options?.direction ?? "auto";
  const argOpt = options?.argSeparator ?? "auto";
  const decOpt = options?.decimalSeparator ?? "auto";

  const sourceTokens = tokenizeExcelFormula(input);
  const resolvedDirection: ResolvedDirection =
    dirOpt === "auto" ? detectDirection(sourceTokens) : dirOpt;

  const targetArgSep: ";" | "," =
    argOpt === "auto" ? (resolvedDirection === "es-en" ? "," : ";") : argOpt;
  const sourceDec: "," | "." = resolvedDirection === "es-en" ? "," : ".";
  const targetDec: "," | "." =
    decOpt === "auto" ? (resolvedDirection === "es-en" ? "." : ",") : decOpt;

  const map = resolvedDirection === "es-en" ? MAP_ES_TO_EN : MAP_EN_TO_ES;
  const seenPairs = new Map<string, TranslatedPairDetail>();
  const unrecognized = new Set<string>();
  const outputTokens: FormulaToken[] = [];

  for (const tk of sourceTokens) {
    if (tk.kind === "function" || tk.kind === "boolean") {
      const upper = tk.value.toUpperCase();
      const found = map.get(upper);
      if (found) {
        const targetName = resolvedDirection === "es-en" ? found.en : found.es;
        const fromName = resolvedDirection === "es-en" ? found.es : found.en;
        outputTokens.push({ kind: tk.kind, value: targetName });
        if (fromName !== targetName && !seenPairs.has(found.id)) {
          seenPairs.set(found.id, {
            from: fromName,
            to: targetName,
            id: found.id,
            category: found.category,
          });
        }
      } else {
        outputTokens.push(tk);
        if (tk.kind === "function") unrecognized.add(tk.value);
      }
      continue;
    }

    if (tk.kind === "arg_sep") {
      outputTokens.push({ kind: "arg_sep", value: targetArgSep });
      continue;
    }

    if (tk.kind === "number") {
      if (sourceDec !== targetDec && tk.value.includes(sourceDec)) {
        outputTokens.push({
          kind: "number",
          value: tk.value.replace(sourceDec, targetDec),
        });
      } else {
        outputTokens.push(tk);
      }
      continue;
    }

    if (tk.kind === "string") {
      outputTokens.push({
        kind: "string",
        value: translateNumericCriterionString(tk.value, sourceDec, targetDec),
      });
      continue;
    }

    outputTokens.push(tk);
  }

  return {
    output: outputTokens.map((t) => t.value).join(""),
    detectedDirection: resolvedDirection,
    argSeparatorUsed: targetArgSep,
    decimalSeparatorUsed: targetDec,
    translatedPairs: Array.from(seenPairs.values()),
    unrecognizedFunctions: Array.from(unrecognized),
    tokens: outputTokens,
  };
}
