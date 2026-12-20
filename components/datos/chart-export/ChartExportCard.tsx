"use client";

import { useRef, type ReactNode } from "react";
import { ChartExportBar, type ChartExportProps } from "./ChartExportBar";
import styles from "./ChartExport.module.css";

export interface ChartExportCardProps extends ChartExportProps {
  children: ReactNode;
  barClassName?: string;
}

export function ChartExportCard({
  children,
  className,
  barClassName,
  ...exportProps
}: ChartExportCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className={[styles.card, className].filter(Boolean).join(" ")}>
      <div ref={containerRef} className={styles.cardContent}>
        {children}
      </div>
      <ChartExportBar
        targetRef={containerRef}
        className={barClassName}
        {...exportProps}
      />
    </div>
  );
}
