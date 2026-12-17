import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, Filter, Layers, Table2 } from 'lucide-react';

interface ServerRow {
  RowID: number;
  Hostname: string;
  Environment: 'Prod' | 'Staging' | 'Dev';
  Raw_CPU: number | null;
  Mem_Pct: number;
  Status: 'Running' | 'Stopped';
  Snapshot: 'stale' | 'latest';
}

const RAW_SERVER_SNAPSHOTS: ServerRow[] = [
  { RowID: 1, Hostname: 'srv-web-01', Environment: 'Prod', Raw_CPU: 71.0, Mem_Pct: 68.0, Status: 'Running', Snapshot: 'stale' },
  { RowID: 2, Hostname: 'srv-web-01', Environment: 'Prod', Raw_CPU: 86.5, Mem_Pct: 74.0, Status: 'Running', Snapshot: 'latest' },
  { RowID: 3, Hostname: 'srv-db-01', Environment: 'Prod', Raw_CPU: 94.2, Mem_Pct: 91.5, Status: 'Running', Snapshot: 'latest' },
  { RowID: 4, Hostname: 'srv-api-02', Environment: 'Prod', Raw_CPU: null, Mem_Pct: 82.0, Status: 'Running', Snapshot: 'latest' },
  { RowID: 5, Hostname: 'stg-app-01', Environment: 'Staging', Raw_CPU: 81.4, Mem_Pct: 84.5, Status: 'Running', Snapshot: 'latest' },
  { RowID: 6, Hostname: 'stg-cache-01', Environment: 'Staging', Raw_CPU: null, Mem_Pct: 51.0, Status: 'Running', Snapshot: 'latest' },
  { RowID: 7, Hostname: 'dev-worker-01', Environment: 'Dev', Raw_CPU: 24.0, Mem_Pct: 38.0, Status: 'Running', Snapshot: 'latest' },
  { RowID: 8, Hostname: 'srv-batch-01', Environment: 'Prod', Raw_CPU: 0.0, Mem_Pct: 12.0, Status: 'Stopped', Snapshot: 'latest' },
];

