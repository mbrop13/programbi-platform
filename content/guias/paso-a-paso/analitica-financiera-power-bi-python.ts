import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "analitica-financiera-power-bi-python",
  title: "Analítica financiera con Power BI y Python: guía",
  meta: "Qué es la analítica financiera y cómo hacerla con Power BI, SQL y Python: riesgo, portafolios y reportes. Curso en vivo con clase gratis.",
  h1: "Analítica financiera con Power BI, SQL y Python: por dónde empezar",
  subtitle:
    "Pasa de consolidar estados financieros a mano en Excel a construir modelos reproducibles de mercado y finanzas corporativas combinando SQL para datos históricos, Python para retornos y volatilidad, y Power BI para tableros ejecutivos.",
  keywordPrincipal: "analitica financiera power bi python",
  keywords: [
    "analitica financiera power bi python",
    "python para finanzas y datos",
    "power bi mercado financiero",
    "curso analitica financiera chile",
  ],
  curso: "mercado-financiero",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Python",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Entender cómo se reparten el trabajo SQL, Python y Power BI en analítica financiera, calcular retornos y volatilidad anualizada con código de ejemplo, modelar medidas DAX y trazar una ruta práctica de 8 semanas.",
    herramienta: "Power BI + Python (Pandas) + SQL",
    tiempo: "30 minutos",
    bullets: [
      "Excel intermedio (tablas dinámicas y fórmulas financieras básicas)",
      "Ganas de automatizar reportes de finanzas, tesorería o carteras",
      "Flujo completo conectando SQL, Python (Pandas) y Power BI",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué es", resumen: "Alcance y equipos que la aplican.", anchorId: "que-es-analitica-financiera", icono: "layers" },
    { numero: 2, titulo: "Datos clave", resumen: "Precios, balances y tipo de cambio.", anchorId: "datos-que-necesitas", icono: "database" },
    { numero: 3, titulo: "Power BI", resumen: "Modelo estrella y medidas DAX.", anchorId: "dashboard-financiero-power-bi", icono: "chart" },
    { numero: 4, titulo: "Python", resumen: "Retornos, volatilidad y drawdown.", anchorId: "python-retornos-volatilidad-riesgo", icono: "code" },
    { numero: 5, titulo: "SQL y ruta", resumen: "Consolidación contable y plan 8 semanas.", anchorId: "sql-consolidar-datos-contables", icono: "terminal" },
  ],
  requisitos: {
    version: "Power BI Desktop + Python 3.10+ (Pandas/NumPy) + SQL",
    lista: [
      "Excel intermedio (manejo de tablas dinámicas y búsqueda de datos)",
      "Editor como VS Code o Jupyter Notebook para los scripts de Python",
    ],
    compatibilidadMacWeb: "Python y SQL corren nativamente en Windows, macOS y Linux; Power BI Desktop requiere Windows.",
    avisoEducativo: "Material técnico educativo sobre análisis de datos financieros; no constituye asesoría ni recomendación de inversión.",
  },
  secciones: [
    {
      id: "que-es-analitica-financiera",
      titulo: "Qué es la analítica financiera y quién la usa",
      esPasoHowTo: false,
      parrafos: [
        "La analítica financiera consiste en transformar registros contables, flujos de caja, precios de activos y series macroeconómicas en métricas verificables para tomar decisiones de tesorería, riesgo, presupuesto y evaluación de carteras.",
        "Hoy la aplican tanto equipos de finanzas corporativas y control de gestión (margen por línea, capital de trabajo, presupuesto vs real) como áreas de mesa de dinero, fondos, corredoras, middle office y consultoría financiera.",
        "Nota importante: todos los cálculos y ejemplos numéricos de esta guía tienen fines estrictamente técnicos y educativos sobre cómo modelar datos financieros; no constituyen recomendaciones de inversión ni asesoría financiera personalizada.",
      ],
      tabla: {
        caption: "Rol de cada herramienta en un stack moderno de analítica financiera",
        encabezados: ["Herramienta", "Qué resuelve mejor", "Entregable típico en finanzas"],
        filas: [
          ["SQL", "Consolidar millones de asientos contables, cruces de moneda y auditoría de cierres", "Vistas limpias de balance, flujo y cartera"],
          ["Python (Pandas / NumPy)", "Retornos logarítmicos, volatilidad anualizada, matrices de covarianza y backtesting", "Scripts reproducibles de riesgo y valoración"],
          ["Power BI (DAX)", "Tableros interactivos por centro de costo, margen EBITDA, YTD y presupuesto vs real", "Reportes ejecutivos actualizables para gerencia"],
        ],
      },
    },
    {
      id: "datos-que-necesitas",
      titulo: "Datos que necesitas (precios, balances, riesgo)",
      esPasoHowTo: false,
      parrafos: [
        "Todo proyecto de analítica financiera falla cuando se mezclan fuentes sin una llave común de fechas o monedas. Antes de escribir una sola línea de DAX o Python, ordena tus insumos en tres bloques claros: series de mercado (precios de cierre ajustados, tipos de cambio como el dólar observado, tasas de referencia y curvas de rendimiento), estados financieros internos (plan de cuentas, centros de costo, flujo de caja real y presupuesto) y parámetros de riesgo (límites de exposición, benchmarks o calificaciones).",
        "En Chile y Colombia resulta especialmente crítico normalizar monedas (CLP, COP, USD, UF) con una tabla diaria de tipos de cambio. Puedes revisar cómo traer el tipo de cambio oficial automáticamente en nuestra guía de [dólar observado en Excel automático](/guias/dolar-observado-en-excel-automatico).",
      ],
      lista: [
        "Series temporales de precios y monedas sin fines de semana mal rellenados.",
        "Plan de cuentas jerárquico (Activo, Pasivo, Patrimonio, Ingresos, Costos, Gastos).",
        "Benchmark definido para medir retorno relativo y tracking error.",
      ],
    },
    {
      id: "dashboard-financiero-power-bi",
      titulo: "Dashboard financiero en Power BI: medidas clave",
      esPasoHowTo: true,
      resumenHowTo:
        "Modela un esquema estrella financiero con tabla calendario y plan de cuentas ordenado antes de crear visuales.",
      parrafos: [
        "En Power BI no conviene replicar la estructura ancha de un balance en Excel (una columna por mes). Lo correcto es mantener una tabla de hechos transaccional (`Movimientos` con Fecha, Cuenta_ID, CentroCosto_ID, Moneda, Monto) conectada a tus dimensiones `Calendario` y `PlanCuentas`.",
        "Esta modelización tabular te permite filtrar simultáneamente por ejercicio fiscal, mes, unidad de negocio, centro de costo y moneda de presentación sin escribir decenas de fórmulas de búsqueda manual. Además, al separar claramente la tabla real (`Movimientos`) de la tabla de presupuesto (`Presupuesto`), ambos hechos comparten las mismas dimensiones conformadas y evitan relaciones ambiguas o duplicación de saldos en los totales anuales.",
        "Otro punto clave en tableros financieros es definir correctamente el comportamiento de las cuentas de flujo frente a las cuentas de saldo de balance. Mientras los ingresos y gastos del estado de resultados se suman a lo largo del año (`SUM` o `TOTALYTD`), las cuentas de balance como caja, deuda o capital de trabajo representan una fotografía al cierre de cada período y deben evaluarse con funciones de último saldo disponible (`LASTDATE` o `CLOSINGBALANCEMONTH`) para no sumar erróneamente la caja de enero más la de febrero. También recuerda verificar la regla de signos contables entre activos, pasivos e ingresos antes de publicar vistas ejecutivas.",
        "Con ese modelo limpio puedes construir medidas DAX para variación presupuestaria, margen EBITDA y conversión multimoneda dinámica:",
      ],
      codigos: [
        {
          titulo: "Medidas DAX base para tablero financiero en Power BI",
          lenguaje: "dax",
          codigo: `Real Acumulado YTD =
TOTALYTD(
    SUM(Movimientos[Monto_CLP]),
    Calendario[Fecha]
)

Desvío Presupuesto % =
VAR RealMes = SUM(Movimientos[Monto_CLP])
VAR PptoMes = SUM(Presupuesto[Monto_CLP])
RETURN
    DIVIDE(RealMes - PptoMes, ABS(PptoMes))`,
          nota: "Usar ABS(PptoMes) en el denominador evita invertir signos en cuentas de costo o gasto presupuestado negativo.",
        },
      ],
    },
    {
      id: "python-retornos-volatilidad-riesgo",
      titulo: "Python para retornos, volatilidad y riesgo",
      esPasoHowTo: true,
      resumenHowTo:
        "Usa Pandas para calcular retornos diarios, volatilidad anualizada y drawdown máximo sobre datos de ejemplo.",
      parrafos: [
        "Mientras Power BI brilla en la exploración visual gerencial, Python es el entorno ideal para cálculos vectorizados de series financieras: retornos logarítmicos, matrices de covarianza, volatilidad anualizada, ratio de Sharpe o simulaciones de escenarios.",
        "En este ejemplo reproducible (con datos ilustrativos de ejemplo de una serie de precios de cierre) calculamos el retorno diario, la volatilidad anualizada asumiendo 252 días hábiles y el drawdown máximo en pocas líneas de Pandas:",
      ],
      codigos: [
        {
          titulo: "Cálculo de retorno, volatilidad anualizada y drawdown con Pandas (datos de ejemplo)",
          lenguaje: "python",
          codigo: `import numpy as np
import pandas as pd

# Serie de ejemplo (precios ilustrativos)
fechas = pd.date_range("2026-10-01", periods=6, freq="B")
df = pd.DataFrame({"cierre": [100.0, 101.5, 99.8, 102.4, 103.1, 101.9]}, index=fechas)

df["retorno"] = df["cierre"].pct_change()
vol_anual = df["retorno"].std() * np.sqrt(252)
acum = (1 + df["retorno"].fillna(0)).cumprod()
drawdown_max = (acum / acum.cummax() - 1).min()

print(f"Volatilidad anualizada (ejemplo): {vol_anual:.2%}")
print(f"Drawdown máximo (ejemplo): {drawdown_max:.2%}")`,
          nota: "Reemplaza la serie de ejemplo por tu CSV histórico o consulta SQL para evaluaciones reales.",
        },
      ],
    },
    {
      id: "sql-consolidar-datos-contables",
      titulo: "SQL para consolidar datos contables y de mercado",
      esPasoHowTo: true,
      resumenHowTo:
        "Prepara vistas limpias en SQL para que ni Power BI ni Python carguen tablas crudas gigantes.",
      parrafos: [
        "Cuando trabajas con millones de asientos contables o precios históricos diarios, hacer toda la limpieza en Excel o Power Query vuelve lento el reporte. SQL te permite agregar, cruzar el tipo de cambio del día y exponer solo la vista lista para consumir:",
      ],
      codigos: [
        {
          titulo: "Consulta SQL para consolidar movimientos contables con tipo de cambio diario",
          lenguaje: "sql",
          codigo: `SELECT
    m.fecha,
    c.cuenta_nombre,
    c.grupo_estado,
    SUM(m.monto_origen * COALESCE(tc.valor_clp, 1)) AS monto_clp
FROM contabilidad.movimientos m
JOIN contabilidad.plan_cuentas c ON m.cuenta_id = c.cuenta_id
LEFT JOIN mercado.tipo_cambio tc
    ON m.fecha = tc.fecha AND m.moneda = tc.moneda
WHERE m.fecha >= '2026-01-01'
GROUP BY m.fecha, c.cuenta_nombre, c.grupo_estado;`,
          nota: "COALESCE(tc.valor_clp, 1) mantiene los montos que ya vienen en moneda local.",
        },
      ],
    },
    {
      id: "ruta-aprendizaje-8-semanas",
      titulo: "Ruta de aprendizaje de 8 semanas",
      esPasoHowTo: false,
      parrafos: [
        "Si vienes de Excel financiero y quieres dominar este flujo completo sin dispersarte en teoría académica interminable, puedes organizar un plan de 8 semanas con metas semanales concretas. La clave es no estudiar las herramientas de forma aislada, sino avanzar sobre un mismo caso financiero de principio a fin: primero extraes y limpias los movimientos, luego los modelas en esquema estrella y finalmente aplicas Python para cuantificar riesgo.",
        "Durante las primeras cuatro semanas enfócate en reemplazar los cruces manuales con `BUSCARV` entre libros pesados por consultas SQL limpias y medidas DAX reutilizables. En las últimas cuatro semanas incorpora Pandas para automatizar el cálculo de retornos, correlaciones y alertas de desvío presupuestario, documentando cada supuesto de moneda y calendario para que cualquier colega de finanzas pueda auditar tus cifras.",
      ],
      lista: [
        "Semanas 1–2: Normalización de balances, tabla calendario y consultas SQL de extracción contable.",
        "Semanas 3–4: Modelado estrella en Power BI y medidas DAX financieras (YTD, margen, presupuesto vs real).",
        "Semanas 5–6: Python con Pandas y NumPy para retornos, volatilidad, correlación entre activos y automatización.",
        "Semanas 7–8: Integración de flujos, uso responsable de IA para documentación/scripts y proyecto integrador de cartera o control financiero.",
      ],
    },
    {
      id: "curso-mercado-financiero-que-incluye",
      titulo: "Curso de mercado financiero: qué incluye",
      esPasoHowTo: false,
      parrafos: [
        "Si prefieres recorrer esa ruta acompañado por un profesor especialista en vivo, nuestro [curso para el mercado financiero](/cursos/mercado-financiero) reúne exactamente esas herramientas aplicadas a finanzas y riesgo: extracción de datos y SQL, análisis cuantitativo en Python, modelado y tableros en Power BI e inteligencia artificial aplicada, partiendo desde cero en programación siempre que manejes Excel intermedio.",
        "Puedes consultar las horas de clase en vivo por Zoom, el detalle del Trabajo Aplicado Integrador, la opción de clase gratis y las 3 cuotas sin interés en la ficha del programa o revisar la [guía del curso de mercado financiero en Chile](/guias/curso-mercado-financiero-chile). Al terminar, contarás con un flujo completo reproducible que une extracción de bases, cálculos cuantitativos en Python y tableros ejecutivos en Power BI listos para presentar en tu equipo. Además, entenderás cómo validar la calidad de los datos antes de modelar, evitando errores frecuentes como mezclar precios sin ajustar por dividendos, usar promedios aritméticos donde corresponde tasa compuesta o duplicar saldos contables al unir tablas de presupuesto con ejecución real.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Calcular volatilidad sobre precios directos en vez de retornos",
      causa: "Aplicar desviación estándar sobre el nivel de precio distorsiona la comparación entre activos de distinto valor.",
      solucion: "Calcula siempre primero el retorno porcentual o logarítmico antes de medir desviación estándar.",
    },
    {
      error: "Modelar estados financieros en Power BI con columnas anchas por mes",
      causa: "Exportar directamente la vista de presentación de Excel hacia Power BI.",
      solucion: "Anula dinamización de columnas de meses en Power Query para trabajar con una única columna Fecha y una columna Monto.",
    },
    {
      error: "Mezclar monedas distintas en una suma sin tabla de tipo de cambio diario",
      causa: "Sumar asientos en USD, UF y CLP en una misma tarjeta KPI.",
      solucion: "Normaliza siempre toda transacción a una moneda funcional de reporte usando SQL o una tabla puente diaria.",
    },
  ],
  plantilla: {
    titulo: "Dataset financiero de ejemplo + guía de métricas (SQL, Python, DAX)",
    descripcion:
      "Descarga el archivo CSV de ejemplo con series de precios, tipo de cambio y referencia de fórmulas clave para practicar.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.analiticaFinancieraStarter,
    etiquetaTipo: "Dataset + chuleta CSV",
    etiquetaBoton: "Descargar dataset gratis",
  },
  faqs: [
    {
      q: "¿Necesito saber programar para empezar con analítica financiera?",
      a: "No. Con una buena base de Excel intermedio puedes aprender SQL, Python con Pandas y DAX en Power BI paso a paso.",
    },
    {
      q: "¿Qué herramienta conviene aprender primero: Power BI o Python?",
      a: "Si tu urgencia son reportes gerenciales y control presupuestario, parte por Power BI y SQL; si necesitas análisis cuantitativo de series, retornos o simulaciones, suma Python de inmediato.",
    },
    {
      q: "¿Los ejemplos sirven solo para bolsa o también para finanzas corporativas?",
      a: "La arquitectura SQL + Python + Power BI aplica por igual a tesorería, control de gestión, riesgo de crédito, banca y portafolios de inversión.",
    },
    {
      q: "¿Puedo probar la metodología del curso de Mercado Financiero antes de inscribirme?",
      a: "Sí. Puedes agendar una clase gratis para conocer el formato en vivo y luego pagar en hasta 3 cuotas sin interés.",
    },
  ],
  relacionadas: [
    "curso-mercado-financiero-chile",
    "dolar-observado-en-excel-automatico",
    "python-para-analisis-de-datos",
  ],
  enlacesExternos: [
    {
      label: "Documentación oficial de Pandas para series de tiempo financieras",
      url: "https://pandas.pydata.org/docs/user_guide/timeseries.html",
      fuente: "Pandas",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Mercado Financiero en vivo", href: "/cursos/mercado-financiero" },
    { label: "Guía del curso Mercado Financiero en Chile", href: "/guias/curso-mercado-financiero-chile" },
    { label: "Dólar observado en Excel automático", href: "/guias/dolar-observado-en-excel-automatico" },
  ],
};

export default guia;
