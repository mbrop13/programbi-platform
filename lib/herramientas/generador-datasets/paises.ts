/**
 * Datos realistas (geografía, moneda, nombres ficticios y medios de pago)
 * para los 5 países de LatAm soportados. Sin datos personales ni fiscales reales.
 */

export type CountryCode = "cl" | "mx" | "co" | "pe" | "ar";

export interface CountryLocation {
  region: string;
  ciudad: string;
  sucursal: string;
  bodega: string;
}

export interface CountryProfile {
  code: CountryCode;
  nombre: string;
  moneda: "CLP" | "MXN" | "COP" | "PEN" | "ARS";
  simbolo: string;
  decimals: 0 | 2;
  /** Factor aproximado respecto a 1 USD para generar precios y sueldos verosímiles. */
  usdFactor: number;
  locale: string;
  locations: readonly CountryLocation[];
  nombres: readonly string[];
  apellidos: readonly string[];
  mediosPago: readonly string[];
  proveedores: readonly string[];
  mesesCorto: readonly string[];
}

export const COUNTRY_PROFILES: Record<CountryCode, CountryProfile> = {
  cl: {
    code: "cl",
    nombre: "Chile",
    moneda: "CLP",
    simbolo: "$",
    decimals: 0,
    usdFactor: 950,
    locale: "es-CL",
    locations: [
      { region: "Región Metropolitana", ciudad: "Santiago", sucursal: "Providencia", bodega: "CD Pudahuel" },
      { region: "Región Metropolitana", ciudad: "Las Condes", sucursal: "Parque Arauco", bodega: "CD Maipú" },
      { region: "Valparaíso", ciudad: "Viña del Mar", sucursal: "Libertad", bodega: "CD Valparaíso" },
      { region: "Biobío", ciudad: "Concepción", sucursal: "Barros Arana", bodega: "CD Talcahuano" },
      { region: "Antofagasta", ciudad: "Antofagasta", sucursal: "Mall Plaza Norte", bodega: "CD Antofagasta" },
      { region: "Coquimbo", ciudad: "La Serena", sucursal: "Avenida del Mar", bodega: "CD Coquimbo" },
      { region: "Los Lagos", ciudad: "Puerto Montt", sucursal: "Costanera", bodega: "CD Puerto Montt" },
    ],
    nombres: ["Camila", "Matías", "Valentina", "Sebastián", "Javiera", "Nicolás", "Constanza", "Diego", "Fernanda", "Tomás", "Francisca", "Benjamín"],
    apellidos: ["González", "Muñoz", "Rojas", "Díaz", "Pérez", "Soto", "Contreras", "Silva", "Martínez", "Sepúlveda", "Morales", "Reyes"],
    mediosPago: ["Tarjeta de crédito", "Tarjeta de débito", "Transferencia", "Efectivo"],
    proveedores: ["Distribuidora Pacífico SpA", "Servicios Andinos Ltda.", "Logística Central", "Insumos del Sur", "Tecnología Austral", "Energía Metropolitana"],
    mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  mx: {
    code: "mx",
    nombre: "México",
    moneda: "MXN",
    simbolo: "$",
    decimals: 2,
    usdFactor: 18,
    locale: "es-MX",
    locations: [
      { region: "CDMX", ciudad: "Ciudad de México", sucursal: "Polanco", bodega: "CD Vallejo" },
      { region: "CDMX", ciudad: "Ciudad de México", sucursal: "Santa Fe", bodega: "CD Iztapalapa" },
      { region: "Jalisco", ciudad: "Guadalajara", sucursal: "Zapopan", bodega: "CD Tlaquepaque" },
      { region: "Nuevo León", ciudad: "Monterrey", sucursal: "San Pedro", bodega: "CD Apodaca" },
      { region: "Puebla", ciudad: "Puebla", sucursal: "Angelópolis", bodega: "CD Puebla" },
      { region: "Querétaro", ciudad: "Querétaro", sucursal: "Juriquilla", bodega: "CD Querétaro" },
    ],
    nombres: ["Sofía", "Santiago", "Regina", "Mateo", "Ximena", "Sebastián", "Mariana", "Alejandro", "Valeria", "Daniel", "Andrea", "Emiliano"],
    apellidos: ["Hernández", "García", "Martínez", "López", "González", "Pérez", "Rodríguez", "Sánchez", "Ramírez", "Cruz", "Flores", "Gómez"],
    mediosPago: ["Tarjeta de crédito", "Tarjeta de débito", "Transferencia SPEI", "Efectivo"],
    proveedores: ["Comercializadora Reforma SA", "Logística del Bajío", "Servicios Norte", "Insumos Industriales MX", "Sistemas Azteca", "Abasto Central"],
    mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  co: {
    code: "co",
    nombre: "Colombia",
    moneda: "COP",
    simbolo: "$",
    decimals: 0,
    usdFactor: 4100,
    locale: "es-CO",
    locations: [
      { region: "Bogotá D.C.", ciudad: "Bogotá", sucursal: "Andino", bodega: "CD Fontibón" },
      { region: "Antioquia", ciudad: "Medellín", sucursal: "El Poblado", bodega: "CD Itagüí" },
      { region: "Valle del Cauca", ciudad: "Cali", sucursal: "Unicentro", bodega: "CD Yumbo" },
      { region: "Atlántico", ciudad: "Barranquilla", sucursal: "Buenavista", bodega: "CD Soledad" },
      { region: "Santander", ciudad: "Bucaramanga", sucursal: "Cabecera", bodega: "CD Girón" },
    ],
    nombres: ["Mariana", "Juan Pablo", "Valentina", "Andrés", "Laura", "Camilo", "Daniela", "Felipe", "Sara", "Alejandro", "Juliana", "Nicolás"],
    apellidos: ["Rodríguez", "Martínez", "García", "López", "Hernández", "González", "Pérez", "Sánchez", "Ramírez", "Torres", "Díaz", "Vargas"],
    mediosPago: ["Tarjeta de crédito", "Tarjeta de débito", "PSE / Transferencia", "Efectivo"],
    proveedores: ["Distribuciones Andinas SAS", "Logística Sabana", "Servicios del Café", "Tecnología Capital", "Insumos Caribe", "Proveedora Valle"],
    mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  pe: {
    code: "pe",
    nombre: "Perú",
    moneda: "PEN",
    simbolo: "S/",
    decimals: 2,
    usdFactor: 3.75,
    locale: "es-PE",
    locations: [
      { region: "Lima", ciudad: "Lima", sucursal: "Miraflores", bodega: "CD Lurín" },
      { region: "Lima", ciudad: "Lima", sucursal: "San Isidro", bodega: "CD Huachipa" },
      { region: "Arequipa", ciudad: "Arequipa", sucursal: "Yanahuara", bodega: "CD Arequipa" },
      { region: "La Libertad", ciudad: "Trujillo", sucursal: "Real Plaza", bodega: "CD Trujillo" },
      { region: "Cusco", ciudad: "Cusco", sucursal: "Wanchaq", bodega: "CD Cusco" },
    ],
    nombres: ["Lucía", "Luis", "Camila", "Carlos", "Valeria", "José", "Alessandra", "Jorge", "Fiorella", "Diego", "Andrea", "Renzo"],
    apellidos: ["Quispe", "Flores", "Rodríguez", "Sánchez", "García", "Rojas", "Díaz", "Torres", "López", "Gonzáles", "Pérez", "Vargas"],
    mediosPago: ["Tarjeta de crédito", "Tarjeta de débito", "Yape / Transferencia", "Efectivo"],
    proveedores: ["Distribuidora Costera SAC", "Logística Lima Sur", "Servicios Altiplano", "Insumos del Norte", "Sistemas Pacífico", "Comercial Andina"],
    mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  ar: {
    code: "ar",
    nombre: "Argentina",
    moneda: "ARS",
    simbolo: "$",
    decimals: 2,
    usdFactor: 1050,
    locale: "es-AR",
    locations: [
      { region: "CABA", ciudad: "Buenos Aires", sucursal: "Palermo", bodega: "CD Barracas" },
      { region: "Buenos Aires", ciudad: "La Plata", sucursal: "Centro", bodega: "CD Berazategui" },
      { region: "Córdoba", ciudad: "Córdoba", sucursal: "Nueva Córdoba", bodega: "CD Córdoba" },
      { region: "Santa Fe", ciudad: "Rosario", sucursal: "Bulevar Oroño", bodega: "CD Rosario" },
      { region: "Mendoza", ciudad: "Mendoza", sucursal: "Ciudad", bodega: "CD Mendoza" },
    ],
    nombres: ["Sofía", "Mateo", "Martina", "Santiago", "Lucía", "Nicolás", "Valentina", "Tomás", "Camila", "Agustín", "Julieta", "Lucas"],
    apellidos: ["González", "Rodríguez", "Gómez", "Fernández", "López", "Díaz", "Martínez", "Pérez", "Romero", "Sánchez", "García", "Sosa"],
    mediosPago: ["Tarjeta de crédito", "Tarjeta de débito", "Transferencia", "Efectivo"],
    proveedores: ["Distribuidora del Plata SA", "Logística Pampeana", "Servicios Federales", "Insumos Centro", "Tecnología Austral", "Comercial Cuyana"],
    mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
};

export const COUNTRY_OPTIONS = (Object.values(COUNTRY_PROFILES) as CountryProfile[]).map(
  (p) => ({ value: p.code, label: `${p.nombre} (${p.moneda})` })
);
