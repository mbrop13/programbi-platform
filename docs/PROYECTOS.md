# Cómo agregar un proyecto de egresado en `/proyectos`

El catálogo vive en [`lib/proyectos/egresados.ts`](../lib/proyectos/egresados.ts). Solo los objetos con `estado: "publicado"` se muestran en `/proyectos`, se generan en `/proyectos/[slug]`, entran en el JSON-LD y se incluyen en `app/sitemap.ts`.

## 1. Autorización previa obligatoria

Antes de publicar un proyecto de un alumno o egresado, solicita autorización por escrito (correo o mensaje guardado) confirmando:
- Nombre completo (o nombre y apellido inicial, según prefiera).
- Permiso para mostrar la imagen de preview o capturas del proyecto.
- Permiso para enlazar su perfil de LinkedIn (opcional).
- Que los datos mostrados en capturas o repositorios sean públicos o anonimizados (sin datos confidenciales de empresas).

## 2. Imagen de preview

- Formato recomendado: **PNG o WebP**, relación **16:9** (`1600×900` px).
- Guardar en `public/images/proyectos/<slug>.webp` (o `.png`).
- Peso objetivo: menor a 300 KB para carga rápida con `next/image`.
- Incluye siempre un `imagenAlt` descriptivo y `atribucionImagen`.

## 3. Agregar el objeto en `lib/proyectos/egresados.ts`

```ts
{
  slug: "dashboard-ventas-nombre",
  titulo: "Dashboard de ventas y margen para retail",
  resumen: "Una frase clara explicando qué entrega el proyecto.",
  problema: "Qué problema de negocio resolvía y por qué importaba.",
  proceso: [
    "Limpieza y modelado en Power Query.",
    "Modelo estrella y medidas DAX.",
  ],
  resultados: [
    // Solo cifras reales verificables del proyecto (opcional si no hay métricas).
    { etiqueta: "Fuentes integradas", valor: "3" },
  ],
  herramientas: ["Power BI", "Excel"],
  stack: ["Power BI", "DAX", "Power Query"],
  imagenPreview: "/images/proyectos/dashboard-ventas-nombre.webp",
  imagenAlt: "Descripción accesible del tablero de ventas",
  atribucionImagen: "Proyecto realizado por [Nombre] en el curso de Power BI de ProgramBI.",
  tipoAutor: "egresado",
  etiquetaAutor: "Egresado ProgramBI",
  autorNombre: "Nombre Apellido",
  autorLinkedin: "https://www.linkedin.com/in/...", // opcional
  repoUrl: "https://github.com/...", // opcional
  dashboardUrl: "https://...", // opcional
  fuenteDatos: {
    nombre: "Datos públicos / dataset sintético de práctica",
    licencia: "CC BY 4.0",
  },
  cursoRelacionado: {
    slug: "power-bi",
    nombre: "Power BI en vivo",
    href: "/cursos/power-bi",
  },
  estado: "borrador", // cambiar a "publicado" tras revisar
  fecha: "2026-12-20",
}
```

## 4. Publicación

1. Deja `estado: "borrador"` mientras revisas el texto, las capturas y los enlaces.
2. Cuando esté aprobado, cambia `estado` a `"publicado"`.
3. Al existir al menos un proyecto publicado con `tipoAutor: "egresado"`, el H1 de `/proyectos` cambia automáticamente a «Proyectos de egresados de ProgramBI».
