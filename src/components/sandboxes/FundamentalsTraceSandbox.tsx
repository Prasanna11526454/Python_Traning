import { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';

export function FundamentalsTraceSandbox() {
  const [serverName, setServerName] = useState('srv-prod-web01');
  const [cpuCores, setCpuCores] = useState(16);
  const [rawCpuInput, setRawCpuInput] = useState('91.8');
  const [isHealthy, setIsHealthy] = useState(true);
  const [hasIncident, setHasIncident] = useState(false);

  const parsedNum = Number(rawCpuInput.trim());
  const isCastValid = rawCpuInput.trim() !== '' && !Number.isNaN(parsedNum) && parsedNum >= 0 && parsedNum <= 100;
  const parsedCpu = isCastValid ? parsedNum : 0;
  const headroom = 100 - parsedCpu;
  const serverStatus = parsedCpu > 90 ? 'CRITICAL' : parsedCpu > 75 ? 'WARNING' : 'OK';

  const reset = () => {
    setServerName('srv-prod-web01');
    setCpuCores(16);
    setRawCpuInput('91.8');
    setIsHealthy(true);
    setHasIncident(false);
  };

  const bindings = [
    { name: 'server_name', pyType: 'str', value: `"${serverName}"` },
    { name: 'cpu_cores', pyType: 'int', value: String(cpuCores) },
    { name: 'raw_cpu_input', pyType: 'str', value: `"${rawCpuInput}"` },
    { name: 'parsed_cpu', pyType: isCastValid ? 'float' : 'ValueError', value: isCastValid ? parsedCpu.toFixed(1) : 'invalid str' },
    { name: 'headroom', pyType: 'float', value: isCastValid ? headroom.toFixed(1) : 'N/A' },
    { name: 'is_healthy', pyType: 'bool', value: isHealthy ? 'True' : 'False' },
    { name: 'last_incident', pyType: hasIncident ? 'str' : 'NoneType', value: hasIncident ? '"INC00491"' : 'None' },
  ];

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            IT Server Telemetry &amp; Type Conversion Explorer
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Inspect how Python tags str, int, float, bool, and NoneType values and converts raw string input with float().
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card space-y-4 rounded-2xl p-5 lg:col-span-6">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              server_name (<span className="font-mono font-semibold text-blue-700">str</span>)
            </label>
            <input
              type="text"
              value={serverName}
              onChange={(e) => setServerName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              raw_cpu_input (<span className="font-mono font-semibold text-blue-700">str -&gt; float()</span>)
            </label>
            <input
              type="text"
              value={rawCpuInput}
              onChange={(e) => setRawCpuInput(e.target.value)}
              placeholder="e.g. 91.8"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              cpu_cores (<span className="font-mono font-semibold text-blue-700">int</span>):{' '}
              <strong className="font-mono tabular-nums text-slate-900">{cpuCores}</strong>
            </label>
            <input
              type="range"
              min={2}
              max={64}
              step={2}
              value={cpuCores}
              onChange={(e) => setCpuCores(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={isHealthy}
                onChange={(e) => setIsHealthy(e.target.checked)}
                className="accent-blue-600"
              />
              <span>is_healthy (bool)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={hasIncident}
                onChange={(e) => setHasIncident(e.target.checked)}
                className="accent-blue-600"
              />
              <span>Attach Incident ID (vs. None)</span>
            </label>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="gemini-card rounded-2xl p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-700">
              Live Memory Bindings &amp; Runtime Types
            </div>
            <div className="mt-2.5 space-y-1.5">
              {bindings.map((b) => (
                <motion.div
                  key={`${b.name}-${b.value}`}
                  initial={{ opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#F1F5F9] px-3 py-1.5 font-mono text-xs"
                >
                  <span className="font-semibold text-blue-700">{b.name}</span>
                  <span className="text-slate-500">type: {b.pyType}</span>
                  <span
                    className={`truncate font-semibold tabular-nums ${
                      b.pyType === 'ValueError' ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {b.value}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="gemini-card rounded-2xl p-4 font-mono text-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Computed Output (stdout)
            </div>
            <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 leading-relaxed text-slate-900">
              {isCastValid
                ? `${serverName || '(empty)'} [${cpuCores} cores]: CPU=${parsedCpu.toFixed(1)}% | Headroom=${headroom.toFixed(1)}% | Status=${serverStatus} | Incident=${hasIncident ? 'INC00491' : 'None'}`
                : `ValueError: could not convert string to float: '${rawCpuInput}'`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
