"use client";

import { useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { sql, SQLite } from "@codemirror/lang-sql";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { TABLAS_ESQUEMA } from "@/lib/sql-sandbox/datos/generador";

interface SqlEditorClientProps {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  fontSize?: number;
}

export default function SqlEditorClient({
  value,
  onChange,
  onRun,
  fontSize = 14,
}: SqlEditorClientProps) {
  const extensions = useMemo(() => {
    const schema: Record<string, string[]> = {};
    for (const tabla of TABLAS_ESQUEMA) {
      schema[tabla.name] = tabla.columns.map((c) => c.name);
    }

    const runKeymap = Prec.highest(
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            onRun();
            return true;
          },
        },
      ])
    );

    return [
      runKeymap,
      sql({
        dialect: SQLite,
        schema,
        upperCaseKeywords: true,
      }),
    ];
  }, [onRun]);

  return (
    <div
      className="overflow-hidden rounded-lg border border-line-strong bg-canvas font-mono"
      style={{ fontSize }}
    >
      <CodeMirror
        value={value}
        height="220px"
        theme="light"
        extensions={extensions}
        onChange={onChange}
        indentWithTab={false}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
        }}
        aria-label="Editor SQL interactivo"
      />
    </div>
  );
}
