/**
 * Ejecución de Python en el servidor: DESHABILITADA.
 *
 * Ejecutar código de usuarios dentro del proceso Node expone sus secretos: el
 * bloqueo por lista negra dentro de Pyodide es evadible. Para reactivarlo hay
 * que ejecutar en el navegador o en un sandbox externo sin credenciales.
 */

export interface PythonExecutionResult {
  success: boolean;
  output: any;
  stdout: string;
  stderr: string | null;
  durationMs: number;
}

export async function runPythonCode(
  _script: string,
  _context: Record<string, any> = {},
  _packages: string[] = []
): Promise<PythonExecutionResult> {
  return {
    success: false,
    output: null,
    stdout: "",
    stderr: "RuntimeError: la ejecución de Python en el servidor está deshabilitada.",
    durationMs: 0,
  };
}
