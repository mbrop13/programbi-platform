import assert from "node:assert/strict";
import { giftCatalog } from "@/lib/regalos/catalogo";
import type { CourseSchedule } from "@/lib/data/course-schedules";
import { localSantiagoToUtcMs } from "@/lib/campanas/regalos-navidad";

const zone = "America/Santiago";
const now = localSantiagoToUtcMs("2027-01-12T17:30");
const row = (course_slug: string, level_name: string, start_date: string): CourseSchedule => ({
  id: course_slug, course_slug, level_name, start_date, is_active: true,
  schedule_time: "19:30 a 21:30", schedule_days: "Martes y jueves", duration_hours: 20,
});

const claude = row("claude", "Completo", "2027-01-12");
assert.deepEqual(giftCatalog([], zone, now), []);
assert.deepEqual(giftCatalog([
  { ...claude, is_active: false },
  { ...claude, schedule_time: "14:00 a 16:00" },
  row("excel", "Básico", "2027-01-11"),
  row("excel", "Avanzado", ""),
  row("python", "Desconocido", "2027-01-25"),
], zone, now), []);

const catalog = giftCatalog([
  row("python", "Básico", "2027-04-03"),
  row("power-bi", "Avanzado", "2027-02-01"),
  row("python", "Básico", "2027-01-25"),
  claude,
], zone, now);
assert.equal(catalog[0].slug, "claude");
assert.equal(catalog.filter((c) => c.slug === "python").length, 1);
assert.equal(catalog.find((c) => c.slug === "python")?.levels[0].start, "2027-01-25");
assert.deepEqual(catalog.find((c) => c.slug === "power-bi")?.levels.map((l) => l.name), ["Avanzado"]);
assert.deepEqual(catalog.find((c) => c.slug === "analisis-de-datos")?.levels.map((l) => [l.name, l.start]), [
  ["Básico-Intermedio", "2027-01-25"], ["Avanzado", "2027-02-01"],
]);
assert.equal(giftCatalog([claude], "Europe/Madrid", now)[0].levels[0].start, "2027-01-12");
