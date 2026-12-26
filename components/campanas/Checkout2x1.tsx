"use client";

import { Gift, Check, UserRound } from "lucide-react";
import type { Curso2x1 } from "@/lib/campanas/cursos-2x1";
import s from "./FinAno2x1.module.css";

export type GiftChoice = {
  key: string;
  friend: boolean;
  recipientName: string;
  recipientEmail: string;
  recipientEmailConfirm: string;
};

export const key2x1 = (c: { slug: string; levelName: string }) => c.slug + ":" + c.levelName;
const label = (c: Curso2x1) => c.title + (c.levelName === "Completo" ? "" : " · " + c.levelName);

export function Checkout2x1({
  catalog,
  paid,
  available,
  gift,
  choice,
  setChoice,
  pick,
  error,
}: {
  catalog: Curso2x1[];
  paid: { slug: string; levelName: string; quantity: number }[];
  available: Curso2x1[];
  gift?: Curso2x1;
  choice: GiftChoice;
  setChoice: (next: GiftChoice) => void;
  pick: (c: Curso2x1) => void;
  error: string;
}) {
  const primary =
    paid.length === 1 &&
    paid[0].quantity === 1 &&
    catalog.find((c) => key2x1(c) === key2x1(paid[0]));
  const skip = choice.key === "skip";
  return (
    <div id="fin-ano-2x1" className={s.panel} tabIndex={-1}>
      <div className={s.panelHead}>
        <Gift size={20} aria-hidden />
        <strong>Fin de Año 2×1</strong>
        <span>Hasta el 31 dic. · 23:59 Chile</span>
      </div>
      <div className={s.fields}>
        <div>
          <h2>Elige tu curso</h2>
          {primary || !paid.length ? (
            <label>
              Curso que pagas
              <select
                value={primary ? key2x1(primary) : ""}
                onChange={(e) => {
                  const course = catalog.find((c) => key2x1(c) === e.target.value);
                  if (course) pick(course);
                }}
              >
                <option value="" disabled>
                  Selecciona un curso
                </option>
                {catalog.map((c) => (
                  <option key={key2x1(c)} value={key2x1(c)}>
                    {label(c)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>Usaremos los cursos de tu carrito para mostrarte los regalos disponibles.</p>
          )}
          <p>
            Un regalo por compra, de igual o menor precio con las ofertas vigentes. Al confirmar el pago enviaremos un enlace
            por correo para activar el regalo y elegir fecha.
          </p>
        </div>
        <div>
          <h2>
            Tu regalo <span>$0</span>
          </h2>
          <div className={s.choices} role="group" aria-label="¿Para quién es el regalo?">
            <button
              type="button"
              aria-pressed={!choice.friend && !skip}
              onClick={() => setChoice({ ...choice, friend: false, key: "" })}
            >
              <UserRound size={16} />
              Para mí
            </button>
            <button
              type="button"
              aria-pressed={choice.friend && !skip}
              onClick={() => setChoice({ ...choice, friend: true, key: "" })}
            >
              <Gift size={16} />
              Para un amigo
            </button>
          </div>
          <label>
            Segundo curso
            <select
              value={gift ? key2x1(gift) : skip ? "skip" : ""}
              disabled={!paid.length}
              onChange={(e) => setChoice({ ...choice, key: e.target.value })}
            >
              <option value="" disabled>
                {paid.length ? "Elige tu curso gratis" : "Primero elige el curso que pagas"}
              </option>
              {available.map((c) => (
                <option key={key2x1(c)} value={key2x1(c)}>
                  {label(c)}
                </option>
              ))}
              <option value="skip">Continuar sin regalo</option>
            </select>
          </label>
          {choice.friend && !skip && (
            <>
              <label>
                Nombre de tu amigo
                <input
                  autoComplete="off"
                  maxLength={120}
                  value={choice.recipientName}
                  onChange={(e) => setChoice({ ...choice, recipientName: e.target.value })}
                />
              </label>
              <label>
                Correo de tu amigo
                <input
                  autoComplete="off"
                  type="email"
                  maxLength={254}
                  value={choice.recipientEmail}
                  onChange={(e) => setChoice({ ...choice, recipientEmail: e.target.value })}
                />
              </label>
              <label>
                Confirma el correo de tu amigo
                <input
                  autoComplete="off"
                  type="email"
                  maxLength={254}
                  value={choice.recipientEmailConfirm}
                  onChange={(e) => setChoice({ ...choice, recipientEmailConfirm: e.target.value })}
                />
              </label>
            </>
          )}
          {gift && (
            <p className={s.selected}>
              <Check size={16} /> {label(gift)} incluido sin costo
            </p>
          )}
          {error && (
            <p role="alert" className={s.warning}>
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
