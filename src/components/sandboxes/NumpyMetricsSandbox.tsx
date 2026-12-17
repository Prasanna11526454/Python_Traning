import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';

interface MatrixRow {
  host: string;
  vals: number[];
}

const DEFAULT_ROWS: MatrixRow[] = [
  { host: 'web-01', vals: [62.0, 64.5, 68.0, 65.0] },
  { host: 'app-01', vals: [81.0, 84.5, 89.0, 86.0] },
  { host: 'db-01', vals: [91.0, 93.5, 96.0, 94.5] },
  { host: 'cache-01', vals: [74.0, 79.0, 85.5, 83.0] },
];

export function NumpyMetricsSandbox() {
  const [threshold, setThreshold] = useState(85);
  const [bufferBoost, setBufferBoost] = useState(5);
  const [axisMode, setAxisMode] = useState<'axis1' | 'axis0'>('axis1');
  const [selectedCol, setSelectedCol] = useState<number>(-1);

  const projectedMatrix = useMemo(
    () =>
      DEFAULT_ROWS.map((r) => ({
        host: r.host,
        vals: r.vals.map((v) => Math.min(100, Number((v + bufferBoost).toFixed(1)))),
      })),
    [bufferBoost]
  );

  const flatValues = useMemo(() => projectedMatrix.flatMap((r) => r.vals), [projectedMatrix]);
  const breachValues = useMemo(
    () => flatValues.filter((v) => v > threshold),
    [flatValues, threshold]
  );

  const p95 = useMemo(() => {
    const sorted = [...flatValues].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.floor(0.95 * (sorted.length - 1)));
    return sorted[idx];
  }, [flatValues]);

  const hourlyMeans = useMemo(() => {
    return [0, 1, 2, 3].map((col) => {
      const avg =
        projectedMatrix.reduce((sum, row) => sum + row.vals[col], 0) / projectedMatrix.length;
      return Number(avg.toFixed(1));
    });
  }, [projectedMatrix]);

  const serverMeans = useMemo(() => {
    return projectedMatrix.map((row) => ({
      host: row.host,
      mean: Number((row.vals.reduce((s, v) => s + v, 0) / row.vals.length).toFixed(1)),
    }));
  }, [projectedMatrix]);

  const slicedCol = useMemo(() => {
    const actualCol = selectedCol === -1 ? 3 : selectedCol;
    return projectedMatrix.map((r) => r.vals[actualCol]);
  }, [projectedMatrix, selectedCol]);

  const reset = () => {
    setThreshold(85);
    setBufferBoost(5);
    setAxisMode('axis1');
    setSelectedCol(-1);
  };

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            NumPy 2D Telemetry Matrix, Boolean Mask &amp; Broadcasting Simulator
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Explore simulated (4, 4) float64 server CPU metrics: broadcast safety buffers, slice columns, and evaluate threshold masks.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Controls */}
      <div className="gemini-card grid grid-cols-1 gap-4 rounded-2xl p-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Boolean Mask (<span className="font-mono font-semibold text-blue-700">cpu &gt; {threshold}%</span>)
          </label>
          <input
            type="range"
            min={65}
            max={98}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Broadcast Safety Buffer (<span className="font-mono font-semibold text-violet-700">+{bufferBoost}.0%</span>)
          </label>
          <input
            type="range"
            min={0}
            max={15}
            value={bufferBoost}
            onChange={(e) => setBufferBoost(Number(e.target.value))}
            className="mt-2 w-full accent-violet-600"
          />
        </div>

        <div>
          <div className="text-xs font-medium text-slate-700">Column Slice &amp; Axis Mode</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[0, 1, 2, -1].map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setSelectedCol(col)}
                className={`rounded-xl border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  selectedCol === col
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                [:, {col}]
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAxisMode((m) => (m === 'axis1' ? 'axis0' : 'axis1'))}
              className="rounded-xl border border-violet-200 bg-violet-50 px-2 py-1 font-mono text-[11px] font-semibold text-violet-700 hover:border-violet-300"
            >
              {axisMode === 'axis1' ? 'axis=1 (Servers)' : 'axis=0 (Hours)'}
            </button>
          </div>
        </div>
      </div>

      {/* Matrix + Outputs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card rounded-2xl p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-blue-700">
              ndarray Matrix (shape=(4, 4), dtype=float64)
            </span>
            <span className="text-slate-600 tabular-nums">
              P95: <strong className="text-slate-900">{p95}%</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Host</th>
                  {['08:00 [0]', '10:00 [1]', '12:00 [2]', '14:00 [-1]'].map((lbl, idx) => {
                    const activeCol = (selectedCol === -1 ? 3 : selectedCol) === idx;
                    return (
                      <th
                        key={lbl}
                        className={`px-2 py-2 ${activeCol ? 'text-blue-700' : ''}`}
                      >
                        {lbl}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {projectedMatrix.map((row) => (
                  <tr key={row.host}>
                    <td className="py-2 pr-3 font-semibold text-slate-900">{row.host}</td>
                    {row.vals.map((val, cIdx) => {
                      const isHot = val > threshold;
                      const isSliced = (selectedCol === -1 ? 3 : selectedCol) === cIdx;
                      return (
                        <td key={cIdx} className="px-1.5 py-1.5">
                          <motion.div
                            key={`${row.host}-${cIdx}-${val}`}
                            initial={{ opacity: 0.7 }}
                            animate={{ opacity: 1 }}
                            className={`rounded-xl border px-2 py-1 text-center ${
                              isHot
                                ? 'border-rose-300 bg-rose-50 font-bold text-rose-700'
                                : isSliced
                                ? 'border-blue-300 bg-blue-50 font-semibold text-blue-700'
                                : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
                            }`}
                          >
                            {val.toFixed(1)}
                          </motion.div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="gemini-card rounded-2xl p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-700">
              {axisMode === 'axis1' ? 'cpu.mean(axis=1) — Per Server' : 'cpu.mean(axis=0) — Per Timestamp'}
            </div>
            <div className="mt-2.5 space-y-1.5 font-mono text-xs tabular-nums">
              {axisMode === 'axis1'
                ? serverMeans.map((s) => (
                    <div
                      key={s.host}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5"
                    >
                      <span className="font-semibold text-blue-700">{s.host}</span>
                      <span className="font-semibold text-slate-900">{s.mean.toFixed(1)}%</span>
                    </div>
                  ))
                : hourlyMeans.map((m, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5"
                    >
                      <span className="font-semibold text-blue-700">Column [{i}]</span>
                      <span className="font-semibold text-slate-900">{m.toFixed(1)}%</span>
                    </div>
                  ))}
            </div>
          </div>

          <div className="gemini-card rounded-2xl p-4 font-mono text-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Computed Slice &amp; Mask Output
            </div>
            <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 leading-relaxed text-slate-900">
{`cpu[:, ${selectedCol}] -> [${slicedCol.map((n) => n.toFixed(1)).join(', ')}]
(cpu > ${threshold}).sum() -> ${breachValues.length} breaches
cpu[cpu > ${threshold}] -> [${breachValues.slice(0, 6).map((n) => n.toFixed(1)).join(', ')}${breachValues.length > 6 ? ', ...' : ''}]`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
