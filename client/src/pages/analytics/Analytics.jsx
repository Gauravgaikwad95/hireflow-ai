import { useState } from 'react';
import {
  useOverview, useFunnel, useTimeToHire,
  useSourceBreakdown, useApplicationsOverTime,
} from '../../hooks/useAnalytics.js';
import MetricCard from '../../components/analytics/MetricCard.jsx';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, CartesianGrid, PieChart, Pie, Legend, AreaChart, Area,
} from 'recharts';
import { TrendingUp, Users, Briefcase, Clock, Bot, Target, Download } from 'lucide-react';

const FUNNEL_COLORS  = ['#6b7280','#3b82f6','#8b5cf6','#f59e0b','#f97316','#22c55e'];
const SOURCE_COLORS  = ['#0ea5e9','#8b5cf6','#22c55e','#f59e0b','#f97316'];
const PERIOD_OPTIONS = [
  { value: '7',   label: 'Last 7 days' },
  { value: '30',  label: 'Last 30 days' },
  { value: '90',  label: 'Last 90 days' },
  { value: '365', label: 'Last year' },
];

const chartTooltipStyle = {
  fontSize: 12, borderRadius: 8,
  border: '1px solid #e5e7eb', boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
};

function ChartCard({ title, subtitle, children, loading, action }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {loading
        ? <div className="flex justify-center py-14"><LoadingSpinner /></div>
        : children}
    </div>
  );
}

function EmptyChart({ message = 'No data for this period' }) {
  return (
    <div className="flex items-center justify-center h-52 text-sm text-gray-400">
      {message}
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState('30');

  const { data: overview, isLoading: ol } = useOverview(period);
  const { data: funnel,   isLoading: fl } = useFunnel(period);
  const { data: tth,      isLoading: tl } = useTimeToHire();
  const { data: sources,  isLoading: sl } = useSourceBreakdown(period);
  const { data: overtime, isLoading: otl} = useApplicationsOverTime(period);

  const handleExport = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Applications', overview?.totalApplications ?? 0],
      ['Active Jobs',        overview?.activeJobs ?? 0],
      ['Hired',             overview?.hired ?? 0],
      ['Rejected',          overview?.rejected ?? 0],
      ['Avg AI Score',      overview?.avgAiScore ?? 0],
      ['Conversion Rate',   `${overview?.conversionRate ?? 0}%`],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `hireflow-analytics-${period}d.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">
            Recruitment performance insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input w-auto text-sm"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            {PERIOD_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <button onClick={handleExport} className="btn-secondary gap-2 text-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* ── KPI row ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard title="Total Applications"  value={overview?.totalApplications}    icon={Users}     color="bg-primary-500"  loading={ol} />
        <MetricCard title="Active Jobs"         value={overview?.activeJobs}           icon={Briefcase} color="bg-blue-500"     loading={ol} />
        <MetricCard title="Hired"               value={overview?.hired}                icon={TrendingUp} color="bg-green-500"  loading={ol} />
        <MetricCard title="Rejected"            value={overview?.rejected}             icon={Target}    color="bg-red-400"     loading={ol} />
        <MetricCard
          title="Avg AI Score"
          value={overview?.avgAiScore ?? null}
          subtitle="out of 100"
          icon={Bot}
          color="bg-brand-500"
          loading={ol}
        />
        <MetricCard
          title="Conversion Rate"
          value={overview?.conversionRate != null ? `${overview.conversionRate}%` : null}
          subtitle="applied → hired"
          icon={Clock}
          color="bg-orange-400"
          loading={ol}
        />
      </div>

      {/* ── Row 2: Applications over time + Funnel ───────────── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Applications over time */}
        <ChartCard
          title="Applications Over Time"
          subtitle={`Daily volume — last ${period} days`}
          loading={otl}
        >
          {overtime?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={overtime} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  axisLine={false} tickLine={false}
                  interval={Math.ceil(overtime.length / 6)}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => [v, 'Applications']} labelFormatter={(l) => `Date: ${l}`} />
                <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </ChartCard>

        {/* Funnel */}
        <ChartCard
          title="Application Funnel"
          subtitle="Drop-off at each pipeline stage"
          loading={fl}
        >
          {funnel?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={funnel} layout="vertical" margin={{ left: 4, right: 30 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="stage" type="category" width={86} tick={{ fontSize: 11, fill: '#4b5563' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => [v, 'Candidates']} />
                <Bar dataKey="count" radius={[0, 5, 5, 0]}>
                  {funnel.map((_, i) => (
                    <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </ChartCard>
      </div>

      {/* ── Row 3: Time to hire + Source breakdown ────────────── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Time to hire trend */}
        <ChartCard
          title="Time to Hire"
          subtitle="Average days from application to offer — monthly"
          loading={tl}
        >
          {tth?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={tth} margin={{ left: -10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="d" />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(v) => [`${v} days`, 'Avg Time to Hire']}
                />
                <Line
                  type="monotone" dataKey="avgDays"
                  stroke="#8b5cf6" strokeWidth={2.5}
                  dot={{ fill: '#8b5cf6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart message="Data appears once candidates are marked as Hired" />
          )}
        </ChartCard>

        {/* Source breakdown */}
        <ChartCard
          title="Application Sources"
          subtitle="Where your candidates are coming from"
          loading={sl}
        >
          {sources?.length ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie
                    data={sources}
                    dataKey="count"
                    nameKey="source"
                    cx="50%" cy="50%"
                    outerRadius={80}
                    innerRadius={45}
                    paddingAngle={3}
                  >
                    {sources.map((_, i) => (
                      <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(v, name) => [v, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2.5">
                {sources.map((s, i) => {
                  const total = sources.reduce((acc, x) => acc + x.count, 0);
                  const pct = total ? Math.round((s.count / total) * 100) : 0;
                  return (
                    <div key={s.source}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="flex items-center gap-1.5 text-gray-700 font-medium">
                          <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ background: SOURCE_COLORS[i % SOURCE_COLORS.length] }}
                          />
                          {s.source}
                        </span>
                        <span className="text-gray-500">{s.count} · {pct}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            background: SOURCE_COLORS[i % SOURCE_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyChart />
          )}
        </ChartCard>
      </div>
    </div>
  );
}
