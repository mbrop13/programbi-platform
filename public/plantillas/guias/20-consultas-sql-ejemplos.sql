-- ============================================================================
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
