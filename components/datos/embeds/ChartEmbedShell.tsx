import type { ReactNode } from "react";
import { ChartEmbedAnalytics } from "./ChartEmbedAnalytics";
import styles from "./ChartEmbed.module.css";

export function ChartEmbedShell({
  chartId,
  dataset,
  country,
  eyebrow,
  title,
  subtitle,
  sourceLabel,
  canonicalPath,
  children,
}: {
  chartId: string;
  dataset: string;
  country: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  sourceLabel: string;
  canonicalPath: string;
  children: ReactNode;
}) {
  const canonicalUrl = `https://www.programbi.com${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  return (
    <main className={styles.shell}>
      <ChartEmbedAnalytics
        chartId={chartId}
        dataset={dataset}
        country={country}
      />

      <header className={styles.header}>
        <div>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <h1 className={styles.title}>{title}</h1>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
      </header>

      <div className={styles.body}>{children}</div>

      <footer className={styles.footer}>
        <span>Fuente: {sourceLabel}</span>
        <a
          href={canonicalUrl}
          target="_blank"
          rel="noopener"
          className={styles.footerLink}
        >
          Ver completo en ProgramBI
        </a>
      </footer>
    </main>
  );
}
