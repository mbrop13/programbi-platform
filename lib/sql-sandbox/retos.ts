/**
 * Los 18 retos progresivos de práctica SQL para `/herramientas/practicar-sql`.
 * Dialecto de ejecución: SQLite (sql.js WASM).
 * Donde la sintaxis difiere de SQL Server (T-SQL), la explicación incluye
 * una nota explícita «En SQL Server: ...».
 */

export type NivelReto = "basico" | "intermedio" | "avanzado";

export interface RetoSql {
  id: string;
  numero: number;
  nivel: NivelReto;
  titulo: string;
  enunciado: string;
  conceptos: readonly string[];
  consulta_inicial: string;
  pista_1: string;
  pista_2: string;
  solucion: string;
  explicacion: string;
  orden_importa: boolean;
  columnas_esperadas: readonly string[];
}

export const NIVEL_LABELS: Record<NivelReto, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const RETOS_SQL: readonly RetoSql[] = [
  // ── BÁSICO (1–6) ────────────────────────────────────────────────────────
  {
    id: "reto-1",
    numero: 1,
    nivel: "basico",
    titulo: "Productos activos de Tecnología",
    enunciado:
      "El gerente comercial quiere revisar el catálogo vigente de Tecnología. Lista `id_producto`, `nombre_producto` y `precio_lista` de los productos activos (`activo = 1`) de la categoría `'Tecnologia'`, ordenados por `precio_lista` de mayor a menor.",
    conceptos: ["SELECT", "WHERE", "ORDER BY"],
    consulta_inicial: "SELECT * FROM ventas LIMIT 10;",
    pista_1: "Filtra por dos condiciones usando AND: categoría igual a 'Tecnologia' y activo igual a 1.",
    pista_2:
      "SELECT id_producto, nombre_producto, precio_lista\nFROM productos\nWHERE ___ = 'Tecnologia' AND ___ = 1\nORDER BY ___ DESC;",
    solucion:
      "SELECT id_producto, nombre_producto, precio_lista\nFROM productos\nWHERE categoria = 'Tecnologia' AND activo = 1\nORDER BY precio_lista DESC;",
    explicacion:
      "SELECT elige solo las tres columnas pedidas, WHERE filtra con AND las dos condiciones y ORDER BY ... DESC ordena de mayor a menor. En SQL Server: la consulta es idéntica.",
    orden_importa: true,
    columnas_esperadas: ["id_producto", "nombre_producto", "precio_lista"],
  },
  {
    id: "reto-2",
    numero: 2,
    nivel: "basico",
    titulo: "Descuentos altos en marzo de 2026",
    enunciado:
      "Auditoría necesita revisar las ventas con descuento mayor a 20% realizadas en marzo de 2026. Muestra `id_venta`, `fecha_venta`, `descuento_pct` y `monto_total`, ordenadas por `fecha_venta` ascendente y luego por `id_venta` ascendente.",
    conceptos: ["WHERE", "BETWEEN", "ORDER BY"],
    consulta_inicial: "SELECT id_venta, fecha_venta, descuento_pct, monto_total\nFROM ventas\nLIMIT 10;",
    pista_1: "Usa un rango de fechas inclusivo del 2026-03-01 al 2026-03-31 y descuento_pct > 20.",
    pista_2:
      "SELECT id_venta, fecha_venta, descuento_pct, monto_total\nFROM ventas\nWHERE fecha_venta BETWEEN '___' AND '___'\n  AND descuento_pct > ___\nORDER BY fecha_venta ASC, id_venta ASC;",
    solucion:
      "SELECT id_venta, fecha_venta, descuento_pct, monto_total\nFROM ventas\nWHERE fecha_venta BETWEEN '2026-03-01' AND '2026-03-31'\n  AND descuento_pct > 20\nORDER BY fecha_venta ASC, id_venta ASC;",
    explicacion:
      "Con fechas almacenadas como 'YYYY-MM-DD', BETWEEN incluye ambos extremos sin perder el último día del mes. El segundo criterio en ORDER BY desempata ventas del mismo día. En SQL Server: también funciona, aunque conviene preferir `>= '2026-03-01' AND < '2026-04-01'` si la columna es DATETIME.",
    orden_importa: true,
    columnas_esperadas: ["id_venta", "fecha_venta", "descuento_pct", "monto_total"],
  },
  {
    id: "reto-3",
    numero: 3,
    nivel: "basico",
    titulo: "Clientes registrados por país",
    enunciado:
      "Marketing necesita dimensionar la base regional. Muestra cada `pais` y la cantidad total de clientes registrados (`total_clientes`), ordenado de mayor a menor cantidad.",
    conceptos: ["COUNT", "GROUP BY", "ORDER BY"],
    consulta_inicial: "SELECT pais, COUNT(*) AS total_clientes\nFROM clientes\n-- completa aquí",
    pista_1: "Agrupa por `pais` y cuenta filas con `COUNT(*)`. Luego ordena por el total descendente.",
    pista_2:
      "SELECT pais, COUNT(*) AS total_clientes\nFROM clientes\nGROUP BY ___\nORDER BY ___ DESC;",
    solucion:
      "SELECT pais, COUNT(*) AS total_clientes\nFROM clientes\nGROUP BY pais\nORDER BY total_clientes DESC;",
    explicacion:
      "GROUP BY colapsa todas las filas del mismo país y COUNT(*) entrega el total de registros en cada grupo. En SQL Server: la sintaxis es idéntica.",
    orden_importa: true,
    columnas_esperadas: ["pais", "total_clientes"],
  },
  {
    id: "reto-4",
    numero: 4,
    nivel: "basico",
    titulo: "Ventas y ticket promedio por medio de pago",
    enunciado:
      "Finanzas quiere comparar los medios de pago. Devuelve `medio_pago`, `total_vendido` (`SUM(monto_total)`) y `ticket_promedio` (`ROUND(AVG(monto_total), 2)`), ordenado por `total_vendido` de mayor a menor.",
    conceptos: ["SUM", "AVG", "ROUND", "GROUP BY"],
    consulta_inicial: "SELECT medio_pago\nFROM ventas\nGROUP BY medio_pago;",
    pista_1: "Usa SUM(monto_total) para el total y ROUND(AVG(monto_total), 2) para el ticket promedio.",
    pista_2:
      "SELECT medio_pago, SUM(monto_total) AS total_vendido, ROUND(AVG(monto_total), 2) AS ticket_promedio\nFROM ventas\nGROUP BY ___\nORDER BY ___ DESC;",
    solucion:
      "SELECT medio_pago, SUM(monto_total) AS total_vendido, ROUND(AVG(monto_total), 2) AS ticket_promedio\nFROM ventas\nGROUP BY medio_pago\nORDER BY total_vendido DESC;",
    explicacion:
      "Agrupar por medio_pago permite calcular simultáneamente el volumen total y el monto promedio por transacción. En SQL Server: recuerda usar `AVG(CAST(monto_total AS FLOAT))` o `DECIMAL` para que el promedio conserve decimales.",
    orden_importa: true,
    columnas_esperadas: ["medio_pago", "total_vendido", "ticket_promedio"],
  },
  {
    id: "reto-5",
    numero: 5,
    nivel: "basico",
    titulo: "Categorías de alto volumen",
    enunciado:
      "Logística necesita identificar qué categorías superan las 6.700 unidades vendidas en total. Muestra `categoria` y `unidades_vendidas`, ordenado de mayor a menor.",
    conceptos: ["INNER JOIN", "GROUP BY", "HAVING"],
    consulta_inicial: "SELECT p.categoria, SUM(v.cantidad) AS unidades_vendidas\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\n-- agrupa y filtra aquí",
    pista_1: "WHERE filtra filas antes de agrupar; para filtrar una suma acumulada debes usar HAVING.",
    pista_2:
      "SELECT p.categoria, SUM(v.cantidad) AS unidades_vendidas\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\nGROUP BY p.categoria\nHAVING SUM(v.cantidad) > ___\nORDER BY unidades_vendidas DESC;",
    solucion:
      "SELECT p.categoria, SUM(v.cantidad) AS unidades_vendidas\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\nGROUP BY p.categoria\nHAVING SUM(v.cantidad) > 6700\nORDER BY unidades_vendidas DESC;",
    explicacion:
      "El JOIN trae la categoría desde `productos`, GROUP BY agrupa y HAVING descarta los grupos cuya suma de unidades no supere 6.700. En SQL Server: no puedes usar el alias dentro de HAVING; repite `SUM(v.cantidad)`.",
    orden_importa: true,
    columnas_esperadas: ["categoria", "unidades_vendidas"],
  },
  {
    id: "reto-6",
    numero: 6,
    nivel: "basico",
    titulo: "Top 10 productos por monto vendido",
    enunciado:
      "Para el comité comercial, obtén los 10 productos con mayor monto vendido acumulado. Muestra `id_producto`, `nombre_producto` y `monto_vendido`, ordenados de mayor a menor.",
    conceptos: ["JOIN", "SUM", "GROUP BY", "LIMIT"],
    consulta_inicial: "SELECT p.id_producto, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\nGROUP BY p.id_producto, p.nombre_producto\n-- ordena y limita a 10",
    pista_1: "Agrupa por id_producto y nombre_producto, ordena por monto_vendido DESC y limita a 10 filas.",
    pista_2:
      "SELECT p.id_producto, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\nGROUP BY p.id_producto, p.nombre_producto\nORDER BY ___ DESC\nLIMIT ___;",
    solucion:
      "SELECT p.id_producto, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\nFROM ventas v\nJOIN productos p ON p.id_producto = v.id_producto\nGROUP BY p.id_producto, p.nombre_producto\nORDER BY monto_vendido DESC\nLIMIT 10;",
    explicacion:
      "Después de sumar las ventas por producto y ordenar de mayor a menor, LIMIT 10 devuelve únicamente los diez primeros. En SQL Server: usa `SELECT TOP 10 ...` al principio de la consulta en lugar de `LIMIT 10`.",
    orden_importa: true,
    columnas_esperadas: ["id_producto", "nombre_producto", "monto_vendido"],
  },

  // ── INTERMEDIO (7–12) ───────────────────────────────────────────────────
  {
    id: "reto-7",
    numero: 7,
    nivel: "intermedio",
    titulo: "Ventas por sucursal (incluye sin ventas)",
    enunciado:
      "Operaciones quiere ver TODAS las sucursales, incluso las recién inauguradas sin ventas. Muestra `id_sucursal`, `nombre_sucursal`, `ciudad` y `total_vendido` (usando 0 si no tiene ventas), ordenado por `total_vendido` descendente y `id_sucursal` ascendente.",
    conceptos: ["LEFT JOIN", "COALESCE", "GROUP BY"],
    consulta_inicial: "SELECT s.id_sucursal, s.nombre_sucursal, s.ciudad\nFROM sucursales s\n-- usa LEFT JOIN con ventas",
    pista_1: "Partiendo desde `sucursales`, usa `LEFT JOIN ventas` para no perder las 2 sucursales nuevas.",
    pista_2:
      "SELECT s.id_sucursal, s.nombre_sucursal, s.ciudad, COALESCE(SUM(v.monto_total), 0) AS total_vendido\nFROM sucursales s\nLEFT JOIN ventas v ON v.id_sucursal = s.id_sucursal\nGROUP BY s.id_sucursal, s.nombre_sucursal, s.ciudad\nORDER BY total_vendido DESC, s.id_sucursal ASC;",
    solucion:
      "SELECT s.id_sucursal, s.nombre_sucursal, s.ciudad, COALESCE(SUM(v.monto_total), 0) AS total_vendido\nFROM sucursales s\nLEFT JOIN ventas v ON v.id_sucursal = s.id_sucursal\nGROUP BY s.id_sucursal, s.nombre_sucursal, s.ciudad\nORDER BY total_vendido DESC, s.id_sucursal ASC;",
    explicacion:
      "Un INNER JOIN ocultaría las sucursales 15 y 16 (sin ventas). LEFT JOIN las conserva y COALESCE reemplaza el NULL de la suma por 0. En SQL Server: `COALESCE` funciona igual (o puedes usar `ISNULL`).",
    orden_importa: true,
    columnas_esperadas: ["id_sucursal", "nombre_sucursal", "ciudad", "total_vendido"],
  },
  {
    id: "reto-8",
    numero: 8,
    nivel: "intermedio",
    titulo: "Clientes que nunca han comprado",
    enunciado:
      "CRM quiere lanzar una campaña de activación. Lista `id_cliente`, `nombre_cliente` y `pais` de los clientes registrados que nunca han hecho una compra, ordenados por `id_cliente` ascendente.",
    conceptos: ["LEFT JOIN", "IS NULL", "NOT EXISTS"],
    consulta_inicial: "SELECT c.id_cliente, c.nombre_cliente, c.pais\nFROM clientes c\n-- encuentra los que no tienen ventas",
    pista_1: "Puedes usar `LEFT JOIN ventas v ... WHERE v.id_venta IS NULL` o `WHERE NOT EXISTS (...)`.",
    pista_2:
      "SELECT c.id_cliente, c.nombre_cliente, c.pais\nFROM clientes c\nLEFT JOIN ventas v ON v.id_cliente = c.id_cliente\nWHERE v.id_venta IS ___\nORDER BY c.id_cliente ASC;",
    solucion:
      "SELECT c.id_cliente, c.nombre_cliente, c.pais\nFROM clientes c\nLEFT JOIN ventas v ON v.id_cliente = c.id_cliente\nWHERE v.id_venta IS NULL\nORDER BY c.id_cliente ASC;",
    explicacion:
      "El anti-join (`LEFT JOIN` + `WHERE ... IS NULL`) conserva solo los clientes sin ninguna coincidencia en `ventas`. Evita usar `NOT IN` si `ventas.id_cliente` contiene valores NULL. En SQL Server: la consulta es idéntica.",
    orden_importa: true,
    columnas_esperadas: ["id_cliente", "nombre_cliente", "pais"],
  },
  {
    id: "reto-9",
    numero: 9,
    nivel: "intermedio",
    titulo: "Ventas por tramo de monto",
    enunciado:
      "Clasifica cada venta en un tramo según `monto_total`: `'bajo'` (< 100.000), `'medio'` (100.000 a 500.000 inclusive) y `'alto'` (> 500.000). Devuelve `tramo` y `cantidad_ventas`, ordenado por `cantidad_ventas` descendente.",
    conceptos: ["CASE WHEN", "COUNT", "GROUP BY"],
    consulta_inicial: "SELECT\n  CASE\n    WHEN monto_total < 100000 THEN 'bajo'\n    -- completa los tramos\n  END AS tramo\nFROM ventas;",
    pista_1: "Evalúa `CASE WHEN` en orden y usa `COUNT(*)` agrupando por la misma expresión o por el alias `tramo`.",
    pista_2:
      "SELECT\n  CASE\n    WHEN monto_total < 100000 THEN 'bajo'\n    WHEN monto_total <= 500000 THEN 'medio'\n    ELSE 'alto'\n  END AS tramo,\n  COUNT(*) AS cantidad_ventas\nFROM ventas\nGROUP BY tramo\nORDER BY cantidad_ventas DESC;",
    solucion:
      "SELECT\n  CASE\n    WHEN monto_total < 100000 THEN 'bajo'\n    WHEN monto_total <= 500000 THEN 'medio'\n    ELSE 'alto'\n  END AS tramo,\n  COUNT(*) AS cantidad_ventas\nFROM ventas\nGROUP BY tramo\nORDER BY cantidad_ventas DESC;",
    explicacion:
      "CASE evalúa cada condición de arriba hacia abajo y detiene la búsqueda en la primera coincidencia. En SQL Server: no se permite usar el alias del SELECT en GROUP BY; repite el CASE o usa una subconsulta/CTE.",
    orden_importa: true,
    columnas_esperadas: ["tramo", "cantidad_ventas"],
  },
  {
    id: "reto-10",
    numero: 10,
    nivel: "intermedio",
    titulo: "Evolución mensual de ventas 2026",
    enunciado:
      "Obtén el resumen mensual de 2026: `mes` en formato `'YYYY-MM'`, `cantidad_ventas` y `monto_total`, ordenado cronológicamente por `mes` ascendente.",
    conceptos: ["SUBSTR / fechas", "COUNT", "SUM", "GROUP BY"],
    consulta_inicial: "SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS cantidad_ventas, SUM(monto_total) AS monto_total\nFROM ventas\n-- filtra 2026 y agrupa",
    pista_1: "Filtra `fecha_venta >= '2026-01-01' AND fecha_venta < '2027-01-01'` y agrupa por `SUBSTR(fecha_venta, 1, 7)`.",
    pista_2:
      "SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS cantidad_ventas, SUM(monto_total) AS monto_total\nFROM ventas\nWHERE fecha_venta >= '2026-01-01' AND fecha_venta < '2027-01-01'\nGROUP BY mes\nORDER BY mes ASC;",
    solucion:
      "SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS cantidad_ventas, SUM(monto_total) AS monto_total\nFROM ventas\nWHERE fecha_venta >= '2026-01-01' AND fecha_venta < '2027-01-01'\nGROUP BY mes\nORDER BY mes ASC;",
    explicacion:
      "Tomar los primeros 7 caracteres de una fecha ISO (`YYYY-MM-DD`) genera una clave ordenable `'YYYY-MM'`. Filtrar por rango permite aprovechar el índice de `fecha_venta`. En SQL Server: usa `FORMAT(fecha_venta, 'yyyy-MM')` o `CONVERT(VARCHAR(7), fecha_venta, 120)`.",
    orden_importa: true,
    columnas_esperadas: ["mes", "cantidad_ventas", "monto_total"],
  },
  {
    id: "reto-11",
    numero: 11,
    nivel: "intermedio",
    titulo: "Productos sobre el promedio de su categoría",
    enunciado:
      "Encuentra los productos cuyo `precio_lista` sea estrictamente mayor al precio promedio de su propia categoría. Muestra `id_producto`, `nombre_producto`, `categoria` y `precio_lista`, ordenados por `categoria` ascendente y `precio_lista` descendente.",
    conceptos: ["Subconsulta correlacionada", "AVG"],
    consulta_inicial: "SELECT p.id_producto, p.nombre_producto, p.categoria, p.precio_lista\nFROM productos p\nWHERE p.precio_lista > (\n  -- promedio de la misma categoría\n);",
    pista_1: "Dentro de la subconsulta compara `p2.categoria = p.categoria` para calcular el promedio específico de cada fila.",
    pista_2:
      "SELECT p.id_producto, p.nombre_producto, p.categoria, p.precio_lista\nFROM productos p\nWHERE p.precio_lista > (\n  SELECT AVG(p2.precio_lista)\n  FROM productos p2\n  WHERE p2.categoria = p.categoria\n)\nORDER BY p.categoria ASC, p.precio_lista DESC;",
    solucion:
      "SELECT p.id_producto, p.nombre_producto, p.categoria, p.precio_lista\nFROM productos p\nWHERE p.precio_lista > (\n  SELECT AVG(p2.precio_lista)\n  FROM productos p2\n  WHERE p2.categoria = p.categoria\n)\nORDER BY p.categoria ASC, p.precio_lista DESC;",
    explicacion:
      "La subconsulta correlacionada referencia `p.categoria` de la consulta externa, obteniendo el promedio de esa categoría específica para cada producto. En SQL Server: funciona idéntico (y también puede resolverse con `AVG() OVER (PARTITION BY categoria)`).",
    orden_importa: true,
    columnas_esperadas: ["id_producto", "nombre_producto", "categoria", "precio_lista"],
  },
  {
    id: "reto-12",
    numero: 12,
    nivel: "intermedio",
    titulo: "Vendedores que alcanzaron al menos 70% de su meta mensual",
    enunciado:
      "En octubre de 2026 (`'2026-10'`), ¿qué vendedores lograron un monto vendido mayor o igual al 70% de su `meta_mensual`? Devuelve `id_vendedor`, `nombre_vendedor`, `meta_mensual` y `vendido_mes`, ordenado por `vendido_mes` descendente.",
    conceptos: ["JOIN", "GROUP BY", "HAVING"],
    consulta_inicial: "SELECT vd.id_vendedor, vd.nombre_vendedor, vd.meta_mensual, SUM(v.monto_total) AS vendido_mes\nFROM ventas v\nJOIN vendedores vd ON vd.id_vendedor = v.id_vendedor\n-- filtra octubre 2026, agrupa y compara con meta_mensual * 0.7",
    pista_1: "Filtra las ventas de octubre 2026 en WHERE y compara `SUM(v.monto_total) >= vd.meta_mensual * 0.7` en HAVING.",
    pista_2:
      "SELECT vd.id_vendedor, vd.nombre_vendedor, vd.meta_mensual, SUM(v.monto_total) AS vendido_mes\nFROM ventas v\nJOIN vendedores vd ON vd.id_vendedor = v.id_vendedor\nWHERE v.fecha_venta BETWEEN '2026-10-01' AND '2026-10-31'\nGROUP BY vd.id_vendedor, vd.nombre_vendedor, vd.meta_mensual\nHAVING SUM(v.monto_total) >= vd.meta_mensual * 0.7\nORDER BY vendido_mes DESC;",
    solucion:
      "SELECT vd.id_vendedor, vd.nombre_vendedor, vd.meta_mensual, SUM(v.monto_total) AS vendido_mes\nFROM ventas v\nJOIN vendedores vd ON vd.id_vendedor = v.id_vendedor\nWHERE v.fecha_venta BETWEEN '2026-10-01' AND '2026-10-31'\nGROUP BY vd.id_vendedor, vd.nombre_vendedor, vd.meta_mensual\nHAVING SUM(v.monto_total) >= vd.meta_mensual * 0.7\nORDER BY vendido_mes DESC;",
    explicacion:
      "Primero se restringe el período en WHERE para reducir filas; luego GROUP BY agrega por vendedor e incluye `meta_mensual` para poder compararla en HAVING. En SQL Server: idéntica.",
    orden_importa: true,
    columnas_esperadas: ["id_vendedor", "nombre_vendedor", "meta_mensual", "vendido_mes"],
  },

  // ── AVANZADO (13–18) ────────────────────────────────────────────────────
  {
    id: "reto-13",
    numero: 13,
    nivel: "avanzado",
    titulo: "Top 3 productos por categoría",
    enunciado:
      "Usando una función de ventana, obtén los 3 productos con mayor monto vendido dentro de cada categoría. Devuelve `categoria`, `ranking`, `nombre_producto` y `monto_vendido`, ordenado por `categoria` ascendente y `ranking` ascendente.",
    conceptos: ["CTE", "ROW_NUMBER", "PARTITION BY"],
    consulta_inicial: "WITH ventas_prod AS (\n  SELECT p.categoria, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\n  FROM ventas v\n  JOIN productos p ON p.id_producto = v.id_producto\n  GROUP BY p.categoria, p.nombre_producto\n)\n-- aplica ROW_NUMBER() OVER (...)",
    pista_1: "Calcula el ranking en un segundo CTE con `ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY monto_vendido DESC)`.",
    pista_2:
      "WITH ventas_prod AS (...),\nranked AS (\n  SELECT categoria, nombre_producto, monto_vendido,\n    ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY monto_vendido DESC) AS ranking\n  FROM ventas_prod\n)\nSELECT categoria, ranking, nombre_producto, monto_vendido\nFROM ranked\nWHERE ranking <= 3\nORDER BY categoria ASC, ranking ASC;",
    solucion:
      "WITH ventas_prod AS (\n  SELECT p.categoria, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\n  FROM ventas v\n  JOIN productos p ON p.id_producto = v.id_producto\n  GROUP BY p.categoria, p.nombre_producto\n),\nranked AS (\n  SELECT\n    categoria,\n    nombre_producto,\n    monto_vendido,\n    ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY monto_vendido DESC) AS ranking\n  FROM ventas_prod\n)\nSELECT categoria, ranking, nombre_producto, monto_vendido\nFROM ranked\nWHERE ranking <= 3\nORDER BY categoria ASC, ranking ASC;",
    explicacion:
      "Las window functions se evalúan después del WHERE, por eso se envuelven en un CTE para filtrar `ranking <= 3`. `PARTITION BY categoria` reinicia el conteo en cada categoría. En SQL Server: la consulta funciona exactamente igual.",
    orden_importa: true,
    columnas_esperadas: ["categoria", "ranking", "nombre_producto", "monto_vendido"],
  },
  {
    id: "reto-14",
    numero: 14,
    nivel: "avanzado",
    titulo: "Variación mensual con LAG",
    enunciado:
      "Calcula las ventas mensuales (`mes`, `monto_total`) y su variación respecto al mes anterior usando `LAG`: `monto_anterior` y `variacion_pct` redondeada a 2 decimales (`ROUND((monto_total - monto_anterior) * 100.0 / monto_anterior, 2)`). Ordena por `mes` ascendente.",
    conceptos: ["CTE", "LAG", "ROUND"],
    consulta_inicial: "WITH mensual AS (\n  SELECT SUBSTR(fecha_venta, 1, 7) AS mes, SUM(monto_total) AS monto_total\n  FROM ventas\n  GROUP BY mes\n)\n-- usa LAG(monto_total) OVER (ORDER BY mes)",
    pista_1: "Multiplica el numerador por `100.0` (decimal) para evitar división entera.",
    pista_2:
      "WITH mensual AS (...),\ncon_lag AS (\n  SELECT mes, monto_total, LAG(monto_total) OVER (ORDER BY mes) AS monto_anterior\n  FROM mensual\n)\nSELECT mes, monto_total, monto_anterior,\n  ROUND((monto_total - monto_anterior) * 100.0 / monto_anterior, 2) AS variacion_pct\nFROM con_lag\nORDER BY mes ASC;",
    solucion:
      "WITH mensual AS (\n  SELECT SUBSTR(fecha_venta, 1, 7) AS mes, SUM(monto_total) AS monto_total\n  FROM ventas\n  GROUP BY mes\n),\ncon_lag AS (\n  SELECT\n    mes,\n    monto_total,\n    LAG(monto_total) OVER (ORDER BY mes) AS monto_anterior\n  FROM mensual\n)\nSELECT\n  mes,\n  monto_total,\n  monto_anterior,\n  ROUND((monto_total - monto_anterior) * 100.0 / monto_anterior, 2) AS variacion_pct\nFROM con_lag\nORDER BY mes ASC;",
    explicacion:
      "LAG accede a la fila anterior según el orden cronológico, evitando un self-join costoso. Multiplicar por `100.0` asegura aritmética decimal. En SQL Server: idéntica (con `FORMAT(fecha_venta, 'yyyy-MM')` y `NULLIF(monto_anterior, 0)` para mayor seguridad).",
    orden_importa: true,
    columnas_esperadas: ["mes", "monto_total", "monto_anterior", "variacion_pct"],
  },
  {
    id: "reto-15",
    numero: 15,
    nivel: "avanzado",
    titulo: "Ventas acumuladas del año 2026",
    enunciado:
      "Para el seguimiento de presupuesto YTD de 2026, devuelve `mes` (`'YYYY-MM'`), `monto_mes` y `acumulado_ytd` (suma acumulada desde enero de 2026), ordenado por `mes` ascendente.",
    conceptos: ["CTE", "SUM() OVER", "ORDER BY"],
    consulta_inicial: "WITH mensual_2026 AS (\n  SELECT SUBSTR(fecha_venta, 1, 7) AS mes, SUM(monto_total) AS monto_mes\n  FROM ventas\n  WHERE fecha_venta >= '2026-01-01' AND fecha_venta < '2027-01-01'\n  GROUP BY mes\n)\n-- agrega acumulado_ytd con SUM() OVER",
    pista_1: "En el SELECT final usa `SUM(monto_mes) OVER (ORDER BY mes)`.",
    pista_2:
      "SELECT mes, monto_mes,\n  SUM(monto_mes) OVER (ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_ytd\nFROM mensual_2026\nORDER BY mes ASC;",
    solucion:
      "WITH mensual_2026 AS (\n  SELECT SUBSTR(fecha_venta, 1, 7) AS mes, SUM(monto_total) AS monto_mes\n  FROM ventas\n  WHERE fecha_venta >= '2026-01-01' AND fecha_venta < '2027-01-01'\n  GROUP BY mes\n)\nSELECT\n  mes,\n  monto_mes,\n  SUM(monto_mes) OVER (ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_ytd\nFROM mensual_2026\nORDER BY mes ASC;",
    explicacion:
      "La cláusula `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` suma explícitamente desde el primer mes hasta la fila actual. En SQL Server: la sintaxis de la ventana es exactamente la misma.",
    orden_importa: true,
    columnas_esperadas: ["mes", "monto_mes", "acumulado_ytd"],
  },
  {
    id: "reto-16",
    numero: 16,
    nivel: "avanzado",
    titulo: "Cohortes de clientes por mes de primera compra",
    enunciado:
      "Agrupa los clientes identificados (`id_cliente IS NOT NULL`) según el mes de su primera compra (`cohorte`). Muestra `cohorte`, `mes_compra` y `clientes_activos` (cantidad de clientes distintos que compraron ese mes), solo para la cohorte `'2025-03'`, ordenado por `mes_compra` ascendente.",
    conceptos: ["CTE", "MIN", "COUNT DISTINCT"],
    consulta_inicial: "WITH primera AS (\n  SELECT id_cliente, MIN(SUBSTR(fecha_venta, 1, 7)) AS cohorte\n  FROM ventas\n  WHERE id_cliente IS NOT NULL\n  GROUP BY id_cliente\n)\n-- cruza con ventas y filtra cohorte = '2025-03'",
    pista_1: "Une `primera` con `ventas` por `id_cliente`, filtra `p.cohorte = '2025-03'` y cuenta `COUNT(DISTINCT v.id_cliente)` por `mes_compra`.",
    pista_2:
      "SELECT p.cohorte, SUBSTR(v.fecha_venta, 1, 7) AS mes_compra, COUNT(DISTINCT v.id_cliente) AS clientes_activos\nFROM primera p\nJOIN ventas v ON v.id_cliente = p.id_cliente\nWHERE p.cohorte = '2025-03'\nGROUP BY p.cohorte, mes_compra\nORDER BY mes_compra ASC;",
    solucion:
      "WITH primera AS (\n  SELECT id_cliente, MIN(SUBSTR(fecha_venta, 1, 7)) AS cohorte\n  FROM ventas\n  WHERE id_cliente IS NOT NULL\n  GROUP BY id_cliente\n)\nSELECT\n  p.cohorte,\n  SUBSTR(v.fecha_venta, 1, 7) AS mes_compra,\n  COUNT(DISTINCT v.id_cliente) AS clientes_activos\nFROM primera p\nJOIN ventas v ON v.id_cliente = p.id_cliente\nWHERE p.cohorte = '2025-03'\nGROUP BY p.cohorte, mes_compra\nORDER BY mes_compra ASC;",
    explicacion:
      "El CTE `primera` define la cohorte usando la primera fecha de compra de cada cliente. Al cruzar con `ventas` y contar clientes distintos por mes ves cuántos vuelven mes a mes. En SQL Server: idéntica cambiando `SUBSTR` por `CONVERT(VARCHAR(7), fecha_venta, 120)`.",
    orden_importa: true,
    columnas_esperadas: ["cohorte", "mes_compra", "clientes_activos"],
  },
  {
    id: "reto-17",
    numero: 17,
    nivel: "avanzado",
    titulo: "Análisis Pareto 80/20 de productos",
    enunciado:
      "Calcula el porcentaje acumulado de ventas por producto (de mayor a menor monto) y devuelve los productos que caen dentro del tramo acumulado menor o igual a 80%: `id_producto`, `nombre_producto`, `monto_vendido` y `pct_acumulado` (redondeado a 2 decimales), ordenados por `monto_vendido` descendente y `id_producto` ascendente.",
    conceptos: ["CTE", "SUM() OVER", "Pareto"],
    consulta_inicial: "WITH prod_ventas AS (\n  SELECT p.id_producto, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\n  FROM ventas v\n  JOIN productos p ON p.id_producto = v.id_producto\n  GROUP BY p.id_producto, p.nombre_producto\n)\n-- calcula pct_acumulado y filtra <= 80",
    pista_1: "Divide la suma acumulada (`SUM(monto_vendido) OVER (ORDER BY monto_vendido DESC, id_producto ASC)`) por el gran total (`SUM(monto_vendido) OVER ()`).",
    pista_2:
      "WITH prod_ventas AS (...),\nacum AS (\n  SELECT id_producto, nombre_producto, monto_vendido,\n    ROUND(SUM(monto_vendido) OVER (ORDER BY monto_vendido DESC, id_producto ASC) * 100.0 / SUM(monto_vendido) OVER (), 2) AS pct_acumulado\n  FROM prod_ventas\n)\nSELECT id_producto, nombre_producto, monto_vendido, pct_acumulado\nFROM acum\nWHERE pct_acumulado <= 80\nORDER BY monto_vendido DESC, id_producto ASC;",
    solucion:
      "WITH prod_ventas AS (\n  SELECT p.id_producto, p.nombre_producto, SUM(v.monto_total) AS monto_vendido\n  FROM ventas v\n  JOIN productos p ON p.id_producto = v.id_producto\n  GROUP BY p.id_producto, p.nombre_producto\n),\nacum AS (\n  SELECT\n    id_producto,\n    nombre_producto,\n    monto_vendido,\n    ROUND(\n      SUM(monto_vendido) OVER (ORDER BY monto_vendido DESC, id_producto ASC) * 100.0\n      / SUM(monto_vendido) OVER (),\n      2\n    ) AS pct_acumulado\n  FROM prod_ventas\n)\nSELECT id_producto, nombre_producto, monto_vendido, pct_acumulado\nFROM acum\nWHERE pct_acumulado <= 80\nORDER BY monto_vendido DESC, id_producto ASC;",
    explicacion:
      "Combinar dos window functions (`OVER (ORDER BY ...)` para el acumulado y `OVER ()` para el total global) permite calcular el Pareto en una sola pasada. En SQL Server: exactamente la misma consulta.",
    orden_importa: true,
    columnas_esperadas: ["id_producto", "nombre_producto", "monto_vendido", "pct_acumulado"],
  },
  {
    id: "reto-18",
    numero: 18,
    nivel: "avanzado",
    titulo: "Retención de clientes en meses consecutivos",
    enunciado:
      "Para cada mes en que hubo compras repetidas consecutivas, calcula cuántos clientes compraron tanto en ese `mes` como exactamente en el mes calendario inmediatamente anterior (`clientes_retenidos`). Usa `date(mes || '-01', '-1 month')` o `LAG` para verificar meses consecutivos y ordena por `mes` ascendente.",
    conceptos: ["CTE", "Self JOIN", "Fechas"],
    consulta_inicial: "WITH cliente_mes AS (\n  SELECT DISTINCT id_cliente, SUBSTR(fecha_venta, 1, 7) AS mes\n  FROM ventas\n  WHERE id_cliente IS NOT NULL\n)\n-- cruza cliente_mes consigo mismo comparando mes anterior",
    pista_1: "Haz `JOIN cliente_mes prev ON prev.id_cliente = curr.id_cliente AND prev.mes = SUBSTR(date(curr.mes || '-01', '-1 month'), 1, 7)`.",
    pista_2:
      "WITH cliente_mes AS (\n  SELECT DISTINCT id_cliente, SUBSTR(fecha_venta, 1, 7) AS mes\n  FROM ventas\n  WHERE id_cliente IS NOT NULL\n)\nSELECT curr.mes, COUNT(*) AS clientes_retenidos\nFROM cliente_mes curr\nJOIN cliente_mes prev\n  ON prev.id_cliente = curr.id_cliente\n AND prev.mes = SUBSTR(date(curr.mes || '-01', '-1 month'), 1, 7)\nGROUP BY curr.mes\nORDER BY curr.mes ASC;",
    solucion:
      "WITH cliente_mes AS (\n  SELECT DISTINCT id_cliente, SUBSTR(fecha_venta, 1, 7) AS mes\n  FROM ventas\n  WHERE id_cliente IS NOT NULL\n)\nSELECT curr.mes, COUNT(*) AS clientes_retenidos\nFROM cliente_mes curr\nJOIN cliente_mes prev\n  ON prev.id_cliente = curr.id_cliente\n AND prev.mes = SUBSTR(date(curr.mes || '-01', '-1 month'), 1, 7)\nGROUP BY curr.mes\nORDER BY curr.mes ASC;",
    explicacion:
      "Deduplicar por `(id_cliente, mes)` primero garantiza que cada cliente cuente una sola vez por mes. El self-join compara cada mes exactamente con el mes calendario previo. En SQL Server: reemplaza `date(..., '-1 month')` por `DATEADD(MONTH, -1, CAST(curr.mes + '-01' AS DATE))`.",
    orden_importa: true,
    columnas_esperadas: ["mes", "clientes_retenidos"],
  },
];
