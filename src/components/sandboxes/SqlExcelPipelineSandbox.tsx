import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Database, FileSpreadsheet, Play, RotateCcw, ShieldCheck } from 'lucide-react';

interface DbServerRecord {
  server_id: number;
  hostname: string;
  env: 'Prod' | 'Staging' | 'Dev';
  cpu_pct: number;
  monthly_cost: number;
}

const INITIAL_DB_ROWS: DbServerRecord[] = [
  { server_id: 1, hostname: 'srv-web-01', env: 'Prod', cpu_pct: 86.5, monthly_cost: 420 },
  { server_id: 2, hostname: 'srv-db-01', env: 'Prod', cpu_pct: 93.2, monthly_cost: 780 },
  { server_id: 3, hostname: 'stg-app-01', env: 'Staging', cpu_pct: 44.0, monthly_cost: 210 },
];

type CrudAction = 'INSERT' | 'UPDATE' | 'DELETE';

export function SqlExcelPipelineSandbox() {
  const [rows, setRows] = useState<DbServerRecord[]>(INITIAL_DB_ROWS);
  const [action, setAction] = useState<CrudAction>('INSERT');
  const [hostnameInput, setHostnameInput] = useState('srv-api-02');
  const [envInput, setEnvInput] = useState<'Prod' | 'Staging' | 'Dev'>('Prod');
  const [cpuInput, setCpuInput] = useState('88.0');
  const [costInput, setCostInput] = useState('540');
  const [activeSheet, setActiveSheet] = useState<'All_Servers' | 'Env_Summary' | 'High_CPU_Alerts'>('All_Servers');
  const [lastSqlLog, setLastSqlLog] = useState<string>(
    'SELECT server_id, hostname, env, cpu_pct, monthly_cost FROM servers  -->  pd.read_sql_query() loaded 3 rows'
  );

  const executeCrud = () => {
    const cleanHost = hostnameInput.trim() || 'srv-new-01';
    const cpu = Math.max(0, Math.min(100, Number(cpuInput) || 0));
    const cost = Math.max(0, Number(costInput) || 0);

    if (action === 'INSERT') {
      if (rows.some((r) => r.hostname === cleanHost)) {
        setLastSqlLog(`sqlite3.IntegrityError: UNIQUE constraint failed: servers.hostname ('${cleanHost}')`);
        return;
      }
      const nextId = rows.reduce((m, r) => Math.max(m, r.server_id), 0) + 1;
      setRows((prev) => [...prev, { server_id: nextId, hostname: cleanHost, env: envInput, cpu_pct: cpu, monthly_cost: cost }]);
      setLastSqlLog(
        `cur.execute("INSERT INTO servers (hostname, env, cpu_pct, monthly_cost) VALUES (?, ?, ?, ?)", ("${cleanHost}", "${envInput}", ${cpu}, ${cost})) -> conn.commit()`
      );
      return;
    }

    if (action === 'UPDATE') {
      const exists = rows.some((r) => r.hostname === cleanHost);
      if (!exists) {
        setLastSqlLog(`UPDATE matched 0 rows for hostname = ? ('${cleanHost}')`);
        return;
      }
      setRows((prev) => prev.map((r) => (r.hostname === cleanHost ? { ...r, cpu_pct: cpu } : r)));
      setLastSqlLog(
        `cur.execute("UPDATE servers SET cpu_pct = ? WHERE hostname = ?", (${cpu}, "${cleanHost}")) -> conn.commit()`
      );
      return;
    }

    const exists = rows.some((r) => r.hostname === cleanHost);
    if (!exists) {
      setLastSqlLog(`DELETE matched 0 rows for hostname = ? ('${cleanHost}')`);
      return;
    }
    setRows((prev) => prev.filter((r) => r.hostname !== cleanHost));
    setLastSqlLog(`cur.execute("DELETE FROM servers WHERE hostname = ?", ("${cleanHost}",)) -> conn.commit()`);
  };

  const resetDb = () => {
    setRows(INITIAL_DB_ROWS);
    setHostnameInput('srv-api-02');
    setCpuInput('88.0');
    setLastSqlLog('Reset SQLite servers table to 3 initial rows -> pd.read_sql_query() synced.');
  };

  const envSummary = useMemo(() => {
    const map: Record<string, { servers: number; cpuSum: number; costSum: number }> = {};
    for (const r of rows) {
      if (!map[r.env]) map[r.env] = { servers: 0, cpuSum: 0, costSum: 0 };
      map[r.env].servers += 1;
      map[r.env].cpuSum += r.cpu_pct;
      map[r.env].costSum += r.monthly_cost;
    }
    return Object.entries(map).map(([env, v]) => ({
      Environment: env,
      Servers: v.servers,
      Avg_CPU: `${(v.cpuSum / v.servers).toFixed(1)}%`,
      Total_Cost: `$${v.costSum.toFixed(2)}`,
    }));
  }, [rows]);

  const highCpuRows = useMemo(() => rows.filter((r) => r.cpu_pct > 80), [rows]);

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            SQLite Parameterized CRUD &amp; Pandas-to-Excel Pipeline Simulator
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Run injection-safe <span className="font-mono font-semibold text-blue-700">?</span> queries, stream results via{' '}
            <span className="font-mono font-semibold text-slate-900">pd.read_sql_query()</span>, and preview the multi-tab{' '}
            <span className="font-mono font-semibold text-emerald-700">.xlsx</span> report.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDb}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset DB</span>
        </button>
      </div>

      {/* Parameterized Query Runner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            <span>1. Parameterized SQLite Query (?)</span>
          </div>

          <div className="flex gap-1.5">
            {(['INSERT', 'UPDATE', 'DELETE'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => {
                  setAction(op);
                  if (op === 'UPDATE') setHostnameInput('srv-web-01');
                  if (op === 'DELETE') setHostnameInput('stg-app-01');
                }}
                className={`flex-1 rounded-xl px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  action === op
                    ? 'gemini-gradient-bg text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">hostname (?)</label>
              <input
                type="text"
                value={hostnameInput}
                onChange={(e) => setHostnameInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {action === 'INSERT' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500">env (?)</label>
                <select
                  value={envInput}
                  onChange={(e) => setEnvInput(e.target.value as 'Prod' | 'Staging' | 'Dev')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Prod">Prod</option>
                  <option value="Staging">Staging</option>
                  <option value="Dev">Dev</option>
                </select>
              </div>
            )}

            {action !== 'DELETE' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500">cpu_pct (?)</label>
                <input
                  type="number"
                  value={cpuInput}
                  onChange={(e) => setCpuInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}

            {action === 'INSERT' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500">monthly_cost (?)</label>
                <input
                  type="number"
                  value={costInput}
                  onChange={(e) => setCostInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={executeCrud}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Execute &amp; Refresh Pandas Excel Preview</span>
          </button>

          <div className="rounded-xl border border-slate-200 bg-[#F1F5F9] p-2.5 font-mono text-[11px] text-slate-800">
            {lastSqlLog}
          </div>
        </div>

        {/* Live Excel Multi-Tab Preview */}
        <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-blue-700">
              <FileSpreadsheet className="h-4 w-4" />
              <span>2. Styled_IT_Ops_Report.xlsx Preview</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500">
              <Database className="h-3.5 w-3.5" />
              <span>{rows.length} SQL rows loaded</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All_Servers', 'Env_Summary', 'High_CPU_Alerts'] as const).map((sheet) => (
              <button
                key={sheet}
                type="button"
                onClick={() => setActiveSheet(sheet)}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeSheet === sheet
                    ? 'bg-[#1F4E78] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {sheet}
              </button>
            ))}
          </div>

          <motion.div
            key={`${activeSheet}-${rows.length}-${lastSqlLog}`}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="overflow-x-auto rounded-xl border border-slate-200 bg-white"
          >
            {activeSheet === 'All_Servers' && (
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead className="bg-[#1F4E78] text-white">
                  <tr>
                    <th className="px-3 py-2">server_id</th>
                    <th className="px-3 py-2">hostname</th>
                    <th className="px-3 py-2">env</th>
                    <th className="px-3 py-2">cpu_pct</th>
                    <th className="px-3 py-2">monthly_cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {rows.map((r) => (
                    <tr key={r.server_id} className="hover:bg-blue-50/40">
                      <td className="px-3 py-2 text-slate-500">{r.server_id}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{r.hostname}</td>
                      <td className="px-3 py-2 text-slate-600">{r.env}</td>
                      <td className={`px-3 py-2 font-semibold ${r.cpu_pct > 80 ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {r.cpu_pct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 font-medium text-blue-700">${r.monthly_cost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeSheet === 'Env_Summary' && (
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead className="bg-[#1F4E78] text-white">
                  <tr>
                    <th className="px-3 py-2">Environment</th>
                    <th className="px-3 py-2">Servers</th>
                    <th className="px-3 py-2">Avg_CPU</th>
                    <th className="px-3 py-2">Total_Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {envSummary.map((s) => (
                    <tr key={s.Environment}>
                      <td className="px-3 py-2 font-semibold text-slate-900">{s.Environment}</td>
                      <td className="px-3 py-2 font-semibold text-blue-700">{s.Servers}</td>
                      <td className="px-3 py-2 font-semibold text-emerald-700">{s.Avg_CPU}</td>
                      <td className="px-3 py-2 font-semibold text-amber-700">{s.Total_Cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeSheet === 'High_CPU_Alerts' && (
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead className="bg-[#1F4E78] text-white">
                  <tr>
                    <th className="px-3 py-2">hostname</th>
                    <th className="px-3 py-2">env</th>
                    <th className="px-3 py-2">cpu_pct</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {highCpuRows.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-3 py-4 text-center text-slate-500">
                        No servers above 80% CPU threshold.
                      </td>
                    </tr>
                  ) : (
                    highCpuRows.map((r) => (
                      <tr key={r.server_id}>
                        <td className="px-3 py-2 font-semibold text-slate-900">{r.hostname}</td>
                        <td className="px-3 py-2 text-slate-600">{r.env}</td>
                        <td className="px-3 py-2 font-bold text-rose-700">{r.cpu_pct.toFixed(1)}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
