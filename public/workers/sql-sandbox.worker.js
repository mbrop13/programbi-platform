/**
 * Web Worker para ejecutar consultas SQL en el navegador usando sql.js (SQLite WASM).
 * Mantiene la UI fluida, bloquea operaciones de escritura y corta consultas lentas
 * (el controlador en el hilo principal termina el worker a los 5 s).
 */

/* eslint-disable no-undef */
const FORBIDDEN_RE =
  /^\s*(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|REPLACE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK)\b/i;

let db = null;
let cachedInit = null;

function stripLeadingComments(sql) {
  let s = sql || "";
  while (true) {
    s = s.replace(/^\s+/, "");
    if (s.startsWith("--")) {
      const idx = s.indexOf("\n");
      s = idx === -1 ? "" : s.slice(idx + 1);
      continue;
    }
    if (s.startsWith("/*")) {
      const end = s.indexOf("*/");
      s = end === -1 ? "" : s.slice(end + 2);
      continue;
    }
    break;
  }
  return s;
}

function isReadOnly(sql) {
  const statements = sql
    .split(";")
    .map((part) => stripLeadingComments(part).trim())
    .filter(Boolean);
  if (statements.length === 0) return false;
  return statements.every((stmt) => !FORBIDDEN_RE.test(stmt));
}

function populateDatabase(SQL, schemaSql, data) {
  const nextDb = new SQL.Database();
  nextDb.exec(schemaSql);
  nextDb.exec("BEGIN TRANSACTION;");
  const insertTable = (name, cols, rows) => {
    const placeholders = cols.map(() => "?").join(",");
    const stmt = nextDb.prepare(
      `INSERT INTO ${name} (${cols.join(",")}) VALUES (${placeholders});`
    );
    for (let i = 0; i < rows.length; i++) {
      stmt.run(rows[i]);
    }
    stmt.free();
  };

  insertTable(
    "sucursales",
    ["id_sucursal", "nombre_sucursal", "ciudad", "region", "pais", "canal", "fecha_apertura"],
    data.sucursales
  );
  insertTable(
    "vendedores",
    ["id_vendedor", "nombre_vendedor", "id_sucursal", "fecha_ingreso", "meta_mensual"],
    data.vendedores
  );
  insertTable(
    "clientes",
    ["id_cliente", "nombre_cliente", "ciudad", "region", "pais", "segmento", "fecha_registro"],
    data.clientes
  );
  insertTable(
    "productos",
    ["id_producto", "nombre_producto", "categoria", "subcategoria", "precio_lista", "costo_unitario", "activo"],
    data.productos
  );
  insertTable(
    "ventas",
    [
      "id_venta",
      "fecha_venta",
      "id_cliente",
      "id_producto",
      "id_sucursal",
      "id_vendedor",
      "cantidad",
      "precio_unitario",
      "descuento_pct",
      "monto_total",
      "medio_pago",
    ],
    data.ventas
  );
  nextDb.exec(`
    CREATE INDEX idx_ventas_fecha ON ventas(fecha_venta);
    CREATE INDEX idx_ventas_cliente ON ventas(id_cliente);
    CREATE INDEX idx_ventas_producto ON ventas(id_producto);
    CREATE INDEX idx_ventas_sucursal ON ventas(id_sucursal);
    COMMIT;
  `);
  return nextDb;
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || !msg.type) return;

  try {
    if (msg.type === "init") {
      if (!cachedInit) {
        importScripts("/wasm/sql-wasm.js");
        const SQL = await initSqlJs({
          locateFile: () => "/wasm/sql-wasm.wasm",
        });
        cachedInit = { SQL, schemaSql: msg.schemaSql, data: msg.data };
      }
      if (db) {
        db.close();
      }
      db = populateDatabase(cachedInit.SQL, cachedInit.schemaSql, cachedInit.data);
      self.postMessage({ id: msg.id, ok: true });
      return;
    }

    if (msg.type === "reset") {
      if (!cachedInit) {
        throw new Error("La base de datos aún no ha sido inicializada.");
      }
      if (db) db.close();
      db = populateDatabase(cachedInit.SQL, cachedInit.schemaSql, cachedInit.data);
      self.postMessage({ id: msg.id, ok: true });
      return;
    }

    if (msg.type === "query") {
      if (!db) throw new Error("La base de datos aún no está lista.");
      const sql = String(msg.sql || "");
      const maxRows = typeof msg.maxRows === "number" ? msg.maxRows : 1000;

      if (!isReadOnly(sql)) {
        self.postMessage({
          id: msg.id,
          ok: false,
          error: "En esta práctica solo se permiten consultas de lectura.",
        });
        return;
      }

      const t0 = performance.now();
      const results = db.exec(sql);
      const durationMs = Math.round((performance.now() - t0) * 10) / 10;

      if (!results || results.length === 0) {
        self.postMessage({
          id: msg.id,
          ok: true,
          result: { columns: [], rows: [], totalRows: 0, truncated: false, durationMs },
        });
        return;
      }

      const last = results[results.length - 1];
      const totalRows = last.values.length;
      const truncated = totalRows > maxRows;
      const rows = truncated ? last.values.slice(0, maxRows) : last.values;
      self.postMessage({
        id: msg.id,
        ok: true,
        result: {
          columns: last.columns,
          rows,
          totalRows,
          truncated,
          durationMs,
        },
      });
    }
  } catch (err) {
    self.postMessage({
      id: msg.id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
