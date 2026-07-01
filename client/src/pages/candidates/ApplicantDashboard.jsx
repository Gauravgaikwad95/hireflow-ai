import { Link } from 'react-router-dom';
import { Briefcase, Clock, CheckCircle, XCircle, ChevronRight, Search } from 'lucide-react';
import { useMyApplications } from '../../hooks/useApplications.js';
import useAuthStore from '../../store/authStore.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import { StageBadge, AiScoreBadge } from '../../components/shared/Badge.jsx';
import { formatRelative } from '../../utils/formatters.js';
import Avatar from '../../components/shared/Avatar.jsx';

const STATUS_ICONS = {
  hired: <CheckCircle className="w-4 h-4 text-green-500" />,
  rejected: <XCircle className="w-4 h-4 text-red-400" />,
};

const PIPELINE_ORDER = ['Applied','Screening','Shortlisted','Interview','Offer','Hired'];

export default function ApplicantDashboard() {
  const { user } = useAuthStore();
  const { data: applications, isLoading } = useMyApplications();

  const active = applications?.filter((a) => !['hired', 'rejected'].includes(a.status)) || [];
  const closed = applications?.filter((a) => ['hired', 'rejected'].includes(a.status)) || [];

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="page-title">My Applications</h1>
        <p className="text-sm text-gray-500 mt-1">
          Hi {user?.name?.split(' ')[0]} — tracking {applications?.length || 0} applications
        </p>
      </div>

      {/* CTA */}
      <div className="card p-5 bg-gradient-to-r from-primary-50 to-brand-50 border-primary-100 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">Find your next role</p>
          <p className="text-sm text-gray-500 mt-0.5">Browse {'\u00B0'} companies hiring right now</p>
        </div>
        <Link to="/jobs" className="btn-primary"><Search className="w-4 h-4" /> Browse Jobs</Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : !applications?.length ? (
        <div className="card p-12 text-center">
          <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-600">No applications yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-5">Start by browsing open positions</p>
          <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {active.length > 0 && (
            <div>
              <h2 className="section-title mb-3">Active ({active.length})</h2>
              <div className="space-y-3">
                {active.map((app) => (
                  <div key={app._id} className="card p-4">
                    <div className="flex items-start gap-3">
                      <Avatar src={app.company?.logo} name={app.company?.name} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-gray-900">{app.job?.title}</p>
                            <p className="text-sm text-gray-500">{app.company?.name}</p>
                          </div>
                          <StageBadge stage={app.currentStage} />
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3">
                          <div className="flex gap-0.5">
                            {PIPELINE_ORDER.map((stage, i) => {
                              const currentIdx = PIPELINE_ORDER.indexOf(app.currentStage);
                              return (
                                <div key={stage} className={`h-1.5 flex-1 rounded-full transition-colors
                                  ${i <= currentIdx ? 'bg-primary-500' : 'bg-gray-200'}`} />
                              );
                            })}
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-xs text-gray-400">Applied {formatRelative(app.appliedAt)}</span>
                            <span className="text-xs text-gray-500 font-medium">{app.currentStage}</span>
                          </div>
                        </div>

                        {app.aiScore !== null && app.aiScore !== undefined && (
                          <div className="mt-2">
                            <AiScoreBadge score={app.aiScore} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {closed.length > 0 && (
            <div>
              <h2 className="section-title mb-3 text-gray-500">Closed ({closed.length})</h2>
              <div className="space-y-2">
                {closed.map((app) => (
                  <div key={app._id} className="card p-4 opacity-70">
                    <div className="flex items-center gap-3">
                      <Avatar src={app.company?.logo} name={app.company?.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">{app.job?.title}</p>
                        <p className="text-xs text-gray-400">{app.company?.name} · {formatRelative(app.appliedAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {STATUS_ICONS[app.status]}
                        <span className={`text-xs font-medium capitalize ${app.status === 'hired' ? 'text-green-600' : 'text-gray-500'}`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
