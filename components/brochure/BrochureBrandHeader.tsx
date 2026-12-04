import type { CourseBrochureData } from "@/lib/brochure/brochure-data";
import { FONT_SANS, T } from "@/lib/brochure/brochure-theme";

export type BrochureBrandHeaderProps = {
  data: CourseBrochureData;
};

/**
 * Cabecera editorial corrida de las hojas interiores (2..N), estilo Suizo.
 */
export function BrochureBrandHeader({ data }: BrochureBrandHeaderProps) {
  const logoSrc = data.brandLogoUrl || "/images/logo.png";

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "16px 48px 12px",
        borderBottom: `1px solid ${T.rule}`,
        background: T.ivory,
        fontFamily: FONT_SANS,
      }}
    >
      <img
        src={logoSrc}
        alt="ProgramBI"
        crossOrigin="anonymous"
        style={{
          height: 21,
          width: "auto",
          display: "block",
          objectFit: "contain",
          flexShrink: 0,
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          minWidth: 0,
          fontSize: 11.5,
          color: T.mute,
        }}
      >
        <span
          style={{
            fontWeight: 600,
            color: T.charcoal,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: 280,
          }}
        >
          {data.title}
        </span>
        <span aria-hidden="true">·</span>
        <span style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
          Edición {data.paisNombre} · {data.moneda}
        </span>
      </div>
    </header>
  );
}
