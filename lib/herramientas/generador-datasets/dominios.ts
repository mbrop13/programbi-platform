/**
 * Definición de los 5 dominios de negocio, sus columnas, diccionarios y
 * generadores de filas limpias con coherencia matemática garantizada.
 */

import type { CountryProfile } from "./paises";
import type { SeededRng } from "./prng";

export type DomainCode =
  | "ventas-retail"
  | "ecommerce"
  | "rrhh"
  | "finanzas"
  | "inventario";

export type DateRangeCode = "2025-2026" | "2026" | "2025";

export type ColumnType = "texto" | "numero" | "moneda" | "fecha" | "porcentaje";

export interface ColumnSchema {
  key: string;
  label: string;
  type: ColumnType;
  description: string;
  example: string;
}

export type DatasetValue = string | number | null;
export type DatasetRow = Record<string, DatasetValue>;

export interface DomainDefinition {
  code: DomainCode;
  label: string;
  descripcion: string;
  cursoAfinSlug: string;
  cursoAfinLabel: string;
  columns: readonly ColumnSchema[];
  dirtyConfig: {
    dateCols: readonly string[];
    textCols: readonly string[];
    categoryCol: string;
    numericCols: readonly string[];
    nullableCols: readonly string[];
    categoryVariants: Record<string, readonly string[]>;
  };
}

const CATALOGO_PRODUCTOS: readonly { sku: string; categoria: string; producto: string; usd: number }[] = [
  { sku: "EL-101", categoria: "Electrónica", producto: "Monitor LED 24 pulgadas", usd: 145 },
  { sku: "EL-102", categoria: "Electrónica", producto: "Teclado mecánico compacto", usd: 62 },
  { sku: "EL-103", categoria: "Electrónica", producto: "Audífonos inalámbricos", usd: 48 },
  { sku: "OF-201", categoria: "Oficina", producto: "Silla ergonómica básica", usd: 118 },
  { sku: "OF-202", categoria: "Oficina", producto: "Escritorio regulable 120cm", usd: 210 },
  { sku: "OF-203", categoria: "Oficina", producto: "Lámpara de escritorio LED", usd: 28 },
  { sku: "HG-301", categoria: "Hogar", producto: "Cafetera de filtro 12 tazas", usd: 42 },
  { sku: "HG-302", categoria: "Hogar", producto: "Aspiradora vertical", usd: 95 },
  { sku: "AC-401", categoria: "Accesorios", producto: "Mochila porta notebook 15.6", usd: 39 },
  { sku: "AC-402", categoria: "Accesorios", producto: "Hub USB-C 7 puertos", usd: 32 },
];

