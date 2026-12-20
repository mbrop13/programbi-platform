// node --env-file=.env.local scripts/ab-report.ts redesign_2026 [desde] [hasta]
// Consultas SELECT con paginación estable. Fechas UTC, hasta exclusivo.
import { createClient } from "@supabase/supabase-js";
import { createJiti } from "jiti";

const { compare } = createJiti(import.meta.url)("../lib/ab/stats.ts") as typeof import("../lib/ab/stats");
const [experiment = "redesign_2026", from, until] = process.argv.slice(2);
const start = from ? new Date(from).toISOString() : null;
const end = new Date(Math.min(Date.now(), until ? Date.parse(until) : Date.now())).toISOString();
if (start && start >= end) throw new Error("Rango vacío");
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key || !process.env.NEXT_PUBLIC_SUPABASE_URL) throw new Error("Faltan credenciales de lectura de Supabase.");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false } });

type Row = { visitor: string | null; variant: string; device_type: string | null; created_at: string };
async function read(table: string) {
  const exposure = table === "ab_exposures";
  const rows: Row[] = [];
  const columns = exposure ? "visitor:visitor_id,variant" : "visitor:ab_visitor_id,variant:ab_variant";
  for (;;) {
    let query = db.from(table).select(columns + ",device_type,created_at", { count: "exact" })
      .eq(exposure ? "experiment_id" : "ab_experiment", experiment)
      .in(exposure ? "variant" : "ab_variant", ["A", "B"])
      .lt("created_at", end).order("created_at").order(exposure ? "visitor_id" : "id");
    if (start) query = query.gte("created_at", start);
    if (table === "payments") query = query.eq("status", "paid");
    const { data, count, error } = await query.range(rows.length, rows.length + 999);
    if (error) throw new Error(table + " " + error.message);
    rows.push(...(data as unknown as Row[]));
    if (!data.length || rows.length >= (count ?? Infinity)) return rows;
  }
}

const [exposures, courses, magnets, payments] = await Promise.all(
  ["ab_exposures", "course_leads", "leads_magnet", "payments"].map(read)
);
const first = exposures[0]?.created_at;
const days = first ? (Date.parse(end) - Date.parse(first)) / 86400000 : 0;
console.log({ experiment, desde: start ?? first, hasta: end, dias: Math.floor(days) });
const percent = (n: number) => (100 * n).toFixed(2) + "%";
for (const device of ["mobile", "desktop", "total"]) {
  const summary = ["A", "B"].map(variant => {
    const matches = (r: Row) => r.variant === variant && (device === "total" || r.device_type === device);
    const cohort = new Map(exposures.filter(matches).map(row => [row.visitor, Date.parse(row.created_at)]));
    const count = (rows: Row[]) => new Set(rows.filter(row => row.variant === variant &&
      row.visitor && (cohort.get(row.visitor) ?? Infinity) <= Date.parse(row.created_at)).map(r => r.visitor)).size;
    const course_leads = courses.filter(matches).length;
    const leads_magnet = magnets.filter(matches).length;
    const lead = count([...courses, ...magnets]);
    const paid = count(payments);
    const exposed = cohort.size;
    return { device, variant, exposed, course_leads, leads_magnet, leads: course_leads + leads_magnet,
      orders_paid: payments.filter(matches).length, lead, paid,
      lead_rate: exposed ? percent(lead / exposed) : null, paid_rate: exposed ? percent(paid / exposed) : null };
  });
  console.table(summary);
  for (const metric of ["lead", "paid"] as const) {
    const [a, b] = summary.map(row => ({ exposed: row.exposed, converted: row[metric] }));
    const { warning, lift, z, p, ci95 } = compare(a, b, days);
    console.log(metric, { lift_pct: lift, z, p, IC95_pp: ci95?.map(x => 100 * x) ?? null }, warning ?? "");
  }
}
