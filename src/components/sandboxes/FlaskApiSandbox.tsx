import { useState } from 'react';
import { motion } from 'motion/react';
import { Send } from 'lucide-react';

interface PresetRequest {
  id: string;
  label: string;
  method: 'GET' | 'POST';
  path: string;
  body?: string;
}

const PRESETS: PresetRequest[] = [
  { id: 'health', label: 'GET /api/v1/health', method: 'GET', path: '/api/v1/health' },
  { id: 'srv-db', label: 'GET /servers/db-01', method: 'GET', path: '/api/v1/servers/db-01' },
  { id: 'srv-404', label: 'GET /servers/ghost-01 (404)', method: 'GET', path: '/api/v1/servers/ghost-01' },
  {
    id: 'webhook-ok',
    label: 'POST /webhook/alert (201)',
    method: 'POST',
    path: '/api/v1/webhook/alert',
    body: JSON.stringify({ host: 'db-01', cpu: 94.5 }, null, 2),
  },
  {
    id: 'webhook-bad',
    label: 'POST /webhook/alert (400)',
    method: 'POST',
    path: '/api/v1/webhook/alert',
    body: JSON.stringify({ host: 'web-01' }, null, 2),
  },
];

const SERVER_MAP: Record<string, { env: string; cpu: number; status: string }> = {
  'web-01': { env: 'Prod', cpu: 64.2, status: 'Running' },
  'db-01': { env: 'Prod', cpu: 93.8, status: 'Running' },
  'app-01': { env: 'Staging', cpu: 71.0, status: 'Running' },
};

export function FlaskApiSandbox() {
  const [method, setMethod] = useState<'GET' | 'POST'>('POST');
  const [path, setPath] = useState('/api/v1/webhook/alert');
  const [bodyText, setBodyText] = useState(JSON.stringify({ host: 'db-01', cpu: 94.5 }, null, 2));
  const [incidentCount, setIncidentCount] = useState(0);
  const [response, setResponse] = useState<{ status: number; json: string; routeNote: string }>({
    status: 201,
    json: JSON.stringify({ ticket_id: 'INC-1001', host: 'db-01', cpu: 94.5, priority: 'P1' }, null, 2),
    routeNote: 'Matched @app.route("/api/v1/webhook/alert", methods=["POST"]) -> Validated JSON -> Returned 201 Created',
  });

  const executeRequest = (reqMethod = method, reqPath = path, reqBody = bodyText) => {
    const cleanPath = reqPath.trim();
    if (reqMethod === 'GET' && cleanPath === '/api/v1/health') {
      setResponse({
        status: 200,
        json: JSON.stringify({ service: 'it-ops-api', status: 'ok', simulated: true }, null, 2),
        routeNote: 'Client -> GET /api/v1/health -> health_check() -> 200 OK',
      });
      return;
    }

    if (reqMethod === 'GET' && cleanPath.startsWith('/api/v1/servers/')) {
      const host = cleanPath.replace('/api/v1/servers/', '').trim();
      const found = SERVER_MAP[host];
      if (!found) {
        setResponse({
          status: 404,
          json: JSON.stringify({ error: `Server '${host}' not found` }, null, 2),
          routeNote: `Client -> GET ${cleanPath} -> SERVERS.get("${host}") -> None -> 404 Not Found`,
        });
      } else {
        setResponse({
          status: 200,
          json: JSON.stringify({ hostname: host, ...found }, null, 2),
          routeNote: `Client -> GET ${cleanPath} -> SERVERS.get("${host}") -> 200 OK`,
        });
      }
      return;
    }

    if (reqMethod === 'POST' && cleanPath === '/api/v1/webhook/alert') {
      try {
        const parsed = JSON.parse(reqBody || '{}') as Record<string, unknown>;
        if (!parsed.host || parsed.cpu === undefined) {
          setResponse({
            status: 400,
            json: JSON.stringify({ error: "Both 'host' and 'cpu' are required" }, null, 2),
            routeNote: 'Client -> POST /webhook/alert -> Guard clause failed -> 400 Bad Request',
          });
          return;
        }
        const cpuNum = Number(parsed.cpu);
        if (Number.isNaN(cpuNum)) {
          setResponse({
            status: 400,
            json: JSON.stringify({ error: "'cpu' must be numeric" }, null, 2),
            routeNote: 'Client -> POST /webhook/alert -> Numeric parse failed -> 400 Bad Request',
          });
          return;
        }
        const nextNum = incidentCount + 1;
        setIncidentCount(nextNum);
        const priority = cpuNum >= 90 ? 'P1' : cpuNum >= 75 ? 'P2' : 'P3';
        setResponse({
          status: 201,
          json: JSON.stringify(
            {
              ticket_id: `INC-${1000 + nextNum}`,
              host: String(parsed.host),
              cpu: cpuNum,
              priority,
            },
            null,
            2
          ),
          routeNote: `Client -> POST /webhook/alert -> Classified ${priority} -> 201 Created`,
        });
      } catch {
        setResponse({
          status: 400,
          json: JSON.stringify({ error: 'Malformed JSON body' }, null, 2),
          routeNote: 'Client -> POST /webhook/alert -> JSONDecodeError -> 400 Bad Request',
        });
      }
      return;
    }

    setResponse({
      status: 404,
      json: JSON.stringify({ error: `No Flask route registered for ${reqMethod} ${cleanPath}` }, null, 2),
      routeNote: 'Werkzeug URL router returned 404 Not Found',
    });
  };

  const statusColor =
    response.status < 300
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : response.status < 500
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-rose-200 bg-rose-50 text-rose-700';

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            Flask REST API &amp; Webhook Simulator
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Send simulated HTTP GET/POST requests to inspect route matching, JSON validation, and 200/201/400/404 status codes.
          </p>
        </div>
        <span className="font-mono text-[11px] font-semibold text-amber-700">
          Simulated WSGI Route Engine
        </span>
      </div>

      {/* Preset Chips */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setMethod(p.method);
              setPath(p.path);
              const nextBody = p.body || '';
              setBodyText(nextBody);
              executeRequest(p.method, p.path, nextBody);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-[11px] font-medium text-slate-700 shadow-xs transition-colors hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-6">
          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as 'GET' | 'POST')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-blue-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <input
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => executeRequest()}
              className="gemini-gradient-bg flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>

          {method === 'POST' && (
            <div>
              <label className="block font-mono text-[11px] text-slate-500">
                JSON Request Body
              </label>
              <textarea
                rows={5}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 font-mono text-[11px] text-slate-700">
            <div className="font-semibold text-blue-700">Execution Trace:</div>
            <div className="mt-1">{response.routeNote}</div>
          </div>
        </div>

        <div className="gemini-card rounded-2xl p-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              HTTP JSON Response
            </span>
            <span className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold ${statusColor}`}>
              HTTP {response.status}
            </span>
          </div>
          <motion.pre
            key={response.json + response.status}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 font-mono text-xs leading-relaxed text-slate-900"
          >
            {response.json}
          </motion.pre>
        </div>
      </div>
    </div>
  );
}
