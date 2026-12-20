import { PAISES_CARPETA } from "@/config/paises";
import { INTERNAL_PATH, type AbExperiment } from "./experiments";

const countries = new Set<string>(PAISES_CARPETA.map(p => p.iso));
const excluded = [
  "/api", "/admin", "/comunidad", "/login", "/registro", "/recuperar", "/auth",
  "/pago", "/checkout", "/referidos/app", "/referidos/admin", "/referidos/login",
  "/referidos/registro", "/embed", "/_next", "/og", "/opengraph-image", "/twitter-image", INTERNAL_PATH,
];

function matches(path: string, prefix: string) {
  return path === prefix || path.startsWith(prefix + "/");
}

export function marketingPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  if (countries.has(parts[0])) parts.shift();
  const path = "/" + parts.join("/");
  if (excluded.some(prefix => matches(path, prefix)) || /\.[^/]+$/.test(path) ||
      /^\/datos\/(?:.*\/)?(?:embed|og)(?:\/|$)/.test(path) ||
      path.startsWith("/regalo/")) return null;
  return path;
}

export function applies(exp: AbExperiment, path: string | null) {
  return path !== null && (exp.routes === "*" || exp.routes.some(prefix => matches(path, prefix)));
}

// Los patrones específicos incluyen los agentes sin "bot". El genérico evita
// falsos positivos como el modelo Android CUBOT y palabras como "bottom".
const CRAWLER = /googlebot|google-inspectiontool|storebot-google|adsbot-google|mediapartners-google|bingbot|bingpreview|duckduckbot|duckassistbot|applebot|yandexbot|baiduspider|slurp|oai-searchbot|chatgpt-user|gptbot|perplexitybot|perplexity-user|claudebot|claude-searchbot|claude-user|anthropic-ai|facebookexternalhit|meta-externalagent|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|pinterestbot|redditbot|crawler|spider|preview|bot\b/i;
export function isBot(ua: string | null) {
  return !ua?.trim() || CRAWLER.test(ua.replace(/\bcubot\b/ig, ""));
}
