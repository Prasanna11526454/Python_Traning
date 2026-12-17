import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';

type ChartKind = 'line' | 'bar' | 'donut' | 'scatter' | 'countplot';

const CHART_RECIPES: Record<
  ChartKind,
  {
    title: string;
    subtitle: string;
    lines: { code: string; note: string }[];
  }
> = {
  line: {
    title: 'Hourly Server CPU Trend (Matplotlib Line Plot)',
    subtitle: 'Tracks Prod vs. Staging CPU utilization over time with a 90% Critical reference line.',
    lines: [
      { code: 'plt.figure(figsize=(8, 4))', note: 'Allocates the canvas size (8x4 inches).' },
      { code: 'plt.plot(hours, prod_cpu, marker="o", label="Prod CPU")', note: 'Draws the primary blue trend curve with point markers.' },
      { code: 'plt.plot(hours, stg_cpu, marker="s", label="Staging CPU")', note: 'Overlays Staging CPU for direct visual comparison.' },
      { code: 'plt.axhline(90, linestyle="--", color="#EF4444")', note: 'Adds the red dashed 90% Critical threshold guide.' },
      { code: 'plt.title("Hourly Server CPU Trend"); plt.legend()', note: 'Labels axes, adds legend, and prepares PNG export.' },
    ],
  },
  bar: {
    title: 'Environment CPU vs. Memory (Seaborn df.melt() Bar Plot)',
    subtitle: 'Reshapes wide CPU & Memory columns with df.melt() and groups via hue="Metric".',
    lines: [
      { code: 'long_df = df.melt(id_vars="Env", value_vars=["CPU", "Memory"])', note: 'Unpivots CPU and Memory columns into a tidy long table.' },
      { code: 'sns.barplot(data=long_df, x="Env", y="value", hue="variable")', note: 'Plots paired blue/emerald bars for each Environment.' },
      { code: 'plt.ylabel("Average Usage (%)")', note: 'Sets explicit percentage unit on the Y-axis.' },
      { code: 'plt.savefig("env_comparison.png", dpi=150)', note: 'Exports crisp 150 DPI image for management digest.' },
    ],
  },
  donut: {
    title: 'Fleet Health Composition (Matplotlib Donut Chart)',
    subtitle: 'Applies wedgeprops={"width": 0.4} to plt.pie() to show Running vs. Degraded vs. Stopped share.',
    lines: [
      { code: 'counts = [16, 3, 1]; labels = ["Healthy", "Warning", "Stopped"]', note: 'Summarizes fleet status counts first in Pandas.' },
      { code: 'plt.pie(counts, labels=labels, autopct="%1.0f%%",', note: 'Computes slice angles and percentage callouts.' },
      { code: '        wedgeprops={"width": 0.4})', note: 'Carves inner hole to turn pie into a modern Donut.' },
      { code: 'plt.title("Fleet Status Share")', note: 'Centers clean status composition headline.' },
    ],
  },
  scatter: {
    title: 'CPU Utilization vs. Latency (Seaborn Scatter Plot)',
    subtitle: 'Reveals positive correlation between server CPU load (%) and API response latency (ms).',
    lines: [
      { code: 'sns.set_theme(style="whitegrid")', note: 'Applies clean grid styling across axes.' },
      { code: 'sns.scatterplot(data=df, x="CPU_Pct", y="Latency_ms")', note: 'Maps two continuous metrics onto X/Y coordinates.' },
      { code: 'plt.title("CPU % vs. API Latency (ms)")', note: 'Highlights clustering above 85% CPU.' },
    ],
  },
  countplot: {
    title: 'ServiceNow Incidents by Priority (Seaborn Count Plot)',
    subtitle: 'Tallies raw incident ticket counts per Priority without manual groupby preprocessing.',
    lines: [
      { code: 'sns.countplot(data=incidents, x="Priority",', note: 'Counts incident rows per Priority bucket automatically.' },
      { code: '              order=["P1-Crit", "P2-High", "P3-Med", "P4-Low"])', note: 'Locks logical urgency ordering left-to-right.' },
      { code: 'plt.title("Nightly ServiceNow Incident Counts")', note: 'Labels triage dashboard panel.' },
    ],
  },
};

const LINE_DATA = [
  { hour: '08:00', prod: 64, staging: 38 },
  { hour: '10:00', prod: 79, staging: 45 },
  { hour: '12:00', prod: 93, staging: 52 },
  { hour: '14:00', prod: 88, staging: 49 },
  { hour: '16:00', prod: 74, staging: 41 },
];

const BAR_DATA = [
  { env: 'Prod', cpu: 88, memory: 82 },
  { env: 'Staging', cpu: 54, memory: 61 },
  { env: 'Dev', cpu: 28, memory: 36 },
];

const DONUT_DATA = [
  { name: 'Healthy', value: 16, color: '#10B981' },
  { name: 'Warning', value: 3, color: '#F59E0B' },
  { name: 'Stopped', value: 1, color: '#EF4444' },
];

