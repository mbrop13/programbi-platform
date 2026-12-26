import Image from "next/image";
import type { CSSProperties } from "react";
import { dedicatorias } from "@/lib/regalos/dedicatorias";
import s from "./GiftHub.module.css";

type Note = (typeof dedicatorias)[number];

const pieces = [
  [6, 41, -42, "#fd8c62"], [17, 13, -27, "#7454fd"], [73, 8, 41, "#ffb11a"],
  [91, 28, -26, "#ff788a"], [95, 65, 27, "#505cf6"], [12, 84, 49, "#ffa51e"],
  [2, 69, 21, "#499aff"], [86, 87, -19, "#ea65aa"], [37, 4, 32, "#5db6ff"],
  [85, 12, 24, "#ff8652"], [8, 25, 14, "#ffbb28"], [94, 48, 13, "#efb329"],
] as const;

function Stamp({ id }: { id: Note["id"] }) {
  return (
    <svg className={s.stamp} viewBox="0 0 80 80" aria-hidden>
      <defs>
        <linearGradient id="heart-ink" x2=".35" y2="1">
          <stop stopColor="#ff9893" /><stop offset=".4" stopColor="#ff484d" /><stop offset="1" stopColor="#e51048" />
        </linearGradient>
        <linearGradient id="gold-ink" x2=".35" y2="1">
          <stop stopColor="#fff495" /><stop offset=".48" stopColor="#ffca31" /><stop offset="1" stopColor="#ff8519" />
        </linearGradient>
      </defs>
      <g stroke="white" strokeWidth="5" strokeLinejoin="round">
        {id === "porque-si" && <path fill="url(#heart-ink)" d="M40 70C31 63 7 49 7 29C7 10 28 4 40 22C52 4 73 10 73 29C73 49 49 63 40 70Z" />}
        {id === "cumple" && <>
          <path fill="#783dca" d="M10 69 28 13 67 52Z" />
          <path stroke="#ffc447" strokeWidth="7" d="m20 43 16 15m-10-34 28 28" />
          <path stroke="#ff6439" strokeWidth="5" fill="none" strokeLinecap="round" d="M48 29q-3-13 9-19M53 35q12-8 18-3" />
          <circle fill="#0074dc" cx="67" cy="13" r="7" />
        </>}
        {id === "logro" && <path fill="url(#gold-ink)" d="M40 5 51 27 75 31 57 49 61 73 40 61 18 73 23 49 5 31 29 27Z" />}
        {id === "gracias" && <>
          <path fill="#ff7fb2" d="M40 17C55-5 80 18 62 34C87 38 72 72 52 58C56 82 22 82 27 58C7 72-8 38 18 34C0 18 25-5 40 17Z" />
          <circle cx="40" cy="40" r="14" fill="url(#gold-ink)" stroke="none" />
        </>}
      </g>
    </svg>
  );
}

export function GiftLetter({ note, onChoose, caption }: { note: Note; onChoose: (item: Note) => void; caption?: string }) {
  const next = dedicatorias[(dedicatorias.indexOf(note) + 1) % dedicatorias.length];

  return (
    <div className={s.letter} data-note={note.id}>
      <button className={s.stage} type="button" onClick={() => onChoose(next)}
        aria-label={`Cambiar de dedicatoria. Siguiente opción: ${next.label}`}>
        <span className={s.confetti} key={note.id} aria-hidden>
          {pieces.map(([x, y, tilt, color], i) => (
            <i key={i} style={{ left: x + "%", top: y + "%", rotate: tilt + "deg", backgroundColor: color,
              "--dx": (50 - x) + "cqw", "--dy": (60 - y) * .72 + "cqw", "--delay": i * 21 + "ms" } as CSSProperties} />
          ))}
        </span>
        <span className={s.envelope} aria-hidden>
          <span className={s.paper} key={note.id}>
            <Stamp id={note.id} />
            <span className={s.to}>Para ti</span>
            <span className={s.ink}>{note.message}</span>
          </span>
          <span className={s.folds} />
          <span className={s.seal}>
            <Image src="/images/programbi-symbol.webp" width={52} height={52} alt="" unoptimized />
          </span>
        </span>
      </button>
      <p className="sr-only" aria-live="polite">{note.message}</p>
      <div role="group" aria-label="Elige una dedicatoria" className={s.occasions}>
        {dedicatorias.map((item) => (
          <button type="button" key={item.id} aria-pressed={item === note} onClick={() => onChoose(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <p className={s.caption}>{caption ?? "Puedes editar la dedicatoria antes de pagar."}</p>
    </div>
  );
}
