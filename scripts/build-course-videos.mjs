/**
 * Optimiza los videos de presentación de cursos y sus portadas desde `videos cursos/`.
 *
 * Salida:
 *   - public/videos/courses/<slug>.mp4 (H.264, faststart, audio AAC 128k)
 *   - public/images/courses/videos/<slug>-poster.webp (WebP 1600px de ancho)
 */
import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const sourceDir = path.join(root, "videos cursos");
const outVideosDir = path.join(root, "public", "videos", "courses");
const outPostersDir = path.join(root, "public", "images", "courses", "videos");

const COURSES = [
  {
    slug: "access",
    video: "Access-ProgramBI.mp4",
    poster: "Access-ProgramBI-portada.png",
  },
  {
    slug: "analisis-de-datos",
    video: "Analisis-de-Datos-ProgramBI.mp4",
    poster: "Analisis-de-Datos-portada.png",
  },
  {
    slug: "analitica-mineria",
    video: "Mineria-ProgramBI.mp4",
    poster: "Mineria-ProgramBI-portada.png",
  },
  {
    slug: "claude",
    video: "Claude-ProgramBI.mp4",
    poster: "Claude-ProgramBI-portada.png",
  },
  {
    slug: "copilot",
    video: "Copilot-ProgramBI.mp4",
    poster: "Copilot-ProgramBI-portada.png",
  },
  {
    slug: "excel",
    video: "Excel-ProgramBI.mp4",
    poster: "Excel-ProgramBI-portada.png",
  },
  {
    slug: "ia-productividad",
    video: "Productividad-ProgramBI.mp4",
    poster: "Productividad-ProgramBI-portada.png",
  },
  {
    slug: "machine-learning",
    video: "MachineLearning-ProgramBI.mp4",
    poster: "MachineLearning-ProgramBI-portada.png",
  },
  {
    slug: "mercado-financiero",
    video: "Finanzas-ProgramBI.mp4",
    poster: "Finanzas-ProgramBI-portada.png",
  },
  {
    slug: "power-bi",
    video: "Power-BI-ProgramBI.mp4",
    poster: "Power-BI-ProgramBI-portada.png",
  },
  {
    slug: "power-automate",
    video: "PowerAutomate-ProgramBI.mp4",
    poster: "PowerAutomate-ProgramBI-portada.png",
  },
  {
    slug: "python",
    video: "Python-ProgramBI.mp4",
    poster: "Python-ProgramBI-portada.png",
  },
  {
    slug: "sql-server",
    video: "SQL-Server-ProgramBI.mp4",
    poster: "SQL-Server-ProgramBI-portada.png",
  },
];

const filter = new Set(process.argv.slice(2));
const selected = filter.size > 0 ? COURSES.filter((c) => filter.has(c.slug)) : COURSES;

await mkdir(outVideosDir, { recursive: true });
await mkdir(outPostersDir, { recursive: true });

for (const item of selected) {
  const srcVideo = path.join(sourceDir, item.video);
  const srcPoster = path.join(sourceDir, item.poster);
  const destVideo = path.join(outVideosDir, `${item.slug}.mp4`);
  const destPoster = path.join(outPostersDir, `${item.slug}-poster.webp`);

  const posterOut = await sharp(srcPoster)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84, effort: 5 })
    .toFile(destPoster);

  await execFileAsync(
    "ffmpeg",
    [
      "-y",
      "-i",
      srcVideo,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "25",
      "-maxrate",
      "2500k",
      "-bufsize",
      "5000k",
      "-vf",
      "scale='min(1920,iw)':-2",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-ac",
      "2",
      "-movflags",
      "+faststart",
      destVideo,
    ],
    { maxBuffer: 1024 * 1024 * 20 }
  );

  const videoStat = await stat(destVideo);
  console.log(
    `${item.slug}: poster ${(posterOut.size / 1024).toFixed(1)} KB (${posterOut.width}x${posterOut.height}) · video ${(videoStat.size / (1024 * 1024)).toFixed(2)} MB`
  );
}