export const DOMAIN_DEFINITIONS: Record<DomainCode, DomainDefinition> = {
  "ventas-retail": {
    code: "ventas-retail",
    label: "Ventas Retail",
    descripcion: "Transacciones en sucursales con descuentos, medios de pago y geografía local.",
    cursoAfinSlug: "power-bi",
    cursoAfinLabel: "Curso de Power BI",
    columns: [
      { key: "id_venta", label: "id_venta", type: "texto", description: "Identificador único de la venta.", example: "V-000125" },
      { key: "fecha", label: "fecha", type: "fecha", description: "Fecha de la transacción (AAAA-MM-DD).", example: "2026-03-14" },
      { key: "sucursal", label: "sucursal", type: "texto", description: "Nombre de la tienda física.", example: "Providencia" },
      { key: "region", label: "region", type: "texto", description: "Región, estado o departamento.", example: "Región Metropolitana" },
      { key: "ciudad", label: "ciudad", type: "texto", description: "Ciudad donde opera la sucursal.", example: "Santiago" },
      { key: "vendedor", label: "vendedor", type: "texto", description: "Nombre ficticio del vendedor.", example: "Camila Rojas" },
      { key: "categoria", label: "categoria", type: "texto", description: "Categoría del producto vendido.", example: "Electrónica" },
      { key: "producto", label: "producto", type: "texto", description: "Descripción del producto.", example: "Monitor LED 24 pulgadas" },
      { key: "cantidad", label: "cantidad", type: "numero", description: "Unidades vendidas.", example: "3" },
      { key: "precio_unitario", label: "precio_unitario", type: "moneda", description: "Precio unitario en moneda local.", example: "137750" },
      { key: "descuento_pct", label: "descuento_pct", type: "porcentaje", description: "Porcentaje de descuento aplicado (0 a 20).", example: "5" },
      { key: "monto_total", label: "monto_total", type: "moneda", description: "cantidad × precio_unitario × (1 − descuento_pct/100).", example: "392588" },
      { key: "medio_pago", label: "medio_pago", type: "texto", description: "Medio de pago utilizado.", example: "Tarjeta de crédito" },
      { key: "moneda", label: "moneda", type: "texto", description: "Código ISO de la moneda local.", example: "CLP" },
    ],
    dirtyConfig: {
      dateCols: ["fecha"],
      textCols: ["ciudad", "sucursal", "vendedor"],
      categoryCol: "medio_pago",
      numericCols: ["precio_unitario", "monto_total"],
      nullableCols: ["vendedor", "medio_pago"],
      categoryVariants: {
        "Tarjeta de crédito": ["Tarjeta crédito", "TC", "T. Crédito"],
        "Tarjeta de débito": ["Tarjeta débito", "TD", "Debito"],
        Transferencia: ["Transf.", "Transferencia bancaria"],
        "Transferencia SPEI": ["SPEI", "Transf SPEI"],
        "PSE / Transferencia": ["PSE", "Transferencia PSE"],
        "Yape / Transferencia": ["Yape", "Transf/Yape"],
        Efectivo: ["Efvo", "Cash"],
      },
    },
  },
  ecommerce: {
    code: "ecommerce",
    label: "Ecommerce",
    descripcion: "Pedidos online con canal, fecha de entrega, costo de envío y estado.",
    cursoAfinSlug: "power-bi",
    cursoAfinLabel: "Curso de Power BI",
    columns: [
      { key: "id_pedido", label: "id_pedido", type: "texto", description: "Identificador único del pedido.", example: "PED-000412" },
      { key: "fecha_pedido", label: "fecha_pedido", type: "fecha", description: "Fecha en que se realizó la compra.", example: "2026-04-02" },
      { key: "fecha_entrega", label: "fecha_entrega", type: "fecha", description: "Fecha de entrega (siempre ≥ fecha_pedido).", example: "2026-04-06" },
      { key: "cliente_id", label: "cliente_id", type: "texto", description: "Identificador ficticio del cliente.", example: "CLI-0148" },
      { key: "nombre_cliente", label: "nombre_cliente", type: "texto", description: "Nombre ficticio del cliente.", example: "Matías Soto" },
      { key: "region", label: "region", type: "texto", description: "Región o estado de despacho.", example: "Valparaíso" },
      { key: "ciudad", label: "ciudad", type: "texto", description: "Ciudad de despacho.", example: "Viña del Mar" },
      { key: "canal", label: "canal", type: "texto", description: "Canal digital: web, app o marketplace.", example: "web" },
      { key: "categoria", label: "categoria", type: "texto", description: "Categoría del producto.", example: "Oficina" },
      { key: "producto", label: "producto", type: "texto", description: "Producto solicitado.", example: "Silla ergonómica básica" },
      { key: "cantidad", label: "cantidad", type: "numero", description: "Unidades compradas.", example: "2" },
      { key: "precio_unitario", label: "precio_unitario", type: "moneda", description: "Precio por unidad.", example: "112100" },
      { key: "costo_envio", label: "costo_envio", type: "moneda", description: "Costo de despacho en moneda local.", example: "5990" },
      { key: "monto_total", label: "monto_total", type: "moneda", description: "cantidad × precio_unitario + costo_envio.", example: "230190" },
      { key: "estado_pedido", label: "estado_pedido", type: "texto", description: "Estado actual del pedido.", example: "entregado" },
      { key: "metodo_pago", label: "metodo_pago", type: "texto", description: "Medio de pago.", example: "Tarjeta de débito" },
      { key: "moneda", label: "moneda", type: "texto", description: "Código ISO de moneda.", example: "CLP" },
    ],
    dirtyConfig: {
      dateCols: ["fecha_pedido", "fecha_entrega"],
      textCols: ["ciudad", "nombre_cliente"],
      categoryCol: "estado_pedido",
      numericCols: ["precio_unitario", "monto_total"],
      nullableCols: ["metodo_pago", "costo_envio"],
      categoryVariants: {
        entregado: ["Entregado", "ENTREGADO", "ok entregado"],
        "en camino": ["En Camino", "en_camino"],
        cancelado: ["Cancelado", "ANULADO"],
        devuelto: ["Devuelto", "DEV"],
      },
    },
  },
  rrhh: {
    code: "rrhh",
    label: "RRHH",
    descripcion: "Dotación ficticia con fechas de ingreso/salida, cargo, contrato y evaluación.",
    cursoAfinSlug: "excel",
    cursoAfinLabel: "Curso de Excel",
    columns: [
      { key: "id_empleado", label: "id_empleado", type: "texto", description: "ID ficticio del empleado.", example: "EMP-0023" },
      { key: "nombre", label: "nombre", type: "texto", description: "Nombre ficticio generado al azar.", example: "Javiera Silva" },
      { key: "genero", label: "genero", type: "texto", description: "Género declarado.", example: "Femenino" },
      { key: "fecha_nacimiento", label: "fecha_nacimiento", type: "fecha", description: "Fecha de nacimiento sintética.", example: "1991-07-18" },
      { key: "fecha_ingreso", label: "fecha_ingreso", type: "fecha", description: "Fecha de inicio de contrato.", example: "2023-03-01" },
      { key: "fecha_salida", label: "fecha_salida", type: "fecha", description: "Fecha de término (vacía si sigue activo).", example: "" },
      { key: "area", label: "area", type: "texto", description: "Área o gerencia.", example: "Finanzas" },
      { key: "cargo", label: "cargo", type: "texto", description: "Cargo ocupado.", example: "Analista de Datos" },
      { key: "tipo_contrato", label: "tipo_contrato", type: "texto", description: "Modalidad contractual.", example: "Indefinido" },
      { key: "region", label: "region", type: "texto", description: "Región o estado de trabajo.", example: "Región Metropolitana" },
      { key: "ciudad", label: "ciudad", type: "texto", description: "Ciudad de trabajo.", example: "Santiago" },
      { key: "sueldo_bruto", label: "sueldo_bruto", type: "moneda", description: "Remuneración mensual bruta simulada.", example: "1650000" },
      { key: "jornada", label: "jornada", type: "texto", description: "Tipo de jornada laboral.", example: "Completa" },
      { key: "evaluacion", label: "evaluacion", type: "numero", description: "Puntaje de desempeño (1.0 a 5.0).", example: "4.3" },
      { key: "moneda", label: "moneda", type: "texto", description: "Código ISO de moneda.", example: "CLP" },
    ],
    dirtyConfig: {
      dateCols: ["fecha_ingreso"],
      textCols: ["ciudad", "area", "cargo"],
      categoryCol: "tipo_contrato",
      numericCols: ["sueldo_bruto"],
      nullableCols: ["evaluacion", "area"],
      categoryVariants: {
        Indefinido: ["indef.", "Planta"],
        "Plazo fijo": ["Plazo Fijo", "Temporal"],
        Honorarios: ["Hon.", "Freelance"],
      },
    },
  },
  finanzas: {
    code: "finanzas",
    label: "Finanzas / Gastos",
    descripcion: "Movimientos de ingresos y egresos por centro de costo, proveedor y estado.",
    cursoAfinSlug: "excel",
    cursoAfinLabel: "Curso de Excel",
    columns: [
      { key: "id_movimiento", label: "id_movimiento", type: "texto", description: "Identificador del movimiento.", example: "MOV-000812" },
      { key: "fecha", label: "fecha", type: "fecha", description: "Fecha contable del movimiento.", example: "2026-02-20" },
      { key: "tipo", label: "tipo", type: "texto", description: "ingreso o egreso.", example: "egreso" },
      { key: "categoria", label: "categoria", type: "texto", description: "Rubro contable.", example: "Tecnología" },
      { key: "subcategoria", label: "subcategoria", type: "texto", description: "Detalle del rubro.", example: "Licencias SaaS" },
      { key: "centro_costo", label: "centro_costo", type: "texto", description: "Código del centro de costo.", example: "CC-102 Operaciones" },
      { key: "proveedor_o_cliente", label: "proveedor_o_cliente", type: "texto", description: "Contraparte ficticia.", example: "Logística Central" },
      { key: "descripcion", label: "descripcion", type: "texto", description: "Glosa descriptiva.", example: "Pago mensual servicio nube" },
      { key: "monto", label: "monto", type: "moneda", description: "Monto del movimiento en moneda local.", example: "450000" },
      { key: "moneda", label: "moneda", type: "texto", description: "Código ISO de moneda.", example: "CLP" },
      { key: "medio_pago", label: "medio_pago", type: "texto", description: "Medio de pago o cobro.", example: "Transferencia" },
      { key: "estado", label: "estado", type: "texto", description: "Estado: pagado, pendiente o vencido.", example: "pagado" },
    ],
    dirtyConfig: {
      dateCols: ["fecha"],
      textCols: ["proveedor_o_cliente", "centro_costo"],
      categoryCol: "estado",
      numericCols: ["monto"],
      nullableCols: ["medio_pago", "descripcion"],
      categoryVariants: {
        pagado: ["Pagado", "PAGADO", "ok"],
        pendiente: ["Pend.", "Por pagar"],
        vencido: ["Vencido", "Atrasado"],
      },
    },
  },
  inventario: {
    code: "inventario",
    label: "Inventario",
    descripcion: "Movimientos de stock por bodega con verificación de stock final y márgenes.",
    cursoAfinSlug: "sql-server",
    cursoAfinLabel: "Curso de SQL Server",
    columns: [
      { key: "sku", label: "sku", type: "texto", description: "Código del producto.", example: "EL-101" },
      { key: "producto", label: "producto", type: "texto", description: "Nombre del artículo.", example: "Monitor LED 24 pulgadas" },
      { key: "categoria", label: "categoria", type: "texto", description: "Línea de producto.", example: "Electrónica" },
      { key: "bodega", label: "bodega", type: "texto", description: "Centro de distribución o bodega.", example: "CD Pudahuel" },
      { key: "region", label: "region", type: "texto", description: "Región de la bodega.", example: "Región Metropolitana" },
      { key: "stock_inicial", label: "stock_inicial", type: "numero", description: "Unidades al inicio del período.", example: "120" },
      { key: "entradas", label: "entradas", type: "numero", description: "Unidades recibidas.", example: "45" },
      { key: "salidas", label: "salidas", type: "numero", description: "Unidades despachadas.", example: "38" },
      { key: "stock_final", label: "stock_final", type: "numero", description: "stock_inicial + entradas − salidas.", example: "127" },
      { key: "stock_minimo", label: "stock_minimo", type: "numero", description: "Punto de reposición sugerido.", example: "40" },
      { key: "costo_unitario", label: "costo_unitario", type: "moneda", description: "Costo promedio por unidad.", example: "92000" },
      { key: "precio_venta", label: "precio_venta", type: "moneda", description: "Precio de lista al público.", example: "137750" },
      { key: "fecha_ultimo_movimiento", label: "fecha_ultimo_movimiento", type: "fecha", description: "Última fecha con entrada o salida.", example: "2026-08-19" },
      { key: "moneda", label: "moneda", type: "texto", description: "Código ISO de moneda.", example: "CLP" },
    ],
    dirtyConfig: {
      dateCols: ["fecha_ultimo_movimiento"],
      textCols: ["bodega", "region"],
      categoryCol: "categoria",
      numericCols: ["costo_unitario", "precio_venta"],
      nullableCols: ["stock_minimo", "bodega"],
      categoryVariants: {
        Electrónica: ["Electronica", "ELECTRO"],
        Oficina: ["Ofic.", "OFICINA"],
        Hogar: ["HOGAR", "Hogar/Deco"],
        Accesorios: ["Acces.", "ACC"],
      },
    },
  },
};

