import { courses } from "@/lib/data/courses";
import { analisisDeDatosSlugs, convertSchedule, type CourseSchedule } from "@/lib/data/course-schedules";
import { localSantiagoToUtcMs } from "@/lib/campanas/regalos-navidad";

export type GiftCheckoutCourse = {
  slug: string;
  title: string;
  levels: Array<{ name: string; price: number; hours: number; start: string }>;
};

/** Una fecha de referencia por nivel. El destinatario elige su cohorte al activar. */
export function giftCatalog(schedules: CourseSchedule[], zone: string, now = Date.now()): GiftCheckoutCourse[] {
  const upcoming = schedules.filter((row) => {
    if (!row.is_active || !/^\d{4}-\d{2}-\d{2}$/.test(row.start_date)) return false;
    const start = row.schedule_time?.match(/(\d{1,2}):([0-5]\d)/);
    const time = start ? `${start[1].padStart(2, "0")}:${start[2]}` : "23:59";
    return localSantiagoToUtcMs(`${row.start_date}T${time}`) > now;
  }).sort((a, b) => a.start_date.localeCompare(b.start_date));

  return courses.flatMap((course) => {
    // El programa comparte las cohortes de sus módulos, igual que la ficha y la activación.
    const pack = course.slug === "analisis-de-datos";
    const rows = upcoming.filter((s) => pack
      ? analisisDeDatosSlugs.includes(s.course_slug)
      : s.course_slug === course.slug);
    const levels = (course.levels ?? []).flatMap((level) => {
      const next = rows.find((s) => s.level_name === level.name ||
        (pack && level.name === "Básico-Intermedio" && ["Básico", "Intermedio"].includes(s.level_name)));
      if (!next || !level.price) return [];
      const { date } = convertSchedule(next.start_date, next.schedule_time || "", next.schedule_days || "", zone);
      return [{ name: level.name, price: level.price, hours: level.durationHours ?? course.durationHours, start: date }];
    });
    return levels.length ? [{ slug: course.slug, title: course.title, levels }] : [];
  }).sort((a, b) => a.levels[0].start.localeCompare(b.levels[0].start));
}