const SCATTER_DATA = [
  { cpu: 32, latency: 42 },
  { cpu: 48, latency: 68 },
  { cpu: 64, latency: 95 },
  { cpu: 78, latency: 145 },
  { cpu: 86, latency: 210 },
  { cpu: 94, latency: 325 },
];

const COUNTPLOT_DATA = [
  { priority: 'P1-Crit', count: 3, color: '#EF4444' },
  { priority: 'P2-High', count: 7, color: '#F59E0B' },
  { priority: 'P3-Med', count: 14, color: '#2563EB' },
  { priority: 'P4-Low', count: 9, color: '#10B981' },
];

const LIGHT_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#E2E8F0',
  color: '#0F172A',
  borderRadius: 12,
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
};

export function ChartsLabSandbox() {
  const [chartKind, setChartKind] = useState<ChartKind>('line');
  const [selectedCodeIdx, setSelectedCodeIdx] = useState<number>(1);
  const [showThreshold, setShowThreshold] = useState(true);

  const recipe = CHART_RECIPES[chartKind];
  const activeNote = recipe.lines[selectedCodeIdx]?.note || recipe.lines[0].note;

  return (
    <div className="space-y-4">
      <div className="gemini-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">
            Matplotlib &amp; Seaborn IT Operations Chart Studio
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Switch between Line, Bar, Donut, Scatter, and Count plots and click any plotting line to inspect how it builds the visual.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'line', label: 'Line' },
              { id: 'bar', label: 'Bar (melt)' },
              { id: 'donut', label: 'Donut' },
              { id: 'scatter', label: 'Scatter' },
              { id: 'countplot', label: 'Count Plot' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setChartKind(item.id);
                setSelectedCodeIdx(0);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                chartKind === item.id
                  ? 'bg-[#DB2777] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-pink-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Visual Canvas */}
        <div className="gemini-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900">{recipe.title}</h4>
              <p className="text-xs text-slate-600">{recipe.subtitle}</p>
            </div>
            {chartKind === 'line' && (
              <label className="flex items-center gap-1.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={showThreshold}
                  onChange={(e) => setShowThreshold(e.target.checked)}
                  className="accent-rose-600"
                />
                <span>90% axhline</span>
              </label>
            )}
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartKind === 'line' ? (
                <LineChart data={LINE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.7} />
                  <XAxis dataKey="hour" stroke="#475569" fontSize={12} />
                  <YAxis stroke="#475569" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={LIGHT_TOOLTIP_STYLE} />
                  <Legend />
                  {showThreshold && (
                    <ReferenceLine y={90} stroke="#EF4444" strokeDasharray="4 4" label={{ value: '90% Crit', fill: '#DC2626', fontSize: 11 }} />
                  )}
                  <Line type="monotone" dataKey="prod" name="Prod CPU %" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="staging" name="Staging CPU %" stroke="#0891B2" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              ) : chartKind === 'bar' ? (
                <BarChart data={BAR_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.7} />
                  <XAxis dataKey="env" stroke="#475569" fontSize={12} />
                  <YAxis stroke="#475569" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={LIGHT_TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="cpu" name="CPU %" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="memory" name="Memory %" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : chartKind === 'donut' ? (
                <PieChart>
                  <Tooltip contentStyle={LIGHT_TOOLTIP_STYLE} />
                  <Legend />
                  <Pie
                    data={DONUT_DATA}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={98}
                    paddingAngle={3}
                  >
                    {DONUT_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              ) : chartKind === 'scatter' ? (
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.7} />
                  <XAxis type="number" dataKey="cpu" name="CPU %" unit="%" stroke="#475569" fontSize={12} />
                  <YAxis type="number" dataKey="latency" name="Latency" unit="ms" stroke="#475569" fontSize={12} />
                  <ZAxis range={[90, 90]} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={LIGHT_TOOLTIP_STYLE} />
                  <Scatter name="Servers" data={SCATTER_DATA} fill="#DB2777" />
                </ScatterChart>
              ) : (
                <BarChart data={COUNTPLOT_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.7} />
                  <XAxis dataKey="priority" stroke="#475569" fontSize={12} />
                  <YAxis stroke="#475569" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={LIGHT_TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="Incident Count" radius={[6, 6, 0, 0]}>
                    {COUNTPLOT_DATA.map((entry) => (
                      <Cell key={entry.priority} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Code Line-by-Line Builder */}
        <div className="gemini-card flex flex-col justify-between space-y-4 rounded-2xl p-5 lg:col-span-5">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Click a Plotting Line to Inspect How It Builds the Visual
            </div>

            <div className="mt-3 space-y-1.5">
              {recipe.lines.map((ln, idx) => {
                const active = idx === selectedCodeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedCodeIdx(idx)}
                    className={`block w-full rounded-xl border px-3 py-2 text-left font-mono text-xs transition-colors ${
                      active
                        ? 'border-pink-400 bg-pink-50/90 font-semibold text-pink-900'
                        : 'border-slate-200 bg-[#F8FAFC] text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <span className="mr-2 text-slate-400">{idx + 1}.</span>
                    <span>{ln.code}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F1F5F9] p-3.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DB2777]">
              What Line {selectedCodeIdx + 1} Does
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">{activeNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