export const DOMAIN_OPTIONS = (Object.values(DOMAIN_DEFINITIONS) as DomainDefinition[]).map(
  (d) => ({ value: d.code, label: d.label })
);

function roundMoney(value: number, decimals: 0 | 2): number {
  if (decimals === 0) return Math.round(value);
  return Math.round(value * 100) / 100;
}

function formatDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dateBounds(range: DateRangeCode): [number, number] {
  if (range === "2025") return [Date.UTC(2025, 0, 1), Date.UTC(2025, 11, 31)];
  if (range === "2026") return [Date.UTC(2026, 0, 1), Date.UTC(2026, 11, 20)];
  return [Date.UTC(2025, 0, 1), Date.UTC(2026, 11, 20)];
}

function randomDateMs(rng: SeededRng, minMs: number, maxMs: number): number {
  const dayMs = 86_400_000;
  const totalDays = Math.max(0, Math.floor((maxMs - minMs) / dayMs));
  return minMs + rng.int(0, totalDays) * dayMs;
}

function randomFullName(rng: SeededRng, country: CountryProfile): string {
  return `${rng.pick(country.nombres)} ${rng.pick(country.apellidos)}`;
}

export function generateCleanRows(
  domain: DomainCode,
  country: CountryProfile,
  rowsCount: number,
  dateRange: DateRangeCode,
  rng: SeededRng
): DatasetRow[] {
  const [minMs, maxMs] = dateBounds(dateRange);
  const rows: DatasetRow[] = [];
  const f = country.usdFactor;
  const dec = country.decimals;

  for (let i = 1; i <= rowsCount; i++) {
    const loc = rng.pick(country.locations);

    if (domain === "ventas-retail") {
      const prod = rng.pick(CATALOGO_PRODUCTOS);
      const cantidad = rng.int(1, 8);
      const precioUnit = roundMoney(prod.usd * f * rng.float(0.92, 1.08, 3), dec);
      const descuentoPct = rng.pick([0, 0, 0, 5, 10, 15, 20]);
      const montoTotal = roundMoney(cantidad * precioUnit * (1 - descuentoPct / 100), dec);
      rows.push({
        id_venta: `V-${String(i).padStart(6, "0")}`,
        fecha: formatDateIso(new Date(randomDateMs(rng, minMs, maxMs))),
        sucursal: loc.sucursal,
        region: loc.region,
        ciudad: loc.ciudad,
        vendedor: randomFullName(rng, country),
        categoria: prod.categoria,
        producto: prod.producto,
        cantidad,
        precio_unitario: precioUnit,
        descuento_pct: descuentoPct,
        monto_total: montoTotal,
        medio_pago: rng.pick(country.mediosPago),
        moneda: country.moneda,
      });
      continue;
    }

    if (domain === "ecommerce") {
      const prod = rng.pick(CATALOGO_PRODUCTOS);
      const fPedidoMs = randomDateMs(rng, minMs, maxMs);
      const fEntregaMs = fPedidoMs + rng.int(1, 7) * 86_400_000;
      const cantidad = rng.int(1, 5);
      const precioUnit = roundMoney(prod.usd * f * rng.float(0.95, 1.06, 3), dec);
      const costoEnvio = roundMoney(rng.float(3, 12, 2) * f, dec);
      const montoTotal = roundMoney(cantidad * precioUnit + costoEnvio, dec);
      rows.push({
        id_pedido: `PED-${String(i).padStart(6, "0")}`,
        fecha_pedido: formatDateIso(new Date(fPedidoMs)),
        fecha_entrega: formatDateIso(new Date(fEntregaMs)),
        cliente_id: `CLI-${String(rng.int(1, Math.max(80, Math.floor(rowsCount * 0.6)))).padStart(4, "0")}`,
        nombre_cliente: randomFullName(rng, country),
        region: loc.region,
        ciudad: loc.ciudad,
        canal: rng.pick(["web", "app", "marketplace"]),
        categoria: prod.categoria,
        producto: prod.producto,
        cantidad,
        precio_unitario: precioUnit,
        costo_envio: costoEnvio,
        monto_total: montoTotal,
        estado_pedido: rng.pick(["entregado", "entregado", "entregado", "en camino", "cancelado", "devuelto"]),
        metodo_pago: rng.pick(country.mediosPago),
        moneda: country.moneda,
      });
      continue;
    }

    if (domain === "rrhh") {
      const areas = ["Ventas", "Operaciones", "Finanzas", "Tecnología", "Personas", "Marketing"] as const;
      const cargos = ["Analista de Datos", "Ejecutivo Comercial", "Especialista BI", "Coordinador", "Jefe de Área", "Asistente"] as const;
      const nacMs = randomDateMs(rng, Date.UTC(1968, 0, 1), Date.UTC(2002, 11, 31));
      const ingresoMs = randomDateMs(rng, Date.UTC(2019, 0, 1), maxMs);
      const salio = rng.chance(0.18);
      const salidaMs = salio
        ? ingresoMs + rng.int(60, 720) * 86_400_000
        : null;
      const salidaIso =
        salidaMs !== null ? formatDateIso(new Date(Math.min(salidaMs, Date.UTC(2026, 11, 20)))) : null;
      const sueldoBruto = roundMoney(rng.float(700, 3200, 2) * f, dec);
      rows.push({
        id_empleado: `EMP-${String(i).padStart(4, "0")}`,
        nombre: randomFullName(rng, country),
        genero: rng.pick(["Femenino", "Masculino", "Otro"]),
        fecha_nacimiento: formatDateIso(new Date(nacMs)),
        fecha_ingreso: formatDateIso(new Date(ingresoMs)),
        fecha_salida: salidaIso,
        area: rng.pick(areas),
        cargo: rng.pick(cargos),
        tipo_contrato: rng.pick(["Indefinido", "Indefinido", "Plazo fijo", "Honorarios"]),
        region: loc.region,
        ciudad: loc.ciudad,
        sueldo_bruto: sueldoBruto,
        jornada: rng.pick(["Completa", "Completa", "Parcial"]),
        evaluacion: rng.float(2.4, 5.0, 1),
        moneda: country.moneda,
      });
      continue;
    }

    if (domain === "finanzas") {
      const esIngreso = rng.chance(0.35);
      const catIngreso = [
        ["Ventas", "Suscripciones"],
        ["Ventas", "Proyectos"],
        ["Otros ingresos", "Intereses"],
      ] as const;
      const catEgreso = [
        ["Tecnología", "Licencias SaaS"],
        ["Marketing", "Pauta digital"],
        ["Operaciones", "Logística"],
        ["Administración", "Arriendo oficina"],
        ["Personas", "Capacitación"],
      ] as const;
      const [cat, sub] = esIngreso ? rng.pick(catIngreso) : rng.pick(catEgreso);
      const centros = ["CC-101 Comercial", "CC-102 Operaciones", "CC-103 TI", "CC-104 Administración"] as const;
      rows.push({
        id_movimiento: `MOV-${String(i).padStart(6, "0")}`,
        fecha: formatDateIso(new Date(randomDateMs(rng, minMs, maxMs))),
        tipo: esIngreso ? "ingreso" : "egreso",
        categoria: cat,
        subcategoria: sub,
        centro_costo: rng.pick(centros),
        proveedor_o_cliente: rng.pick(country.proveedores),
        descripcion: `${esIngreso ? "Cobro" : "Pago"} mensual ${sub.toLowerCase()}`,
        monto: roundMoney(rng.float(esIngreso ? 800 : 120, esIngreso ? 9500 : 3800, 2) * f, dec),
        moneda: country.moneda,
        medio_pago: rng.pick(country.mediosPago),
        estado: rng.pick(["pagado", "pagado", "pendiente", "vencido"]),
      });
      continue;
    }

    // inventario
    const prod = rng.pick(CATALOGO_PRODUCTOS);
    const stockInicial = rng.int(20, 220);
    const entradas = rng.int(0, 90);
    const maxSalidas = Math.max(0, stockInicial + entradas - 5);
    const salidas = rng.int(0, maxSalidas);
    const stockFinal = stockInicial + entradas - salidas;
    const costo = roundMoney(prod.usd * 0.62 * f * rng.float(0.92, 1.08, 3), dec);
    const precio = roundMoney(costo * rng.float(1.28, 1.65, 2), dec);
    rows.push({
      sku: prod.sku,
      producto: prod.producto,
      categoria: prod.categoria,
      bodega: loc.bodega,
      region: loc.region,
      stock_inicial: stockInicial,
      entradas,
      salidas,
      stock_final: stockFinal,
      stock_minimo: rng.int(15, 60),
      costo_unitario: costo,
      precio_venta: precio,
      fecha_ultimo_movimiento: formatDateIso(new Date(randomDateMs(rng, minMs, maxMs))),
      moneda: country.moneda,
    });
  }

  return rows;
}
