import dns from "dns/promises";
import net from "net";

/**
 * Validates a URL against SSRF rules (ASVS 5.5.3 / OWASP SSRF Prevention Cheat Sheet).
 *
 * Rules:
 *  - Only http/https schemes
 *  - No userinfo
 *  - The host (IP literal or every DNS answer) must be a public address
 *  - Unresolvable hosts are rejected
 */
export async function assertSafeFetchUrl(
  raw: string,
  opts: { allowPrivate?: boolean } = {}
): Promise<{ ok: true; url: URL } | { ok: false; reason: string }> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: "URL inválida" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, reason: `Esquema no permitido: ${url.protocol}` };
  }
  if (url.username || url.password) {
    return { ok: false, reason: "Userinfo no permitida en la URL" };
  }

  // IPv6 literals keep their brackets in `hostname`; "host." equals "host".
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".internal") ||
    host.endsWith(".local")
  ) {
    return { ok: false, reason: "Host no permitido" };
  }

  if (opts.allowPrivate) return { ok: true, url };

  if (net.isIP(host)) {
    if (isForbiddenIp(host)) {
      return { ok: false, reason: "IP interna/loopback no permitida" };
    }
    return { ok: true, url };
  }

  try {
    const addresses = await dns.lookup(host, { all: true });
    if (addresses.length === 0 || addresses.some((a) => isForbiddenIp(a.address))) {
      return { ok: false, reason: "El host resuelve a una dirección no permitida" };
    }
  } catch {
    return { ok: false, reason: "No se pudo resolver el host" };
  }

  return { ok: true, url };
}

// IPv4-mapped IPv6 addresses (::ffff:a.b.c.d) are matched against the IPv4 rules.
const forbidden = new net.BlockList();
for (const [subnet, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3],
] as const) {
  forbidden.addSubnet(subnet, prefix, "ipv4");
}
for (const [subnet, prefix] of [
  ["::", 96], // unspecified, loopback and IPv4-compatible
  ["64:ff9b::", 96], // NAT64
  ["2002::", 16], // 6to4
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  forbidden.addSubnet(subnet, prefix, "ipv6");
}

function isForbiddenIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (!family) return true;
  return forbidden.check(ip, family === 6 ? "ipv6" : "ipv4");
}
