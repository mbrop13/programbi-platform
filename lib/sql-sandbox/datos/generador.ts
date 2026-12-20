/**
 * Generador determinista de la base relacional de práctica para `/herramientas/practicar-sql`.
 *
 * Cadena ficticia de retail / ecommerce que opera en Chile y otros países de LatAm.
 * Todos los montos están en pesos chilenos (CLP) enteros.
 * Fechas tipo DATE (YYYY-MM-DD) entre 2025-01-01 y 2026-11-30 con estacionalidad
 * (alza en diciembre y en CyberDay/CyberMonday: mayo y octubre).
 *
 * Semilla fija = 20261220: la base es siempre idéntica entre visitas.
 */

export interface ColumnMeta {
  name: string;
  type: string;
  description: string;
}

export interface TableMeta {
  name: string;
  description: string;
  columns: readonly ColumnMeta[];
}

export const TABLAS_ESQUEMA: readonly TableMeta[] = [
  {
    name: "sucursales",
    description: "16 sucursales físicas y canales online en LatAm (2 sucursales nuevas sin ventas aún).",
    columns: [
      { name: "id_sucursal", type: "INTEGER", description: "PK de la sucursal" },
      { name: "nombre_sucursal", type: "TEXT", description: "Nombre comercial" },
      { name: "ciudad", type: "TEXT", description: "Ciudad" },
      { name: "region", type: "TEXT", description: "Región, estado o departamento" },
      { name: "pais", type: "TEXT", description: "País" },
      { name: "canal", type: "TEXT", description: "'tienda fisica' u 'online'" },
      { name: "fecha_apertura", type: "DATE", description: "Fecha de apertura (AAAA-MM-DD)" },
    ],
  },
  {
    name: "vendedores",
    description: "48 vendedores asignados a tiendas físicas con meta mensual en CLP.",
    columns: [
      { name: "id_vendedor", type: "INTEGER", description: "PK del vendedor" },
      { name: "nombre_vendedor", type: "TEXT", description: "Nombre ficticio" },
      { name: "id_sucursal", type: "INTEGER", description: "FK a sucursales" },
      { name: "fecha_ingreso", type: "DATE", description: "Fecha de ingreso" },
      { name: "meta_mensual", type: "INTEGER", description: "Meta mensual de ventas (CLP)" },
    ],
  },
  {
    name: "clientes",
    description: "1.000 clientes registrados en LatAm (~120 sin compras registradas).",
    columns: [
      { name: "id_cliente", type: "INTEGER", description: "PK del cliente" },
      { name: "nombre_cliente", type: "TEXT", description: "Nombre ficticio" },
      { name: "ciudad", type: "TEXT", description: "Ciudad" },
      { name: "region", type: "TEXT", description: "Región o estado" },
      { name: "pais", type: "TEXT", description: "País" },
      { name: "segmento", type: "TEXT", description: "'nuevo', 'frecuente' o 'premium'" },
      { name: "fecha_registro", type: "DATE", description: "Fecha de registro" },
    ],
  },
  {
    name: "productos",
    description: "100 productos en 5 categorías (incluye productos inactivos y algunos nunca vendidos).",
    columns: [
      { name: "id_producto", type: "INTEGER", description: "PK del producto" },
      { name: "nombre_producto", type: "TEXT", description: "Nombre comercial" },
      { name: "categoria", type: "TEXT", description: "Categoría principal" },
      { name: "subcategoria", type: "TEXT", description: "Subcategoría" },
      { name: "precio_lista", type: "INTEGER", description: "Precio de lista (CLP)" },
      { name: "costo_unitario", type: "INTEGER", description: "Costo unitario (CLP)" },
      { name: "activo", type: "INTEGER", description: "1 = activo, 0 = inactivo" },
    ],
  },
  {
    name: "ventas",
    description: "18.000 transacciones entre ene-2025 y nov-2026 (montos en CLP enteros).",
    columns: [
      { name: "id_venta", type: "INTEGER", description: "PK de la venta" },
      { name: "fecha_venta", type: "DATE", description: "Fecha de la venta (AAAA-MM-DD)" },
      { name: "id_cliente", type: "INTEGER", description: "FK a clientes (NULL si no identificado)" },
      { name: "id_producto", type: "INTEGER", description: "FK a productos" },
      { name: "id_sucursal", type: "INTEGER", description: "FK a sucursales" },
      { name: "id_vendedor", type: "INTEGER", description: "FK a vendedores (NULL en canal online)" },
      { name: "cantidad", type: "INTEGER", description: "Unidades vendidas" },
      { name: "precio_unitario", type: "INTEGER", description: "Precio unitario cobrado (CLP)" },
      { name: "descuento_pct", type: "INTEGER", description: "Descuento aplicado (0 a 30)" },
      { name: "monto_total", type: "INTEGER", description: "ROUND(cantidad * precio_unitario * (1 - descuento_pct/100))" },
      { name: "medio_pago", type: "TEXT", description: "Medio de pago" },
    ],
  },
] as const;

