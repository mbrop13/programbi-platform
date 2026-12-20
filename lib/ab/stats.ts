type Sample = { exposed: number; converted: number };

// Aproximación normal de Abramowitz y Stegun 26.2.17 para 2 * (1 - Φ(|z|)).
function twoSided(z: number) {
  if (z === 0) return 1;
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const polynomial = t * (0.319381530 + t * (-0.356563782 + t *
    (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return 2 * Math.exp(-x * x / 2) * polynomial / Math.sqrt(2 * Math.PI);
}

export function compare(a: Sample, b: Sample, days: number) {
  const invalid = [a, b].some(s => s.exposed <= 0 || s.converted < 0 || s.converted > s.exposed);
  const warning = invalid || days < 14 || Math.min(a.converted, b.converted) < 100
    ? "muestra insuficiente" : null;
  if (invalid) return { warning, lift: null, z: null, p: null, ci95: null };
  const pa = a.converted / a.exposed;
  const pb = b.converted / b.exposed;
  const pooled = (a.converted + b.converted) / (a.exposed + b.exposed);
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / a.exposed + 1 / b.exposed));
  const diff = pb - pa;
  const z = se ? diff / se : null;
  const margin = 1.95996398454 * Math.sqrt(pa * (1 - pa) / a.exposed + pb * (1 - pb) / b.exposed);
  return {
    warning, lift: pa ? 100 * diff / pa : null, z, p: z === null ? null : twoSided(z),
    ci95: [diff - margin, diff + margin],
  };
}
