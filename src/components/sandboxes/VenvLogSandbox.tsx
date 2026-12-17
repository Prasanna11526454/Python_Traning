import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Play, RotateCcw, Terminal } from 'lucide-react';

const DEFAULT_LOGS = `web-01 | 94.2 | UP
db-01 | 81.0 | UP
bad_line_corrupt
web-01 | 96.0 | UP
app-02 | 48.5 | UP`;

export function VenvLogSandbox() {
  const [tab, setTab] = useState<'venv' | 'parser'>('venv');
  const [venvCreated, setVenvCreated] = useState(false);
  const [venvActive, setVenvActive] = useState(false);
  const [installedPkgs, setInstalledPkgs] = useState<Record<string, string>>({});
  const [cliOutput, setCliOutput] = useState<string[]>([
    '$ which python',
    '/usr/bin/python3 (System Python — isolated packages empty)',
  ]);

  const [rawLogText, setRawLogText] = useState(DEFAULT_LOGS);

  const runCliStep = (cmd: 'create' | 'activate' | 'install' | 'show' | 'freeze' | 'deactivate') => {
    if (cmd === 'create') {
      setVenvCreated(true);
      setCliOutput(['$ python -m venv venv', 'Created isolated ./venv folder with clean pip.']);
    } else if (cmd === 'activate') {
      if (!venvCreated) setVenvCreated(true);
      setVenvActive(true);
      setCliOutput([
        '$ source venv/bin/activate',
        '(venv) PATH now points to ./venv/bin/python',
      ]);
    } else if (cmd === 'install') {
      if (!venvCreated) setVenvCreated(true);
      if (!venvActive) setVenvActive(true);
      setInstalledPkgs({ pandas: '2.2.3', openpyxl: '3.1.5', requests: '2.32.3' });
      setCliOutput([
        '(venv) $ pip install pandas openpyxl requests',
        'Successfully installed openpyxl-3.1.5 pandas-2.2.3 requests-2.32.3',
      ]);
    } else if (cmd === 'show') {
      if (!installedPkgs.pandas) {
        setCliOutput(['$ pip show pandas', 'WARNING: Package(s) not found: pandas (run pip install first)']);
      } else {
        setCliOutput([
          '(venv) $ pip show pandas',
          'Name: pandas',
          `Version: ${installedPkgs.pandas}`,
          'Location: ./venv/lib/python3.12/site-packages',
        ]);
      }
    } else if (cmd === 'freeze') {
      const entries = Object.entries(installedPkgs);
      setCliOutput(
        entries.length === 0
          ? ['(venv) $ pip freeze > requirements.txt', '(empty — install packages first)']
          : ['(venv) $ pip freeze > requirements.txt', ...entries.map(([k, v]) => `${k}==${v}`)]
      );
    } else {
      setVenvActive(false);
      setCliOutput(['(venv) $ deactivate', 'Returned to System Python (/usr/bin/python3).']);
    }
  };

  const resetVenv = () => {
    setVenvCreated(false);
    setVenvActive(false);
    setInstalledPkgs({});
    setCliOutput(['$ which python', '/usr/bin/python3 (System Python — isolated packages empty)']);
  };

  const parsedSummary = useMemo(() => {
    const counts = { CRITICAL: 0, WARNING: 0, INFO: 0, malformed: 0 };
    const criticalHosts = new Set<string>();
    const parsedRows: { raw: string; severity: string; host?: string; cpu?: number }[] = [];

    for (const line of rawLogText.split('\n')) {
      if (!line.trim()) continue;
      const parts = line.split('|').map((p) => p.trim());
      const cpu = Number(parts[1]);
      if (parts.length !== 3 || !parts[0] || Number.isNaN(cpu)) {
        counts.malformed += 1;
        parsedRows.push({ raw: line, severity: 'MALFORMED' });
        continue;
      }
      const severity = cpu >= 90 ? 'CRITICAL' : cpu >= 75 ? 'WARNING' : 'INFO';
      counts[severity] += 1;
      if (severity === 'CRITICAL') criticalHosts.add(parts[0]);
      parsedRows.push({ raw: line, severity, host: parts[0], cpu });
    }

    return {
      parsedRows,
      jsonSummary: JSON.stringify(
        {
          ...counts,
          critical_hosts: Array.from(criticalHosts).sort(),
        },
        null,
        2
      ),
    };
  }, [rawLogText]);

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            Virtual Environment &amp; Log Parser Interactive Lab
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Switch between the venv/pip CLI Simulator and the live Log Parser &amp; Alert Classifier.
          </p>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('venv')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'venv'
                ? 'gemini-gradient-bg text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>1. venv &amp; pip CLI</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('parser')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'parser'
                ? 'gemini-gradient-bg text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>2. Log Parser &amp; Classifier</span>
          </button>
        </div>
      </div>

      {tab === 'venv' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-blue-700">
                Run CLI Command
              </span>
              <button
                type="button"
                onClick={resetVenv}
                className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {[
                { id: 'create', cmd: 'python -m venv venv' },
                { id: 'activate', cmd: 'source venv/bin/activate' },
                { id: 'install', cmd: 'pip install pandas openpyxl requests' },
                { id: 'show', cmd: 'pip show pandas' },
                { id: 'freeze', cmd: 'pip freeze > requirements.txt' },
                { id: 'deactivate', cmd: 'deactivate' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => runCliStep(btn.id as Parameters<typeof runCliStep>[0])}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800 transition-colors hover:border-blue-400 hover:bg-blue-50/40"
                >
                  <span>{btn.cmd}</span>
                  <Play className="h-3 w-3 text-blue-600" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3">
              <div className="gemini-card rounded-2xl p-3.5 font-mono text-xs">
                <div className="text-[11px] text-slate-500">Active Shell Prefix</div>
                <div className={`mt-1 font-bold ${venvActive ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {venvActive ? '(venv) ./venv/bin/python' : 'System /usr/bin/python3'}
                </div>
              </div>
              <div className="gemini-card rounded-2xl p-3.5 font-mono text-xs">
                <div className="text-[11px] text-slate-500">Isolated Packages in ./venv</div>
                <div className="mt-1 font-bold tabular-nums text-blue-700">
                  {Object.keys(installedPkgs).length} installed
                </div>
              </div>
            </div>

            <motion.div
              key={cliOutput.join('|')}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="gemini-card rounded-2xl p-4 font-mono text-xs"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Terminal Output
              </div>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 leading-relaxed text-slate-900">
                {cliOutput.join('\n')}
              </pre>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="gemini-card space-y-3 rounded-2xl p-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-blue-700">
                Editable Raw Monitoring Log Lines (host | cpu | status)
              </span>
              <button
                type="button"
                onClick={() => setRawLogText(DEFAULT_LOGS)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Reset Logs
              </button>
            </div>
            <textarea
              rows={6}
              value={rawLogText}
              onChange={(e) => setRawLogText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <div className="space-y-1.5">
              {parsedSummary.parsedRows.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-[11px]"
                >
                  <span className="truncate text-slate-800">{row.raw}</span>
                  <span
                    className={`shrink-0 font-bold ${
                      row.severity === 'CRITICAL'
                        ? 'text-rose-700'
                        : row.severity === 'WARNING'
                        ? 'text-amber-700'
                        : row.severity === 'MALFORMED'
                        ? 'text-slate-500'
                        : 'text-emerald-700'
                    }`}
                  >
                    {row.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="gemini-card rounded-2xl p-4 font-mono text-xs lg:col-span-6">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Generated Daily Alert Summary (ops_reports/daily_summary.json)
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F1F5F9] p-3.5 leading-relaxed text-slate-900">
              {parsedSummary.jsonSummary}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
