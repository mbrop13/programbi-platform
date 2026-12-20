/**
 * Catálogo tipado de repositorios públicos (código abierto) de ProgramBI.
 *
 * Para publicar los repositorios:
 * 1. Reemplaza `GITHUB_ORG_PLACEHOLDER` / `GITHUB_ORG_URL` por la cuenta u
 *    organización real de GitHub de ProgramBI.
 * 2. Cambia `estado` de cada repositorio publicado a `"publicado"`.
 *
 * Mientras `GITHUB_ORG_URL`, `repoUrl` o `colabUrl` contengan el placeholder,
 * la UI oculta los enlaces externos y muestra «Próximamente», la página
 * `/datos/codigo` emite `noindex, follow` y no entra a `app/sitemap.ts`.
 */

export const GITHUB_ORG_PLACEHOLDER = "[GITHUB_ORG_MANU]";
export const GITHUB_ORG_URL = "https://github.com/[GITHUB_ORG_MANU]";

export const HERRAMIENTAS_CODIGO = [
  "Python",
  "SQL",
  "Power BI",
  "Excel",
  "Claude",
] as const;

export type HerramientaCodigo = (typeof HERRAMIENTAS_CODIGO)[number];
export type NivelRepositorio = "Inicial" | "Intermedio" | "Avanzado";
export type EstadoRepositorio = "publicado" | "proximamente";

export interface EnlaceRelacionado {
  href: string;
  label: string;
}

export interface FuenteDatosRepo {
  nombre: string;
  licencia: string;
  url?: string;
}

export interface RepositorioGithub {
  slug: string;
  titulo: string;
  descripcion: string;
  herramientas: readonly HerramientaCodigo[];
  entregables: readonly string[];
  fuente?: FuenteDatosRepo;
  tecnologias: readonly string[];
  nivel: NivelRepositorio;
  repoUrl: string | null;
  colabUrl: string | null;
  estado: EstadoRepositorio;
  cursosRelacionados: readonly EnlaceRelacionado[];
  guiasRelacionadas: readonly EnlaceRelacionado[];
  datosRelacionados: readonly EnlaceRelacionado[];
  basadoEn?: {
    nombre: string;
    url: string;
  };
  licenciaCodigo?: string;
}

function orgPathDesdeUrl(orgUrl: string): string {
  return orgUrl.replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "");
}

export function repoUrlDe(repoName: string): string {
  return `${GITHUB_ORG_URL.replace(/\/+$/, "")}/${repoName}`;
}

export function colabUrlDe(repoName: string, notebookPath: string): string {
  const org = orgPathDesdeUrl(GITHUB_ORG_URL);
  const ruta = notebookPath.replace(/^\/+/, "");
  return `https://colab.research.google.com/github/${org}/${repoName}/blob/main/${ruta}`;
}

export function contienePlaceholderGithub(url: string | null | undefined): boolean {
  if (!url) return false;
  return (
    GITHUB_ORG_URL.includes(GITHUB_ORG_PLACEHOLDER) ||
    url.includes(GITHUB_ORG_PLACEHOLDER)
  );
}

export function esRepositorioPublicado(repo: RepositorioGithub): boolean {
  return (
    repo.estado === "publicado" &&
    Boolean(repo.repoUrl) &&
    !contienePlaceholderGithub(repo.repoUrl)
  );
}

export function tieneColabDisponible(repo: RepositorioGithub): boolean {
  return (
    esRepositorioPublicado(repo) &&
    Boolean(repo.colabUrl) &&
    !contienePlaceholderGithub(repo.colabUrl)
  );
}

export function hayRepositoriosPublicados(): boolean {
  return REPOSITORIOS_GITHUB.some(esRepositorioPublicado);
}

export const REPOSITORIOS_GITHUB: readonly RepositorioGithub[] = [
  {
    slug: "ine-chile-remuneraciones-python",
    titulo: "Réplica en Python del IR e ICL del INE Chile",
    descripcion:
      "Traducción validada del código oficial del INE (base promedio anual 2023 = 100) para replicar el Índice de Remuneraciones y el Índice de Costos Laborales sin instalar R. Incluye notebook ejecutable en Colab, gráficos editoriales, exportaciones listas para Power BI y SQL/DuckDB, reporte HTML interactivo y tests automáticos.",
    herramientas: ["Python", "SQL", "Power BI", "Excel"],
    entregables: [
      "Python",
      "Google Colab",
      "SQL/DuckDB",
      "Power BI",
      "Gráficos",
      "Tests",
    ],
    fuente: {
      nombre: "INE Chile, IR-ICL base promedio anual 2023 = 100",
      licencia: "CC BY-SA 4.0",
      url: "https://www.ine.gob.cl/estadisticas/sociales/mercado-laboral/remuneraciones-y-costos-laborales",
    },
    tecnologias: ["pandas", "DuckDB", "Plotly", "Jupyter", "openpyxl", "pytest"],
    nivel: "Intermedio",
    repoUrl: repoUrlDe("ine-chile-remuneraciones-python"),
    colabUrl: colabUrlDe(
      "ine-chile-remuneraciones-python",
      "notebooks/replica_ir_icl_ine.ipynb"
    ),
    estado: "proximamente",
    cursosRelacionados: [
      { href: "/cursos/python", label: "Curso de Python" },
      { href: "/cursos/power-bi", label: "Curso de Power BI" },
      { href: "/cursos/sql-server", label: "Curso de SQL Server" },
    ],
    guiasRelacionadas: [
      {
        href: "/guias/python-para-analisis-de-datos",
        label: "Python para análisis de datos",
      },
      {
        href: "/guias/automatizar-excel-con-python",
        label: "Automatizar Excel con Python",
      },
    ],
    datosRelacionados: [{ href: "/datos", label: "Datos de Chile" }],
    basadoEn: {
      nombre: "INE-CHILE-OFICIAL/Replica_IR_ICL_Base2023",
      url: "https://github.com/INE-CHILE-OFICIAL/Replica_IR_ICL_Base2023",
    },
    licenciaCodigo: "MIT",
  },
];
