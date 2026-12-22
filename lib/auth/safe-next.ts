/** Internal path only. Blocks protocol-relative and off-site redirects. */
export function safeNextPath(
  raw: string | null | undefined,
  fallback = "/comunidad/inicio"
): string {
  if (!raw) return fallback;
  const path = raw.trim();
  if (!path || path === "/") return fallback;
  if (!path.startsWith("/")) return fallback;
  // El parser de URL ignora tab y saltos de línea: "/\t/host" terminaría siendo "//host".
  if (/[\u0000-\u001f\u007f]/.test(path)) return fallback;
  if (path.startsWith("//") || path.startsWith("/\\")) return fallback;
  if (path.includes("://") || path.includes("\\")) return fallback;
  return path;
}

/** True solo si el enlace (relativo o absoluto) apunta al mismo origen por http(s). */
export function isSameOriginLink(link: string, origin: string): boolean {
  try {
    const url = new URL(link, origin);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin === origin;
  } catch {
    return false;
  }
}