export const SCHEMA_SQL = `
CREATE TABLE sucursales (
  id_sucursal INTEGER PRIMARY KEY,
  nombre_sucursal TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  region TEXT NOT NULL,
  pais TEXT NOT NULL,
  canal TEXT NOT NULL,
  fecha_apertura TEXT NOT NULL
);

CREATE TABLE vendedores (
  id_vendedor INTEGER PRIMARY KEY,
  nombre_vendedor TEXT NOT NULL,
  id_sucursal INTEGER NOT NULL,
  fecha_ingreso TEXT NOT NULL,
  meta_mensual INTEGER NOT NULL
);

CREATE TABLE clientes (
  id_cliente INTEGER PRIMARY KEY,
  nombre_cliente TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  region TEXT NOT NULL,
  pais TEXT NOT NULL,
  segmento TEXT NOT NULL,
  fecha_registro TEXT NOT NULL
);

CREATE TABLE productos (
  id_producto INTEGER PRIMARY KEY,
  nombre_producto TEXT NOT NULL,
  categoria TEXT NOT NULL,
  subcategoria TEXT NOT NULL,
  precio_lista INTEGER NOT NULL,
  costo_unitario INTEGER NOT NULL,
  activo INTEGER NOT NULL
);

CREATE TABLE ventas (
  id_venta INTEGER PRIMARY KEY,
  fecha_venta TEXT NOT NULL,
  id_cliente INTEGER,
  id_producto INTEGER NOT NULL,
  id_sucursal INTEGER NOT NULL,
  id_vendedor INTEGER,
  cantidad INTEGER NOT NULL,
  precio_unitario INTEGER NOT NULL,
  descuento_pct INTEGER NOT NULL,
  monto_total INTEGER NOT NULL,
  medio_pago TEXT NOT NULL
);
`;

export interface SandboxDatabasePayload {
  sucursales: (string | number | null)[][];
  vendedores: (string | number | null)[][];
  clientes: (string | number | null)[][];
  productos: (string | number | null)[][];
  ventas: (string | number | null)[][];
}

function createRng(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)]!,
    chance: (p: number) => next() < p,
  };
}