export function PandasExcelSandbox() {
  const [dedupEnabled, setDedupEnabled] = useState(true);
  const [fillnaMode, setFillnaMode] = useState<'raw' | 'median'>('median');
  const [highCpuOnly, setHighCpuOnly] = useState(false);
  const [envFilter, setEnvFilter] = useState<string>('ALL');
  const [sortByCpuDesc, setSortByCpuDesc] = useState(true);

  const cleanedRows = useMemo(() => {
    const base = dedupEnabled
      ? RAW_SERVER_SNAPSHOTS.filter((r) => r.Snapshot === 'latest')
      : RAW_SERVER_SNAPSHOTS;

    const validCpus = base
      .map((r) => r.Raw_CPU)
      .filter((v): v is number => v !== null)
      .sort((a, b) => a - b);
    const mid = Math.floor(validCpus.length / 2);
    const medianCpu =
      validCpus.length === 0
        ? 0
        : validCpus.length % 2 === 1
        ? validCpus[mid]
        : (validCpus[mid - 1] + validCpus[mid]) / 2;

    return base
      .map((r) => {
        const cpu = r.Raw_CPU === null ? (fillnaMode === 'median' ? medianCpu : null) : r.Raw_CPU;
        const alertTier =
          cpu === null ? 'Unknown (NaN)' : cpu >= 90 ? 'Critical' : cpu > 80 ? 'High CPU' : 'Healthy';
        return { ...r, CPU_Pct: cpu, Alert_Tier: alertTier };
      })
      .filter((r) => envFilter === 'ALL' || r.Environment === envFilter)
      .filter((r) => (!highCpuOnly ? true : r.CPU_Pct !== null && r.CPU_Pct > 80))
      .sort((a, b) => {
        if (!sortByCpuDesc) return a.RowID - b.RowID;
        return (b.CPU_Pct ?? -1) - (a.CPU_Pct ?? -1);
      });
  }, [dedupEnabled, fillnaMode, highCpuOnly, envFilter, sortByCpuDesc]);

  const envGroupSummary = useMemo(() => {
    const groups: Record<string, { servers: number; cpuSum: number; cpuCount: number; maxMem: number }> = {};
    for (const row of cleanedRows) {
      if (!groups[row.Environment]) {
        groups[row.Environment] = { servers: 0, cpuSum: 0, cpuCount: 0, maxMem: 0 };
      }
      groups[row.Environment].servers += 1;
      if (row.CPU_Pct !== null) {
        groups[row.Environment].cpuSum += row.CPU_Pct;
        groups[row.Environment].cpuCount += 1;
      }
      groups[row.Environment].maxMem = Math.max(groups[row.Environment].maxMem, row.Mem_Pct);
    }
    return Object.entries(groups).map(([env, g]) => ({
      Environment: env,
      Servers: g.servers,
      Avg_CPU: g.cpuCount > 0 ? (g.cpuSum / g.cpuCount).toFixed(1) : 'NaN',
      Max_Mem: g.maxMem.toFixed(1),
    }));
  }, [cleanedRows]);

  const nanCount = cleanedRows.filter((r) => r.CPU_Pct === null).length;

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            Interactive Pandas IT Operations Table &amp; GroupBy Explorer
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Step through <span className="font-mono font-semibold text-slate-900">drop_duplicates(keep=&quot;last&quot;)</span>,{' '}
            <span className="font-mono font-semibold text-slate-900">fillna(median)</span>, high-CPU filtering (&gt;80%), and live{' '}
            <span className="font-mono font-semibold text-emerald-700">.groupby(&quot;Environment&quot;).agg(...)</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDedupEnabled((p) => !p)}
            className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              dedupEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            keep=&quot;last&quot;: {dedupEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setFillnaMode((p) => (p === 'median' ? 'raw' : 'median'))}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              fillnaMode === 'median'
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>NaN: {fillnaMode === 'median' ? 'fillna(median)' : 'Raw NaNs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHighCpuOnly((p) => !p)}
            className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              highCpuOnly
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            CPU &gt; 80%: {highCpuOnly ? 'ON' : 'ALL'}
          </button>

          <button
            type="button"
            onClick={() => setSortByCpuDesc((p) => !p)}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>{sortByCpuDesc ? 'Sorted CPU ↓' : 'Row Order'}</span>
          </button>
        </div>
      </div>

      {/* Environment Filter Strip */}
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-blue-600" />
          <span className="text-xs font-semibold text-slate-700">Environment:</span>
          {['ALL', 'Prod', 'Staging', 'Dev'].map((env) => (
            <button
              key={env}
              type="button"
              onClick={() => setEnvFilter(env)}
              className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors ${
                envFilter === env
                  ? 'gemini-gradient-bg text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              {env}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
          <span className="font-semibold text-blue-700">df.shape = ({cleanedRows.length}, 6)</span>
          <span className={`font-semibold ${nanCount > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
            isnull().sum() = {nanCount}
          </span>
        </div>
      </div>

      {/* Main Table + Live GroupBy Aggregation */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card overflow-hidden rounded-2xl lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead className="bg-slate-100/90 text-slate-700">
                <tr>
                  <th className="px-3 py-2.5">Hostname</th>
                  <th className="px-3 py-2.5">Environment</th>
                  <th className="px-3 py-2.5">CPU_Pct</th>
                  <th className="px-3 py-2.5">Mem_Pct</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">np.select() Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {cleanedRows.map((row) => (
                  <motion.tr
                    key={row.RowID}
                    initial={{ opacity: 0.6 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.14 }}
                    className="hover:bg-blue-50/40"
                  >
                    <td className="px-3 py-2 font-semibold text-slate-900">{row.Hostname}</td>
                    <td className="px-3 py-2 text-slate-600">{row.Environment}</td>
                    <td className={`px-3 py-2 font-semibold ${row.CPU_Pct === null ? 'text-rose-700' : 'text-blue-700'}`}>
                      {row.CPU_Pct === null ? 'NaN' : `${row.CPU_Pct.toFixed(1)}%`}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{row.Mem_Pct.toFixed(1)}%</td>
                    <td className={`px-3 py-2 font-semibold ${row.Status === 'Stopped' ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {row.Status}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`font-semibold ${
                          row.Alert_Tier === 'Critical'
                            ? 'text-rose-700'
                            : row.Alert_Tier === 'High CPU'
                            ? 'text-amber-700'
                            : row.Alert_Tier.includes('NaN')
                            ? 'text-slate-500'
                            : 'text-emerald-700'
                        }`}
                      >
                        {row.Alert_Tier}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-700">
            <Table2 className="h-4 w-4" />
            <span>df.groupby(&quot;Environment&quot;).agg(...)</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Updates immediately as you filter rows or fill missing NaNs.
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-2.5 py-2">Environment</th>
                  <th className="px-2.5 py-2">Servers</th>
                  <th className="px-2.5 py-2">Avg_CPU</th>
                  <th className="px-2.5 py-2">Max_Mem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {envGroupSummary.map((g) => (
                  <tr key={g.Environment}>
                    <td className="px-2.5 py-2 font-semibold text-slate-900">{g.Environment}</td>
                    <td className="px-2.5 py-2 font-semibold text-blue-700">{g.Servers}</td>
                    <td className="px-2.5 py-2 font-semibold text-emerald-700">{g.Avg_CPU}%</td>
                    <td className="px-2.5 py-2 font-semibold text-amber-700">{g.Max_Mem}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
