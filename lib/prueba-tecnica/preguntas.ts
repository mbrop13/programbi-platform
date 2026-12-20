/**
 * Banco de 15 casos prácticos para /herramientas/prueba-tecnica-datos.
 * - 5 de Excel, 5 de SQL, 5 de Power BI/DAX.
 * - Por área: 2 iniciales, 2 intermedias y 1 avanzada.
 * - Contexto de negocio LatAm y material visible (tabla HTML y/o código).
 */

export type AreaId = "excel" | "sql" | "power_bi";
export type Dificultad = "inicial" | "intermedio" | "avanzado";
export type OpcionId = "a" | "b" | "c" | "d";

export interface MiniTabla {
  titulo?: string;
  columnas: string[];
  filas: (string | number | null)[][];
}

export interface OpcionPregunta {
  id: OpcionId;
  texto: string;
  codigo?: boolean;
}

export interface PreguntaTecnica {
  id: string;
  numero: number;
  area: AreaId;
  dificultad: Dificultad;
  concepto: string;
  titulo: string;
  contexto: string;
  tablas?: MiniTabla[];
  codigo?: {
    lenguaje: "excel" | "sql" | "dax";
    contenido: string;
  };
  pregunta: string;
  opciones: OpcionPregunta[];
  correcta: OpcionId;
  explicacion: string;
}

export interface AreaMeta {
  id: AreaId;
  label: string;
  shortLabel: string;
  color: string;
  courseSlug: string;
  courseName: string;
  descripcion: string;
}

export const AREAS_META: Record<AreaId, AreaMeta> = {
  excel: {
    id: "excel",
    label: "Excel",
    shortLabel: "Excel",
    color: "#15803d",
    courseSlug: "excel",
    courseName: "Excel en vivo",
    descripcion: "Fórmulas condicionales, búsquedas, tablas dinámicas y control de errores.",
  },
  sql: {
    id: "sql",
    label: "SQL",
    shortLabel: "SQL",
    color: "#0b63c5",
    courseSlug: "sql-server",
    courseName: "SQL Server en vivo",
    descripcion: "Agregaciones con nulos, HAVING, LEFT JOIN, CTE y window functions.",
  },
  power_bi: {
    id: "power_bi",
    label: "Power BI / DAX",
    shortLabel: "Power BI",
    color: "#d97706",
    courseSlug: "power-bi",
    courseName: "Power BI en vivo",
    descripcion: "Medidas vs columnas, DIVIDE, contexto de filtro, CALCULATE y modelo estrella.",
  },
};