function fmtDate(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const GEO_LATAM = [
  { pais: "Chile", region: "Región Metropolitana", ciudad: "Santiago" },
  { pais: "Chile", region: "Valparaíso", ciudad: "Viña del Mar" },
  { pais: "Chile", region: "Biobío", ciudad: "Concepción" },
  { pais: "Chile", region: "Antofagasta", ciudad: "Antofagasta" },
  { pais: "México", region: "CDMX", ciudad: "Ciudad de México" },
  { pais: "México", region: "Jalisco", ciudad: "Guadalajara" },
  { pais: "México", region: "Nuevo León", ciudad: "Monterrey" },
  { pais: "Colombia", region: "Bogotá D.C.", ciudad: "Bogotá" },
  { pais: "Colombia", region: "Antioquia", ciudad: "Medellín" },
  { pais: "Perú", region: "Lima", ciudad: "Lima" },
  { pais: "Perú", region: "Arequipa", ciudad: "Arequipa" },
  { pais: "Argentina", region: "CABA", ciudad: "Buenos Aires" },
  { pais: "Argentina", region: "Córdoba", ciudad: "Córdoba" },
] as const;

const NOMBRES = [
  "Camila", "Matías", "Valentina", "Sebastián", "Javiera", "Nicolás",
  "Sofía", "Diego", "Fernanda", "Tomás", "Mariana", "Andrés",
  "Lucía", "Luis", "Daniela", "Felipe", "Constanza", "Mateo",
  "Ximena", "Alejandro", "Martina", "Agustín", "Fiorella", "Renzo",
] as const;

const APELLIDOS = [
  "González", "Rojas", "Muñoz", "Soto", "Silva", "Martínez",
  "Hernández", "García", "López", "Rodríguez", "Pérez", "Díaz",
  "Ramírez", "Torres", "Flores", "Quispe", "Vargas", "Gómez",
] as const;

const CATEGORIAS: {
  categoria: string;
  subcategorias: readonly string[];
  prefijos: readonly string[];
  precioMin: number;
  precioMax: number;
}[] = [
  {
    categoria: "Tecnologia",
    subcategorias: ["Notebooks", "Monitores", "Perifericos", "Redes"],
    prefijos: ["Notebook Pro", "Monitor IPS", "Teclado Mecánico", "Mouse Ergonómico", "Router Wi-Fi 6", "Webcam HD", "Tablet 11", "Dock USB-C"],
    precioMin: 24990,
    precioMax: 899990,
  },
  {
    categoria: "Audio",
    subcategorias: ["Audifonos", "Parlantes", "Microfonos"],
    prefijos: ["Audífonos ANC", "Parlante Bluetooth", "Micrófono USB", "Soundbar Compacta", "Earbuds Sport"],
    precioMin: 19990,
    precioMax: 249990,
  },
  {
    categoria: "Oficina",
    subcategorias: ["Sillas", "Escritorios", "Iluminacion"],
    prefijos: ["Silla Ergonómica", "Escritorio Ajustable", "Lámpara LED", "Soporte Monitor", "Organizador Metal"],
    precioMin: 14990,
    precioMax: 329990,
  },
  {
    categoria: "Hogar",
    subcategorias: ["Cocina", "Limpieza", "Climatizacion"],
    prefijos: ["Cafetera Filtro", "Aspiradora Vertical", "Hervidor Digital", "Purificador Aire", "Calefactor Cerámico"],
    precioMin: 22990,
    precioMax: 189990,
  },
  {
    categoria: "Accesorios",
    subcategorias: ["Mochilas", "Cables", "Fundas"],
    prefijos: ["Mochila Notebook", "Cable HDMI 4K", "Funda Neopreno", "Cargador GaN", "Base Refrigerante"],
    precioMin: 7990,
    precioMax: 69990,
  },
];

const MEDIOS_PAGO = [
  "Tarjeta de crédito",
  "Tarjeta de débito",
  "Transferencia",
  "Efectivo",
] as const;

let cachedPayload: SandboxDatabasePayload | null = null;

export function buildSandboxDatabase(seed = 20261220): SandboxDatabasePayload {
  if (seed === 20261220 && cachedPayload) return cachedPayload;
  const rng = createRng(seed);

  // 1. Sucursales (16: 12 físicas activas, 2 online activas, 2 nuevas SIN ventas)
  const sucursales: (string | number | null)[][] = [
    [1, "Santiago Centro", "Santiago", "Región Metropolitana", "Chile", "tienda fisica", "2021-03-10"],
    [2, "Providencia", "Santiago", "Región Metropolitana", "Chile", "tienda fisica", "2021-08-22"],
    [3, "Parque Arauco", "Santiago", "Región Metropolitana", "Chile", "tienda fisica", "2022-01-15"],
    [4, "Viña del Mar", "Viña del Mar", "Valparaíso", "Chile", "tienda fisica", "2022-05-03"],
    [5, "Concepción", "Concepción", "Biobío", "Chile", "tienda fisica", "2022-10-12"],
    [6, "Antofagasta", "Antofagasta", "Antofagasta", "Chile", "tienda fisica", "2023-02-20"],
    [7, "CDMX Polanco", "Ciudad de México", "CDMX", "México", "tienda fisica", "2023-06-05"],
    [8, "Guadalajara", "Guadalajara", "Jalisco", "México", "tienda fisica", "2023-09-18"],
    [9, "Bogotá Andino", "Bogotá", "Bogotá D.C.", "Colombia", "tienda fisica", "2024-01-11"],
    [10, "Medellín Poblado", "Medellín", "Antioquia", "Colombia", "tienda fisica", "2024-03-27"],
    [11, "Lima Miraflores", "Lima", "Lima", "Perú", "tienda fisica", "2024-06-14"],
    [12, "Buenos Aires Palermo", "Buenos Aires", "CABA", "Argentina", "tienda fisica", "2024-08-09"],
    [13, "Ecommerce Chile", "Santiago", "Región Metropolitana", "Chile", "online", "2021-01-01"],
    [14, "Ecommerce LatAm", "Ciudad de México", "CDMX", "México", "online", "2023-01-01"],
    // 2 sucursales recién inauguradas SIN ventas (útil para Reto 7: LEFT JOIN)
    [15, "Puerto Montt Nueva", "Puerto Montt", "Los Lagos", "Chile", "tienda fisica", "2026-11-28"],
    [16, "Arequipa Cayma Nueva", "Arequipa", "Arequipa", "Perú", "tienda fisica", "2026-11-29"],
  ];

  const sucursalesFisicasActivas = sucursales.filter((s) => s[5] === "tienda fisica" && (s[0] as number) <= 12);
  const sucursalesConVentas = sucursales.filter((s) => (s[0] as number) <= 14);
  const vendedoresPorSucursal = new Map<number, number[]>();

  // 2. Vendedores (48: 4 por cada una de las 12 tiendas físicas activas)
  const vendedores: (string | number | null)[][] = [];
  let vId = 1;
  for (const s of sucursalesFisicasActivas) {
    const sId = s[0] as number;
    const ids: number[] = [];
    for (let k = 0; k < 4; k++) {
      const nombre = `${rng.pick(NOMBRES)} ${rng.pick(APELLIDOS)}`;
      const y = rng.int(2022, 2025);
      const m = rng.int(1, 12);
      const d = rng.int(1, daysInMonth(y, m));
      const metaMensual = rng.int(9, 18) * 1_000_000;
      vendedores.push([vId, nombre, sId, fmtDate(y, m, d), metaMensual]);
      ids.push(vId);
      vId++;
    }
    vendedoresPorSucursal.set(sId, ids);
  }

  // 3. Clientes (1.000; solo 1..880 comprarán -> ~120 sin compras para Reto 8)
  const clientes: (string | number | null)[][] = [];
  for (let cId = 1; cId <= 1000; cId++) {
    const geo = rng.pick(GEO_LATAM);
    const nombre = `${rng.pick(NOMBRES)} ${rng.pick(APELLIDOS)}`;
    const seg = rng.chance(0.2) ? "premium" : rng.chance(0.5) ? "frecuente" : "nuevo";
    const y = rng.int(2023, 2026);
    const m = y === 2026 ? rng.int(1, 11) : rng.int(1, 12);
    const d = rng.int(1, daysInMonth(y, m));
    clientes.push([cId, nombre, geo.ciudad, geo.region, geo.pais, seg, fmtDate(y, m, d)]);
  }

  // 4. Productos (100; 20 por categoría; ~8 nunca vendidos)
  const productos: (string | number | null)[][] = [];
  let pId = 1;
  for (const cat of CATEGORIAS) {
    for (let k = 0; k < 20; k++) {
      const pref = cat.prefijos[k % cat.prefijos.length]!;
      const sub = cat.subcategorias[k % cat.subcategorias.length]!;
      const nombre = `${pref} S${k + 1}`;
      const rawPrice = rng.int(cat.precioMin, cat.precioMax);
      const precioLista = Math.round(rawPrice / 100) * 100;
      const costoUnit = Math.round((precioLista * (0.48 + rng.next() * 0.18)) / 100) * 100;
      const activo = k >= 18 ? 0 : 1; // 2 inactivos por categoría
      productos.push([pId, nombre, cat.categoria, sub, precioLista, costoUnit, activo]);
      pId++;
    }
  }
  const productosNuncaVendidos = new Set<number>([19, 20, 39, 40, 59, 60, 79, 99]);
  const productosVendibles = productos.filter((p) => !productosNuncaVendidos.has(p[0] as number));

  // 5. Ventas (18.000 entre 2025-01 y 2026-11 con estacionalidad en dic y mayo/oct Cyber)
  const mesesPesos: { y: number; m: number; w: number }[] = [];
  for (let m = 1; m <= 12; m++) {
    const w = m === 12 ? 1.85 : m === 5 || m === 10 ? 1.35 : m === 1 || m === 2 ? 0.85 : 1.0;
    mesesPesos.push({ y: 2025, m, w });
  }
  for (let m = 1; m <= 11; m++) {
    const w = m === 5 || m === 10 ? 1.4 : m === 1 || m === 2 ? 0.88 : 1.05;
    mesesPesos.push({ y: 2026, m, w });
  }
  const totalPeso = mesesPesos.reduce((acc, x) => acc + x.w, 0);
  const pickMes = () => {
    let r = rng.next() * totalPeso;
    for (const item of mesesPesos) {
      r -= item.w;
      if (r <= 0) return item;
    }
    return mesesPesos[mesesPesos.length - 1]!;
  };

  const ventas: (string | number | null)[][] = [];
  const totalVentas = 18000;
  for (let id = 1; id <= totalVentas; id++) {
    // Garantizar al menos 30 ventas con descuento > 20% en marzo 2026 (Reto 2).
    const forceMarzoDesc = id <= 30;
    const ym = forceMarzoDesc ? { y: 2026, m: 3, w: 1 } : pickMes();
    const d = rng.int(1, daysInMonth(ym.y, ym.m));
    const fecha = fmtDate(ym.y, ym.m, d);

    const prod = rng.pick(productosVendibles);
    const prodId = prod[0] as number;
    const precioUnit = prod[4] as number;

    const suc = rng.pick(sucursalesConVentas);
    const sucId = suc[0] as number;
    const esOnline = suc[5] === "online";
    const vendedorId = esOnline ? null : rng.pick(vendedoresPorSucursal.get(sucId)!);

    // ~6% ventas sin cliente identificado; los clientes 881..1000 nunca compran.
    const clienteId = rng.chance(0.06) ? null : rng.int(1, 880);
    const cantidad = rng.chance(0.12) ? rng.int(3, 6) : rng.int(1, 2);
    const desc = forceMarzoDesc
      ? rng.pick([25, 30])
      : ym.m === 5 || ym.m === 10
        ? rng.pick([0, 10, 15, 20, 25])
        : rng.pick([0, 0, 0, 5, 10, 15, 20, 25]);
    const montoTotal = Math.round(cantidad * precioUnit * (1 - desc / 100));
    const medioPago = rng.pick(MEDIOS_PAGO);

    ventas.push([
      id,
      fecha,
      clienteId,
      prodId,
      sucId,
      vendedorId,
      cantidad,
      precioUnit,
      desc,
      montoTotal,
      medioPago,
    ]);
  }

  const payload = { sucursales, vendedores, clientes, productos, ventas };
  if (seed === 20261220) cachedPayload = payload;
  return payload;
}
