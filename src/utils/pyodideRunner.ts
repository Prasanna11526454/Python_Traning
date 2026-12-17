import type { PyodideTraceFrame } from '@/src/utils/livePythonTracer';

export interface PyodideVariableInfo {
  value: string;
  type: string;
}

export interface PyodideExecutionResult {
  status: 'success' | 'error' | 'server-only';
  stdout: string;
  stderr: string;
  variables: Record<string, string>;
  variableDetails?: Record<string, PyodideVariableInfo>;
  serverOnlyPackages?: string[];
  durationMs: number;
  traceFrames?: PyodideTraceFrame[];
  traceTruncated?: boolean;
  errorLine?: number;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackage: (names: string | string[]) => Promise<void>;
  globals: {
    get: (name: string) => unknown;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_VERSION = '0.27.2';
const PYODIDE_CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

const SERVER_ONLY_LIBS = [
  'flask',
  'pyodbc',
  'mysql',
  'openpyxl',
  'seaborn',
  'requests',
];

let pyodidePromise: Promise<PyodideInstance> | null = null;

export function detectServerOnlyLibraries(code: string): string[] {
  const found = new Set<string>();
  const lines = code.split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('#')) continue;
    for (const lib of SERVER_ONLY_LIBS) {
      const importRegex = new RegExp(`^(import\\s+${lib}|from\\s+${lib}(\\.|\\s))`);
      if (importRegex.test(line)) {
        found.add(lib);
      }
    }
  }
  return Array.from(found);
}

function detectPyodidePackages(code: string): string[] {
  const pkgs: string[] = [];
  if (/\b(import\s+numpy|from\s+numpy)\b/.test(code)) pkgs.push('numpy');
  if (/\b(import\s+pandas|from\s+pandas)\b/.test(code)) pkgs.push('pandas');
  if (/\b(import\s+matplotlib|from\s+matplotlib)\b/.test(code)) pkgs.push('matplotlib');
  return pkgs;
}

async function getPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>('script[data-pyodide="true"]');
        if (existing) {
          existing.addEventListener('load', () => resolve(), { once: true });
          existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide runtime')), { once: true });
          return;
        }
        const script = document.createElement('script');
        script.src = `${PYODIDE_CDN_BASE}pyodide.js`;
        script.async = true;
        script.dataset.pyodide = 'true';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Could not load browser Python runtime (Pyodide CDN unreachable).'));
        document.head.appendChild(script);
      });
    }

    if (!window.loadPyodide) {
      throw new Error('Pyodide initializer missing after script load.');
    }
    return window.loadPyodide({ indexURL: PYODIDE_CDN_BASE });
  })();

  try {
    return await pyodidePromise;
  } catch (err) {
    pyodidePromise = null;
    throw err;
  }
}

export async function executePythonInBrowser(code: string): Promise<PyodideExecutionResult> {
  const startedAt = performance.now();
  const serverOnly = detectServerOnlyLibraries(code);
  if (serverOnly.length > 0) {
    return {
      status: 'server-only',
      stdout: '',
      stderr: '',
      variables: {},
      variableDetails: {},
      serverOnlyPackages: serverOnly,
      durationMs: Math.round(performance.now() - startedAt),
    };
  }

  try {
    const pyodide = await getPyodide();
    const neededPackages = detectPyodidePackages(code);
    if (neededPackages.length > 0) {
      await pyodide.loadPackage(neededPackages);
    }

    const wrapped = `
import io, sys, json, traceback

_pw_stdout = io.StringIO()
_pw_stderr = io.StringIO()
_pw_orig_out, _pw_orig_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _pw_stdout, _pw_stderr
_pw_ns = {"__name__": "__main__"}
_pw_error = ""
_pw_error_line = None
_pw_trace = []
_pw_truncated = False

def _pw_snap(ns_dict):
    out = {}
    for _k, _v in list(ns_dict.items()):
        if _k.startswith("_") or callable(_v) or isinstance(_v, type(sys)):
            continue
        try:
            _r = repr(_v)
            if len(_r) > 64:
                _r = _r[:61] + "..."
            out[_k] = {"value": _r, "type": type(_v).__name__}
        except Exception:
            pass
    return dict(list(out.items())[:14])

def _pw_tracer(frame, event, arg):
    global _pw_truncated
    if frame.f_code.co_filename != "<pw_user>":
        return None
    if len(_pw_trace) >= 140:
        _pw_truncated = True
        return None
    if event in ("line", "exception"):
        _merged = dict(_pw_ns)
        _merged.update(frame.f_locals)
        _pw_trace.append({
            "line": frame.f_lineno,
            "event": event,
            "variables": _pw_snap(_merged),
            "stdout": _pw_stdout.getvalue(),
        })
    return _pw_tracer

try:
    _pw_compiled = compile(${JSON.stringify(code)}, "<pw_user>", "exec")
    sys.settrace(_pw_tracer)
    exec(_pw_compiled, _pw_ns)
except SyntaxError as _se:
    _pw_error_line = _se.lineno
    _pw_error = traceback.format_exc()
except Exception:
    _tb = sys.exc_info()[2]
    while _tb is not None:
        if _tb.tb_frame.f_code.co_filename == "<pw_user>":
            _pw_error_line = _tb.tb_lineno
        _tb = _tb.tb_next
    _pw_error = traceback.format_exc()
finally:
    sys.settrace(None)
    sys.stdout, sys.stderr = _pw_orig_out, _pw_orig_err

_pw_vars = {}
_pw_details = {}
for _k, _v in _pw_ns.items():
    if _k.startswith("_") or callable(_v) or isinstance(_v, type(sys)):
        continue
    try:
        _r = repr(_v)
        if len(_r) > 85:
            _r = _r[:82] + "..."
        _t = type(_v).__name__
        _pw_vars[_k] = f"{_r} ({_t})"
        _pw_details[_k] = {"value": _r, "type": _t}
    except Exception:
        pass

json.dumps({
    "stdout": _pw_stdout.getvalue(),
    "stderr": _pw_stderr.getvalue() + _pw_error,
    "variables": dict(list(_pw_vars.items())[:15]),
    "variableDetails": dict(list(_pw_details.items())[:15]),
    "traceFrames": _pw_trace,
    "traceTruncated": _pw_truncated,
    "errorLine": _pw_error_line,
})
`;

    const rawResult = (await pyodide.runPythonAsync(wrapped)) as string;
    const parsed = JSON.parse(rawResult) as {
      stdout: string;
      stderr: string;
      variables: Record<string, string>;
      variableDetails?: Record<string, PyodideVariableInfo>;
      traceFrames?: PyodideTraceFrame[];
      traceTruncated?: boolean;
      errorLine?: number | null;
    };

    return {
      status: parsed.stderr ? 'error' : 'success',
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      variables: parsed.variables,
      variableDetails: parsed.variableDetails || {},
      durationMs: Math.round(performance.now() - startedAt),
      traceFrames: parsed.traceFrames,
      traceTruncated: parsed.traceTruncated,
      errorLine: parsed.errorLine ?? undefined,
    };
  } catch (err) {
    return {
      status: 'error',
      stdout: '',
      stderr: err instanceof Error ? err.message : String(err),
      variables: {},
      durationMs: Math.round(performance.now() - startedAt),
    };
  }
}
