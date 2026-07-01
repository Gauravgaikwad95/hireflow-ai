import { Link } from 'react-router-dom';
import { Users, Briefcase, TrendingUp, Bot, Plus } from 'lucide-react';
import { useOverview, useFunnel } from '../../hooks/useAnalytics.js';
import { useMyJobs } from '../../hooks/useJobs.js';
import useAuthStore from '../../store/authStore.js';
import MetricCard from '../../components/analytics/MetricCard.jsx';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import { formatRelative } from '../../utils/formatters.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const FUNNEL_COLORS = ['#6b7280','#3b82f6','#8b5cf6','#f59e0b','#f97316','#22c55e'];

export default function Dashboard() {
  const { user } = useAuthStore();
  const { data: overview, isLoading: ol } = useOverview('30');
  const { data: funnel,   isLoading: fl } = useFunnel('30');
  const { data: myJobs,   isLoading: jl } = useMyJobs();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">
            Good morning, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Here's what's happening with your hiring pipeline today
          </p>
        </div>
        <Link to="/jobs/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Post a Job
        </Link>
      </div>

      {/* KPI row — uses shared MetricCard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Jobs"
          value={overview?.activeJobs}
          icon={Briefcase}
          color="bg-primary-500"
          loading={ol}
        />
        <MetricCard
          title="Total Applications"
          value={overview?.totalApplications}
          icon={Users}
          color="bg-brand-500"
          change={12}
          changePeriod="vs last 30 days"
          loading={ol}
        />
        <MetricCard
          title="Candidates Hired"
          value={overview?.hired}
          icon={TrendingUp}
          color="bg-green-500"
          change={5}
          changePeriod="vs last 30 days"
          loading={ol}
        />
        <MetricCard
          title="Avg AI Score"
          value={overview?.avgAiScore ? `${overview.avgAiScore}` : null}
          subtitle="out of 100"
          icon={Bot}
          color="bg-orange-400"
          loading={ol}
        />
      </div>

      {/* Charts + recent jobs */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Funnel */}
        <div className="card p-6">
          <h2 className="section-title mb-1">Application Funnel</h2>
          <p className="text-xs text-gray-400 mb-5">Last 30 days</p>
          {fl ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : funnel?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={funnel} layout="vertical" margin={{ left: 0, right: 24 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="stage" type="category" width={82} tick={{ fontSize: 11, fill: '#4b5563' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [v, 'Candidates']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {funnel.map((_, i) => (
                    <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-10 text-gray-400 text-sm">
              No applications in the last 30 days
            </div>
          )}
        </div>

        {/* Active Jobs */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Active Jobs</h2>
            <Link to="/jobs/mine" className="text-sm text-primary-600 hover:underline">
              View all
            </Link>
          </div>
          {jl ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : myJobs?.length ? (
            <div className="space-y-1">
              {myJobs.filter((j) => j.status === 'active').slice(0, 6).map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-700 truncate">
                      {job.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {job.applicationCount} applicant{job.applicationCount !== 1 ? 's' : ''} · {formatRelative(job.createdAt)}
                    </p>
                  </div>
                  <span className="badge badge-green ml-3 flex-shrink-0">active</span>
                </Link>
              ))}
              {myJobs.filter((j) => j.status === 'active').length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No active jobs</p>
              )}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-sm text-gray-500 mb-4">No jobs posted yet</p>
              <Link to="/jobs/new" className="btn-primary btn-sm">
                Post your first job
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Conversion rate callout */}
      {!ol && overview?.conversionRate != null && (
        <div className="card p-5 bg-gradient-to-r from-primary-50 to-brand-50 border-primary-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Overall conversion rate: <span className="text-primary-700">{overview.conversionRate}%</span>
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Applied → Hired across all active jobs in the last 30 days
            </p>
          </div>
          <Link to="/analytics" className="btn-secondary btn-sm">
            View full analytics
          </Link>
        </div>
      )}
    </div>
  );
}
