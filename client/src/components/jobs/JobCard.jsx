import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Clock, Users } from 'lucide-react';
import { JobTypeBadge, JobModeBadge } from '../shared/Badge.jsx';
import Avatar from '../shared/Avatar.jsx';
import { formatSalary, formatRelative } from '../../utils/formatters.js';

/**
 * Reusable job card used on the public board and in recruiter views.
 * Props: job object from API
 */
export default function JobCard({ job, compact = false }) {
  return (
    <Link
      to={`/jobs/${job._id}`}
      className="card p-5 hover:shadow-md hover:border-primary-200 transition-all group block"
      aria-label={`View ${job.title} at ${job.company?.name}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <Avatar src={job.company?.logo} name={job.company?.name} size="md" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 truncate leading-tight">
            {job.title}
          </h3>
          <p className="text-sm text-gray-500 truncate mt-0.5">{job.company?.name}</p>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <JobTypeBadge type={job.type} />
        <JobModeBadge mode={job.mode} />
      </div>

      {/* Meta */}
      {!compact && (
        <div className="space-y-1.5 text-xs text-gray-500">
          {job.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{job.location}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 flex-shrink-0" />
            {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {job.applicationCount} applicant{job.applicationCount !== 1 ? 's' : ''}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {formatRelative(job.createdAt)}
            </span>
          </div>
        </div>
      )}

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-gray-100">
          {job.skills.slice(0, 4).map((s) => (
            <span key={s} className="badge badge-gray">{s}</span>
          ))}
          {job.skills.length > 4 && (
            <span className="badge badge-gray">+{job.skills.length - 4}</span>
          )}
        </div>
      )}
    </Link>
  );
}
