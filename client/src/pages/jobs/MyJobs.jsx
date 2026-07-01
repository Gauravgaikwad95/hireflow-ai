import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Eye, Users, MoreVertical, Edit, Trash2, PauseCircle, PlayCircle, Plus } from 'lucide-react';
import { useMyJobs, useUpdateJobStatus, useDeleteJob } from '../../hooks/useJobs.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import EmptyState from '../../components/shared/EmptyState.jsx';
import ConfirmModal from '../../components/shared/ConfirmModal.jsx';
import { StatusBadge, JobTypeBadge, JobModeBadge } from '../../components/shared/Badge.jsx';
import { formatRelative } from '../../utils/formatters.js';
import toast from 'react-hot-toast';

export default function MyJobs() {
  const { data: jobs, isLoading } = useMyJobs();
  const updateStatus = useUpdateJobStatus();
  const deleteJob = useDeleteJob();
  const [openMenu, setOpenMenu] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggleStatus = (job) => {
    const newStatus = job.status === 'active' ? 'paused' : 'active';
    updateStatus.mutate({ id: job._id, status: newStatus }, {
      onSuccess: () => toast.success(`Job ${newStatus === 'active' ? 'activated' : 'paused'}`),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">{jobs?.length || 0} jobs created</p>
        </div>
        <Link to="/jobs/new" className="btn-primary"><Plus className="w-4 h-4" /> Post Job</Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : !jobs?.length ? (
        <EmptyState icon={Briefcase} title="No jobs yet" description="Post your first job to start receiving applications."
          action={<Link to="/jobs/new" className="btn-primary">Post a Job</Link>} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3">Job</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 hidden sm:table-cell">Type</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-gray-500 px-4 py-3 hidden md:table-cell">Views</th>
                <th className="text-center text-xs font-medium text-gray-500 px-4 py-3">Apps</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 hidden lg:table-cell">Posted</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <Link to={`/jobs/${job._id}`} className="font-medium text-sm text-gray-900 hover:text-primary-700">{job.title}</Link>
                    <p className="text-xs text-gray-400 mt-0.5">{job.location}</p>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <div className="flex flex-col gap-1"><JobTypeBadge type={job.type} /><JobModeBadge mode={job.mode} /></div>
                  </td>
                  <td className="px-4 py-4"><StatusBadge status={job.status} /></td>
                  <td className="px-4 py-4 text-center hidden md:table-cell">
                    <div className="flex items-center justify-center gap-1 text-sm text-gray-600"><Eye className="w-3.5 h-3.5 text-gray-400" />{job.views}</div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Link to={`/pipeline?job=${job._id}`} className="flex items-center justify-center gap-1 text-sm text-gray-600 hover:text-primary-700">
                      <Users className="w-3.5 h-3.5 text-gray-400" />{job.applicationCount}
                    </Link>
                  </td>
                  <td className="px-4 py-4 hidden lg:table-cell text-sm text-gray-400">{formatRelative(job.createdAt)}</td>
                  <td className="px-4 py-4">
                    <div className="relative">
                      <button onClick={() => setOpenMenu(openMenu === job._id ? null : job._id)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenu === job._id && (
                        <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 z-20 w-40">
                          <Link to={`/jobs/${job._id}/edit`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                            <Edit className="w-3.5 h-3.5" /> Edit
                          </Link>
                          <button onClick={() => { toggleStatus(job); setOpenMenu(null); }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 w-full text-left">
                            {job.status === 'active' ? <><PauseCircle className="w-3.5 h-3.5" /> Pause</> : <><PlayCircle className="w-3.5 h-3.5" /> Activate</>}
                          </button>
                          <button onClick={() => { setDeleteTarget(job); setOpenMenu(null); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 w-full text-left">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { deleteJob.mutate(deleteTarget?._id); setDeleteTarget(null); }}
        title="Delete Job"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
