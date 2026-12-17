import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Activity, Plus, RotateCcw, Server, ShieldAlert, Wifi } from 'lucide-react';

interface InfraObject {
  id: number;
  kind: 'Server' | 'NetworkDevice';
  hostname: string;
  serial: string;
  metric: number; // cpu % for Server, packet_loss % for NetworkDevice
}

interface IncidentTicket {
  id: string;
  hostname: string;
  className: string;
  result: string;
}

const INITIAL_FLEET: InfraObject[] = [
  { id: 1, kind: 'Server', hostname: 'db-01', serial: 'SN-101', metric: 93.5 },
  { id: 2, kind: 'Server', hostname: 'web-01', serial: 'SN-102', metric: 68.0 },
  { id: 3, kind: 'NetworkDevice', hostname: 'core-sw-01', serial: 'SN-202', metric: 3.2 },
];

export function OopServerSandbox() {
  const [fleet, setFleet] = useState<InfraObject[]>(INITIAL_FLEET);
  const [newKind, setNewKind] = useState<'Server' | 'NetworkDevice'>('Server');
  const [newHost, setNewHost] = useState('app-03');
  const [newMetric, setNewMetric] = useState(84);
  const [tickets, setTickets] = useState<IncidentTicket[]>([]);
  const [sweepLog, setSweepLog] = useState<string[]>([
    'Initialized 3 InfraAsset objects (total_assets = 3). Click "Run Polymorphic .check_health()" to sweep fleet.',
  ]);

  const evaluateHealth = (obj: InfraObject) => {
    if (obj.kind === 'Server') {
      if (obj.metric > 90) return { label: `CRITICAL (${obj.metric.toFixed(1)}%)`, bad: true };
      if (obj.metric > 75) return { label: `WARNING (${obj.metric.toFixed(1)}%)`, bad: true };
      return { label: `HEALTHY (${obj.metric.toFixed(1)}%)`, bad: false };
    }
    if (obj.metric > 2.0) return { label: `DEGRADED (${obj.metric.toFixed(1)}% loss)`, bad: true };
    return { label: `HEALTHY (${obj.metric.toFixed(1)}% loss)`, bad: false };
  };

  const instantiateAsset = () => {
    const cleanHost = newHost.trim() || `node-${fleet.length + 1}`;
    const boundedMetric = Math.max(0, Math.min(100, newMetric));
    const nextObj: InfraObject = {
      id: Date.now(),
      kind: newKind,
      hostname: cleanHost,
      serial: `SN-${100 + fleet.length + 1}`,
      metric: boundedMetric,
    };
    setFleet((prev) => [...prev, nextObj]);
    setSweepLog((prev) => [
      `Instantiated ${newKind}("${cleanHost}", serial="${nextObj.serial}", metric=${boundedMetric}) -> total_assets=${fleet.length + 1}`,
      ...prev,
    ]);
  };

  const updateMetric = (id: number, delta: number) => {
    setFleet((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, metric: Math.max(0, Math.min(item.kind === 'Server' ? 100 : 15, Number((item.metric + delta).toFixed(1)))) }
          : item
      )
    );
  };

  const runPolymorphicSweep = () => {
    const lines: string[] = [];
    const createdIncidents: IncidentTicket[] = [];
    fleet.forEach((asset, idx) => {
      const res = evaluateHealth(asset);
      lines.push(`[${asset.hostname} | ${asset.kind}.check_health()] -> ${res.label}`);
      if (res.bad) {
        createdIncidents.push({
          id: `INC-${1040 + idx}`,
          hostname: asset.hostname,
          className: asset.kind,
          result: res.label,
        });
      }
    });
    setTickets(createdIncidents);
    setSweepLog((prev) => [...lines, ...prev].slice(0, 14));
  };

  const reset = () => {
    setFleet(INITIAL_FLEET);
    setTickets([]);
    setSweepLog(['Reset fleet to 3 InfraAsset objects (total_assets = 3).']);
  };

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            Server &amp; Incident OOP Health-Check Simulator
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Instantiate <span className="font-mono font-semibold text-slate-900">Server</span> and <span className="font-mono font-semibold text-slate-900">NetworkDevice</span> objects inheriting <span className="font-mono font-semibold text-blue-700">InfraAsset(ABC)</span> and dispatch polymorphic <span className="font-mono font-semibold text-emerald-700">.check_health()</span> calls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={runPolymorphicSweep}
            className="gemini-gradient-bg flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Run Polymorphic .check_health()</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Instantiate New Object Controls */}
      <div className="gemini-card grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Subclass Type
          </label>
          <div className="mt-1.5 flex gap-1.5">
            {(['Server', 'NetworkDevice'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setNewKind(k);
                  setNewMetric(k === 'Server' ? 84 : 3.5);
                }}
                className={`flex-1 rounded-xl px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  newKind === k
                    ? 'gemini-gradient-bg text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            hostname (str)
          </label>
          <input
            type="text"
            value={newHost}
            onChange={(e) => setNewHost(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {newKind === 'Server' ? '_cpu (%)' : '_packet_loss (%)'}: <span className="font-mono text-slate-900">{newMetric}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={newKind === 'Server' ? 100 : 10}
            step={newKind === 'Server' ? 2 : 0.5}
            value={newMetric}
            onChange={(e) => setNewMetric(Number(e.target.value))}
            className="mt-2.5 w-full accent-blue-600"
          />
        </div>

        <button
          type="button"
          onClick={instantiateAsset}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Instantiate Object</span>
        </button>
      </div>

      {/* Live Fleet Objects & Incidents / Trace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="gemini-card space-y-2.5 rounded-2xl p-4 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <span className="font-mono text-xs font-bold text-blue-700">
              Live Fleet Instances (InfraAsset.total_assets = {fleet.length})
            </span>
            <span className="font-mono text-[11px] text-slate-500">__serial mangled</span>
          </div>

          <div className="space-y-2">
            {fleet.map((asset) => {
              const status = evaluateHealth(asset);
              return (
                <div
                  key={asset.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    {asset.kind === 'Server' ? (
                      <Server className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Wifi className="h-4 w-4 text-violet-600" />
                    )}
                    <div>
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {asset.hostname} <span className="font-normal text-slate-500">({asset.kind})</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        _InfraAsset__serial=&quot;{asset.serial}&quot; · {asset.kind === 'Server' ? `_cpu=${asset.metric}%` : `_packet_loss=${asset.metric}%`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateMetric(asset.id, asset.kind === 'Server' ? -5 : -0.5)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:border-blue-400"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => updateMetric(asset.id, asset.kind === 'Server' ? 5 : 0.5)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:border-blue-400"
                    >
                      +
                    </button>
                    <span
                      className={`min-w-[140px] text-right font-mono text-[11px] font-bold ${
                        status.bad ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {status.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="gemini-card rounded-2xl p-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Incident Objects Raised ({tickets.length})</span>
            </div>
            <div className="mt-2.5 space-y-1.5 font-mono text-xs">
              {tickets.length === 0 ? (
                <div className="text-xs text-slate-500">
                  Run .check_health() to generate Incident tickets for degraded objects.
                </div>
              ) : (
                tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-900"
                  >
                    <span className="font-semibold">
                      {t.id} · {t.hostname}
                    </span>
                    <span className="text-[11px] font-medium">{t.result}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="gemini-card rounded-2xl p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Polymorphic Method Trace (stdout)
            </div>
            <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto font-mono text-[11px]">
              <AnimatePresence initial={false}>
                {sweepLog.map((line, i) => (
                  <motion.div
                    key={`${i}-${line}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-xl border border-slate-200 bg-[#F1F5F9] px-2.5 py-1.5 text-slate-800"
                  >
                    {line}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