export const DIFICULTAD_LABEL: Record<Dificultad, string> = {
  inicial: "Inicial",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const PREGUNTAS_PRUEBA_TECNICA: PreguntaTecnica[] = [
  // ── EXCEL (1–5) ──────────────────────────────────────────────────────────
  {
    id: "ex-1",
    numero: 1,
    area: "excel",
    dificultad: "inicial",
    concepto: "SUMAR.SI.CONJUNTO con múltiples criterios",
    titulo: "Cierre de ventas cobradas en la Región Metropolitana",
    contexto:
      "Tienes el siguiente extracto de pedidos en Excel (rango A1:C7, encabezados en fila 1) y necesitas sumar solo los montos de la región RM que ya están en estado Pagado.",
    tablas: [
      {
        titulo: "A1:C7 · Pedidos",
        columnas: ["A · Region", "B · Estado", "C · Monto (CLP)"],
        filas: [
          ["RM", "Pagado", 45000],
          ["Valparaíso", "Pagado", 32000],
          ["RM", "Pendiente", 28000],
          ["RM", "Pagado", 15000],
          ["Biobío", "Pagado", 50000],
          ["RM", "Pagado", 40000],
        ],
      },
    ],
    codigo: {
      lenguaje: "excel",
      contenido: '=SUMAR.SI.CONJUNTO(C2:C7; A2:A7; "RM"; B2:B7; "Pagado")',
    },
    pregunta: "¿Qué resultado devuelve la fórmula?",
    opciones: [
      { id: "a", texto: "100.000", codigo: true },
      { id: "b", texto: "128.000", codigo: true },
      { id: "c", texto: "182.000", codigo: true },
      { id: "d", texto: "#¡VALOR!", codigo: true },
    ],
    correcta: "a",
    explicacion:
      "SUMAR.SI.CONJUNTO exige que se cumplan todos los criterios a la vez (Y lógico). Solo las filas 2 (45.000), 5 (15.000) y 7 (40.000) son de RM y están en estado Pagado: 45.000 + 15.000 + 40.000 = 100.000. La fila 4 (28.000) se excluye porque está Pendiente.",
  },
  {
    id: "ex-2",
    numero: 2,
    area: "excel",
    dificultad: "inicial",
    concepto: "BUSCARV coincidencia exacta vs aproximada",
    titulo: "Cruce de precios con un catálogo sin ordenar",
    contexto:
      "En el reporte de inventario buscas el precio del SKU P-200 usando una tabla maestra que no fue ordenada alfabéticamente.",
    tablas: [
      {
        titulo: "A1:B6 · Catálogo",
        columnas: ["A · SKU", "B · Precio (CLP)"],
        filas: [
          ["P-300", 18000],
          ["P-100", 12000],
          ["P-200", 25000],
          ["P-400", 9500],
          ["P-150", 14000],
        ],
      },
    ],
    codigo: {
      lenguaje: "excel",
      contenido: '=BUSCARV("P-200"; A2:B6; 2; VERDADERO)',
    },
    pregunta: "¿Qué ocurre al usar VERDADERO como cuarto argumento?",
    opciones: [
      { id: "a", texto: "Devuelve siempre 25.000 porque el SKU existe exactamente en la fila 4." },
      {
        id: "b",
        texto:
          "Puede devolver un precio incorrecto o #N/D porque la columna de búsqueda no está ordenada y falta FALSO.",
      },
      { id: "c", texto: "Suma todos los precios de los SKU que empiezan con P-." },
      { id: "d", texto: "Devuelve 0 hasta que se convierta el rango en Tabla dinámica." },
    ],
    correcta: "b",
    explicacion:
      "VERDADERO (o el argumento omitido) activa búsqueda aproximada binaria y asume que la primera columna está ordenada ascendentemente. En tablas sin ordenar provoca resultados erróneos o #N/D; para cruces por código o SKU siempre debes usar FALSO (o BUSCARX, que busca exacto por defecto).",
  },
  {
    id: "ex-3",
    numero: 3,
    area: "excel",
    dificultad: "intermedio",
    concepto: "INDICE y COINCIDIR (búsqueda hacia la izquierda)",
    titulo: "Obtener la zona comercial a partir del código de sucursal",
    contexto:
      "El código de sucursal está en la columna C y la zona está a su izquierda, en la columna A, por lo que BUSCARV directo no funciona.",
    tablas: [
      {
        titulo: "A1:C5 · Sucursales",
        columnas: ["A · Zona", "B · Ciudad", "C · Codigo"],
        filas: [
          ["Norte", "Santiago", "S-01"],
          ["Centro", "Rancagua", "S-02"],
          ["Sur", "Temuco", "S-03"],
          ["Austral", "Punta Arenas", "S-04"],
        ],
      },
    ],
    codigo: {
      lenguaje: "excel",
      contenido: '=INDICE(A2:A5; COINCIDIR("S-03"; C2:C5; 0))',
    },
    pregunta: "¿Qué valor devuelve la fórmula?",
    opciones: [
      { id: "a", texto: "Temuco", codigo: true },
      { id: "b", texto: "S-03", codigo: true },
      { id: "c", texto: "Sur", codigo: true },
      { id: "d", texto: "#¡REF!", codigo: true },
    ],
    correcta: "c",
    explicacion:
      'COINCIDIR("S-03"; C2:C5; 0) busca coincidencia exacta (el 0) y devuelve la posición relativa 3. Luego INDICE(A2:A5; 3) extrae el tercer elemento del rango A2:A5, que es "Sur". Esta combinación permite buscar en cualquier dirección sin mover columnas.',
  },
  {
    id: "ex-4",
    numero: 4,
    area: "excel",
    dificultad: "intermedio",
    concepto: "Tablas dinámicas y métricas de resumen",
    titulo: "Ticket promedio por canal en una tabla dinámica",
    contexto:
      "Tienes una tabla limpia donde cada fila representa una boleta distinta (columnas: id_venta, canal, monto_total). Gerencia pide el ticket promedio de cada canal.",
    tablas: [
      {
        titulo: "Extracto · Ventas por boleta",
        columnas: ["id_venta", "canal", "monto_total"],
        filas: [
          [101, "Web", 24000],
          [102, "Web", 36000],
          [103, "Tienda", 18000],
          [104, "Tienda", 22000],
        ],
      },
    ],
    pregunta: "¿Cómo debes configurar el área de Valores en la tabla dinámica?",
    opciones: [
      {
        id: "a",
        texto:
          "Agregar monto_total a Valores y cambiar la configuración de campo de Suma a Promedio.",
      },
      {
        id: "b",
        texto: "Poner monto_total en Filas y canal en Valores como Recuento.",
      },
      {
        id: "c",
        texto: "Crear un campo calculado con =monto_total / id_venta.",
      },
      {
        id: "d",
        texto: "Agregar id_venta en Valores como Promedio y dejar monto_total como filtro.",
      },
    ],
    correcta: "a",
    explicacion:
      "Como el grano de la tabla es una fila por boleta, promediar monto_total directamente da el ticket promedio exacto por transacción (30.000 en Web y 20.000 en Tienda). Si hubiera varias líneas por boleta, primero necesitarías sumar por id_venta o usar el modelo de datos.",
  },
  {
    id: "ex-5",
    numero: 5,
    area: "excel",
    dificultad: "avanzado",
    concepto: "SI.ERROR y sesgo en promedios",
    titulo: "Cumplimiento promedio con una sucursal sin meta cargada",
    contexto:
      "En D2:D5 se calculó el cumplimiento de cada sucursal con =SI.ERROR(C2/B2; 0). La sucursal Sur aún no tiene meta definida (Meta = 0). Luego en D6 calculas =PROMEDIO(D2:D5).",
    tablas: [
      {
        titulo: "A1:D5 · Cumplimiento mensual",
        columnas: ["A · Sucursal", "B · Meta", "C · Ventas", "D · Cumpl."],
        filas: [
          ["Norte", 100, 100, "100%"],
          ["Sur", 0, 120, "0%"],
          ["Centro", 100, 90, "90%"],
          ["Este", 100, 110, "110%"],
        ],
      },
    ],
    codigo: {
      lenguaje: "excel",
      contenido:
        'Columna D: =SI.ERROR(C2/B2; 0)\nCelda D6:  =PROMEDIO(D2:D5)',
    },
    pregunta: "¿Qué devuelve D6 y cómo evitarías la distorsión?",
    opciones: [
      {
        id: "a",
        texto:
          "Devuelve 100%, porque Excel ignora los ceros al calcular PROMEDIO.",
      },
      {
        id: "b",
        texto:
          'Devuelve 75% (en vez de 100%), porque el 0 entra en el denominador; reemplazar 0 por "" evita el sesgo.',
      },
      {
        id: "c",
        texto: "Devuelve #¡DIV/0! porque una fila original tenía Meta = 0.",
      },
      {
        id: "d",
        texto: "Devuelve 105% porque toma las ventas de Sur sin dividir por la meta.",
      },
    ],
    correcta: "b",
    explicacion:
      'PROMEDIO sí cuenta el número 0, por lo que calcula (100% + 0% + 90% + 110%) / 4 = 75%, castigando el KPI artificialmente. Al devolver texto vacío "" (o usar SI(B2=0;"";C2/B2)), PROMEDIO ignora esa celda y obtiene el promedio real de 100% sobre las 3 sucursales con meta.',
  },

  // ── SQL (6–10) ───────────────────────────────────────────────────────────
  {
    id: "sql-1",
    numero: 6,
    area: "sql",
    dificultad: "inicial",
    concepto: "COUNT(*) vs COUNT(columna) con nulos",
    titulo: "Conteo de pedidos con cliente identificado",
    contexto:
      "La tabla pedidos guarda compras presenciales sin registro de cliente como NULL en id_cliente.",
    tablas: [
      {
        titulo: "pedidos",
        columnas: ["id_pedido", "id_cliente", "monto"],
        filas: [
          [1, 10, 15000],
          [2, null, 8000],
          [3, 12, 22000],
          [4, null, 5000],
          [5, 10, 12000],
        ],
      },
    ],
    codigo: {
      lenguaje: "sql",
      contenido:
        "SELECT COUNT(*) AS total, COUNT(id_cliente) AS con_cliente\nFROM pedidos;",
    },
    pregunta: "¿Qué valores devuelve la consulta?",
    opciones: [
      { id: "a", texto: "total = 5, con_cliente = 5", codigo: true },
      { id: "b", texto: "total = 3, con_cliente = 3", codigo: true },
      { id: "c", texto: "total = 5, con_cliente = 3", codigo: true },
      { id: "d", texto: "total = 5, con_cliente = 2", codigo: true },
    ],
    correcta: "c",
    explicacion:
      "COUNT(*) cuenta todas las filas sin importar si tienen valores NULL (5 filas). COUNT(id_cliente) solo cuenta las filas donde esa columna no es NULL (3 filas). Si necesitaras clientes únicos sería COUNT(DISTINCT id_cliente), que aquí daría 2.",
  },
  {
    id: "sql-2",
    numero: 7,
    area: "sql",
    dificultad: "inicial",
    concepto: "WHERE vs HAVING en agregaciones",
    titulo: "Regiones con ventas acumuladas sobre un umbral",
    contexto:
      "Quieres filtrar las ventas desde enero de 2026 y quedarte solo con las regiones que suman al menos 70.",
    tablas: [
      {
        titulo: "ventas",
        columnas: ["region", "fecha", "monto"],
        filas: [
          ["Norte", "2026-01-10", 40],
          ["Norte", "2026-02-05", 30],
          ["Centro", "2026-01-12", 60],
          ["Centro", "2026-02-18", 50],
          ["Sur", "2026-01-20", 20],
          ["Sur", "2026-02-22", 30],
        ],
      },
    ],
    codigo: {
      lenguaje: "sql",
      contenido:
        "SELECT region, SUM(monto) AS total\nFROM ventas\nWHERE fecha >= '2026-01-01'\nGROUP BY region\nHAVING SUM(monto) >= 70\nORDER BY total DESC;",
    },
    pregunta: "¿Qué regiones aparecen y en qué orden?",
    opciones: [
      { id: "a", texto: "Centro (110), Norte (70)", codigo: true },
      { id: "b", texto: "Norte (70), Centro (110), Sur (50)", codigo: true },
      { id: "c", texto: "Solo Centro (110)", codigo: true },
      { id: "d", texto: "Error de sintaxis porque WHERE y HAVING no pueden usarse juntos." },
    ],
    correcta: "a",
    explicacion:
      "WHERE filtra filas antes de agrupar; luego GROUP BY suma por región (Centro 110, Norte 70, Sur 50). Finalmente HAVING >= 70 descarta Sur y ORDER BY total DESC deja primero Centro (110) y luego Norte (70).",
  },
  {
    id: "sql-3",
    numero: 8,
    area: "sql",
    dificultad: "intermedio",
    concepto: "LEFT JOIN afectado por filtro en WHERE",
    titulo: "Clientes y sus compras del canal Web",
    contexto:
      "Se busca listar todos los clientes y mostrar sus compras Web (o NULL si no tienen). Alguien escribió la siguiente consulta.",
    tablas: [
      {
        titulo: "clientes",
        columnas: ["id_cliente", "nombre"],
        filas: [
          [1, "Ana"],
          [2, "Luis"],
          [3, "Sofía"],
        ],
      },
      {
        titulo: "ventas",
        columnas: ["id_venta", "id_cliente", "canal", "monto"],
        filas: [
          [10, 1, "Web", 50000],
          [11, 2, "Tienda", 30000],
        ],
      },
    ],
    codigo: {
      lenguaje: "sql",
      contenido:
        "SELECT c.nombre, v.monto\nFROM clientes c\nLEFT JOIN ventas v ON v.id_cliente = c.id_cliente\nWHERE v.canal = 'Web';",
    },
    pregunta: "¿Cuántas filas devuelve exactamente esta consulta?",
    opciones: [
      { id: "a", texto: "3 filas (Ana con 50.000; Luis y Sofía con NULL)." },
      { id: "b", texto: "2 filas (Ana y Luis)." },
      {
        id: "c",
        texto: "1 fila (solo Ana con 50.000), porque el WHERE descarta los NULL de la tabla derecha.",
      },
      { id: "d", texto: "0 filas porque Sofía no tiene ventas." },
    ],
    correcta: "c",
    explicacion:
      "Filtrar una columna de la tabla derecha en el WHERE (v.canal = 'Web') elimina las filas donde v.canal es NULL o 'Tienda', convirtiendo en la práctica el LEFT JOIN en un INNER JOIN. Para conservar a todos los clientes, el filtro debe ir en la cláusula ON: AND v.canal = 'Web'.",
  },
  {
    id: "sql-4",
    numero: 9,
    area: "sql",
    dificultad: "intermedio",
    concepto: "Window function ROW_NUMBER con PARTITION BY",
    titulo: "Venta más alta de cada región",
    contexto:
      "Necesitas el registro de mayor monto por región usando una función de ventana dentro de una CTE.",
    tablas: [
      {
        titulo: "ventas",
        columnas: ["region", "producto", "monto"],
        filas: [
          ["Norte", "Laptop", 900],
          ["Norte", "Monitor", 300],
          ["Norte", "Mouse", 50],
          ["Sur", "Tablet", 400],
          ["Sur", "Teclado", 120],
        ],
      },
    ],
    codigo: {
      lenguaje: "sql",
      contenido:
        "WITH ranking AS (\n  SELECT\n    region, producto, monto,\n    ROW_NUMBER() OVER (PARTITION BY region ORDER BY monto DESC) AS rn\n  FROM ventas\n)\nSELECT region, producto, monto\nFROM ranking\nWHERE rn = 1\nORDER BY region ASC;",
    },
    pregunta: "¿Qué resultado produce la consulta?",
    opciones: [
      { id: "a", texto: "Una sola fila: Norte | Laptop | 900.", codigo: true },
      { id: "b", texto: "Dos filas: Norte | Laptop | 900 y Sur | Tablet | 400.", codigo: true },
      { id: "c", texto: "Dos filas: Norte | Mouse | 50 y Sur | Teclado | 120.", codigo: true },
      { id: "d", texto: "Las cinco filas ordenadas por región y monto." },
    ],
    correcta: "b",
    explicacion:
      "PARTITION BY region reinicia la numeración para cada región, y ORDER BY monto DESC asigna rn = 1 a la venta más alta de cada grupo. Al filtrar rn = 1 fuera de la CTE quedan Norte | Laptop | 900 y Sur | Tablet | 400.",
  },
  {
    id: "sql-5",
    numero: 10,
    area: "sql",
    dificultad: "avanzado",
    concepto: "CTE con LAG y variación porcentual mensual",
    titulo: "Crecimiento mes contra mes (MoM)",
    contexto:
      "Evalúas una consulta que compara las ventas de cada mes con el mes anterior para calcular la variación porcentual.",
    tablas: [
      {
        titulo: "ventas_mensuales",
        columnas: ["mes", "monto"],
        filas: [
          ["2026-01", 100],
          ["2026-02", 120],
          ["2026-03", 150],
        ],
      },
    ],
    codigo: {
      lenguaje: "sql",
      contenido:
        "WITH comparativo AS (\n  SELECT\n    mes, monto,\n    LAG(monto) OVER (ORDER BY mes) AS mes_anterior\n  FROM ventas_mensuales\n)\nSELECT\n  mes,\n  mes_anterior,\n  ROUND((monto - mes_anterior) * 100.0 / mes_anterior, 2) AS var_pct\nFROM comparativo\nORDER BY mes ASC;",
    },
    pregunta: "¿Qué valores aparecen para 2026-01 y para 2026-03?",
    opciones: [
      {
        id: "a",
        texto: "2026-01: mes_anterior = NULL, var_pct = NULL · 2026-03: mes_anterior = 120, var_pct = 25",
        codigo: true,
      },
      {
        id: "b",
        texto: "2026-01: mes_anterior = 0, var_pct = 0 · 2026-03: mes_anterior = 100, var_pct = 50",
        codigo: true,
      },
      {
        id: "c",
        texto: "2026-01: mes_anterior = NULL, var_pct = NULL · 2026-03: mes_anterior = 120, var_pct = 20",
        codigo: true,
      },
      {
        id: "d",
        texto: "La consulta falla en 2026-01 porque no puede dividir con NULL.",
      },
    ],
    correcta: "a",
    explicacion:
      "LAG no encuentra fila previa para 2026-01 y devuelve NULL; cualquier operación aritmética con NULL produce NULL (no falla). En 2026-03 toma 120 de 2026-02 y calcula (150 - 120) * 100.0 / 120 = 25. Multiplicar por 100.0 evita división entera.",
  },

  // ── POWER BI / DAX (11–15) ───────────────────────────────────────────────
  {
    id: "pbi-1",
    numero: 11,
    area: "power_bi",
    dificultad: "inicial",
    concepto: "Medida ponderada vs columna calculada promediada",
    titulo: "Margen bruto real del negocio",
    contexto:
      "Tienes dos productos en la tabla Ventas. Al crear una columna calculada [MargenFila] = (Monto - Costo) / Monto y promediarla en una tarjeta da 30%. En cambio, creas la medida siguiente.",
    tablas: [
      {
        titulo: "Ventas",
        columnas: ["Producto", "Monto", "Costo", "MargenFila"],
        filas: [
          ["A", 100, 50, "50%"],
          ["B", 900, 810, "10%"],
        ],
      },
    ],
    codigo: {
      lenguaje: "dax",
      contenido:
        "Margen % :=\nDIVIDE(\n  SUM(Ventas[Monto]) - SUM(Ventas[Costo]),\n  SUM(Ventas[Monto])\n)",
    },
    pregunta: "¿Qué devuelve la medida [Margen %] a nivel total y por qué?",
    opciones: [
      { id: "a", texto: "30%, porque promedia automáticamente los porcentajes de cada fila." },
      {
        id: "b",
        texto:
          "14%, porque la medida agrega primero los totales (140 / 1.000) y calcula el margen ponderado.",
      },
      { id: "c", texto: "10%, porque toma solo el producto con mayor volumen de venta." },
      { id: "d", texto: "40%, porque resta el costo unitario del margen máximo." },
    ],
    correcta: "b",
    explicacion:
      "Las medidas se evalúan en el contexto de filtro actual: suman primero Monto (1.000) y Costo (860), y luego dividen la utilidad total (140) entre las ventas totales (1.000) = 14%. Promediar porcentajes fila por fila en una columna calculada suele distorsionar el KPI cuando los volúmenes son distintos.",
  },
  {
    id: "pbi-2",
    numero: 12,
    area: "power_bi",
    dificultad: "inicial",
    concepto: "DIVIDE vs operador / ante división por cero",
    titulo: "Cumplimiento de meta en tiendas recién abiertas",
    contexto:
      "Una tienda nueva registró ventas de 500.000 pero su meta del mes es 0 porque aún no entra en presupuesto.",
    codigo: {
      lenguaje: "dax",
      contenido:
        "Cumpl A := [Ventas] / [Meta]\nCumpl B := DIVIDE([Ventas], [Meta], 0)",
    },
    pregunta: "¿Cuál es la diferencia al mostrar ambas medidas en una tabla visual?",
    opciones: [
      {
        id: "a",
        texto: "Ambas devuelven exactamente 0.",
      },
      {
        id: "b",
        texto: "Cumpl A genera Infinity (o error en la visual), mientras Cumpl B devuelve 0 de forma segura.",
      },
      {
        id: "c",
        texto: "Cumpl B filtra automáticamente la tienda fuera de la tabla.",
      },
      {
        id: "d",
        texto: "DIVIDE solo funciona si se usa dentro de una columna calculada.",
      },
    ],
    correcta: "b",
    explicacion:
      "DIVIDE maneja de forma nativa la división por cero o BLANK devolviendo BLANK() por defecto o el tercer argumento opcional (aquí 0). El operador / produce Infinity en Power BI y suele romper KPIs, formatos condicionales o exportaciones.",
  },
  {
    id: "pbi-3",
    numero: 13,
    area: "power_bi",
    dificultad: "intermedio",
    concepto: "CALCULATE con ALL para participación del total",
    titulo: "Peso porcentual de cada categoría en una matriz",
    contexto:
      "En una matriz con Productos[Categoria] en las filas, Electrónica vende 600 y Hogar vende 400 (Total 1.000). Agregas esta medida:",
    tablas: [
      {
        titulo: "Matriz · Ventas por categoría",
        columnas: ["Categoria", "Ventas", "Participacion"],
        filas: [
          ["Electrónica", 600, "?"],
          ["Hogar", 400, "?"],
          ["Total", 1000, "100%"],
        ],
      },
    ],
    codigo: {
      lenguaje: "dax",
      contenido:
        "Participacion :=\nDIVIDE(\n  SUM(Ventas[Monto]),\n  CALCULATE(SUM(Ventas[Monto]), ALL(Productos[Categoria]))\n)",
    },
    pregunta: "¿Qué valor devuelve [Participacion] en la fila Hogar?",
    opciones: [
      { id: "a", texto: "100%", codigo: true },
      { id: "b", texto: "60%", codigo: true },
      { id: "c", texto: "40%", codigo: true },
      { id: "d", texto: "Error de referencia circular." },
    ],
    correcta: "c",
    explicacion:
      "ALL(Productos[Categoria]) quita el filtro de la columna Categoria solo dentro del denominador, permitiendo obtener el total global (1.000) en cada fila. El numerador mantiene el contexto de la fila Hogar (400), por lo que 400 / 1.000 = 40%.",
  },
  {
    id: "pbi-4",
    numero: 14,
    area: "power_bi",
    dificultad: "intermedio",
    concepto: "CALCULATE sobrescribiendo filtro vs KEEPFILTERS",
    titulo: "Ventas de Chile dentro de una tabla por país",
    contexto:
      "Tienes una tabla visual con Clientes[Pais] en las filas (Chile: 500, México: 300, Colombia: 200) y agregas la siguiente medida:",
    codigo: {
      lenguaje: "dax",
      contenido:
        'Ventas Chile := CALCULATE(SUM(Ventas[Monto]), Clientes[Pais] = "Chile")',
    },
    pregunta: "¿Qué muestra [Ventas Chile] en las filas de Chile, México y Colombia?",
    opciones: [
      { id: "a", texto: "500 en Chile y BLANK en México y Colombia." },
      {
        id: "b",
        texto:
          "500 en las tres filas, porque CALCULATE sobrescribe el filtro de fila sobre Clientes[Pais]; para respetarlo se usa KEEPFILTERS.",
      },
      { id: "c", texto: "1.000 en las tres filas porque ignora toda la tabla Clientes." },
      { id: "d", texto: "500 en Chile, 300 en México y 200 en Colombia." },
    ],
    correcta: "b",
    explicacion:
      "En DAX, un filtro simple dentro de CALCULATE reemplaza cualquier filtro previo sobre esa misma columna (Clientes[Pais]). Por eso México y Colombia también muestran 500. Al envolver la condición en KEEPFILTERS(Clientes[Pais] = \"Chile\") se intersecta con la fila actual y solo Chile muestra 500.",
  },
  {
    id: "pbi-5",
    numero: 15,
    area: "power_bi",
    dificultad: "avanzado",
    concepto: "Relación uno a varios y dirección del filtro",
    titulo: "Por qué el conteo de días se repite en todas las categorías",
    contexto:
      "Tu modelo estrella tiene dos relaciones uno a varios con dirección de filtro única (de dimensión hacia hechos): Productos (1) → (*) Ventas y Calendario (1) → (*) Ventas. En una tabla con Productos[Categoria] pones esta medida:",
    codigo: {
      lenguaje: "dax",
      contenido: "DiasTabla := COUNTROWS(Calendario)",
    },
    pregunta: "¿Qué resultado obtendrás en cada fila de la tabla visual?",
    opciones: [
      {
        id: "a",
        texto: "Solo los días distintos en que se vendió cada categoría.",
      },
      {
        id: "b",
        texto:
          "El mismo total de filas de la tabla Calendario en todas las categorías, porque el filtro no propaga hacia arriba desde Ventas a Calendario.",
      },
      {
        id: "c",
        texto: "BLANK() porque Productos y Calendario no están conectados directamente.",
      },
      {
        id: "d",
        texto: "Un error de ambigüedad que impide renderizar la visual.",
      },
    ],
    correcta: "b",
    explicacion:
      "Con filtro en una sola dirección, el contexto de Productos[Categoria] filtra la tabla de hechos Ventas, pero no puede subir hacia la dimensión Calendario. Por eso COUNTROWS(Calendario) cuenta todo el calendario en cada fila. Si buscas días con venta por categoría, puedes contar DISTINCTCOUNT(Ventas[fecha]) sin activar filtro bidireccional.",
  },
];
