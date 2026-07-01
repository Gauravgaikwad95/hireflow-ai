import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useJobs } from '../../hooks/useJobs.js';
import useAuthStore from '../../store/authStore.js';
import JobCard from '../../components/jobs/JobCard.jsx';
import JobFilters from '../../components/jobs/JobFilters.jsx';
import Pagination from '../../components/shared/Pagination.jsx';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import EmptyState from '../../components/shared/EmptyState.jsx';

const PAGE_SIZE = 12;

export default function JobsBoard() {
  const { user } = useAuthStore();
  const [page, setPage]       = useState(1);
  const [filters, setFilters] = useState({ search: '', status: 'active' });
  const [submitted, setSubmitted] = useState({ search: '', status: 'active' });

  const { data, isLoading, isFetching } = useJobs({
    ...submitted,
    page,
    limit: PAGE_SIZE,
  });

  const handleFilterChange = useCallback((next) => setFilters(next), []);

  const handleSearch = useCallback(() => {
    setPage(1);
    setSubmitted({ ...filters, status: 'active' });
  }, [filters]);

  const canPost = user && ['super_admin', 'company_admin', 'recruiter'].includes(user.role);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Job Board</h1>
          <p className="text-sm text-gray-500 mt-1">
            {data?.pagination?.total != null
              ? `${data.pagination.total} open position${data.pagination.total !== 1 ? 's' : ''}`
              : 'Browsing open positions'}
          </p>
        </div>
        {canPost && (
          <Link to="/jobs/new" className="btn-primary">
            <Briefcase className="w-4 h-4" /> Post a Job
          </Link>
        )}
      </div>

      {/* Filters */}
      <JobFilters
        filters={filters}
        onChange={handleFilterChange}
        onSearch={handleSearch}
        loading={isFetching}
      />

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : !data?.jobs?.length ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="Try adjusting your search or filters, or check back later for new openings."
          action={
            submitted.search || submitted.type || submitted.mode ? (
              <button
                onClick={() => {
                  setFilters({ search: '', status: 'active' });
                  setSubmitted({ search: '', status: 'active' });
                  setPage(1);
                }}
                className="btn-secondary"
              >
                Clear filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data.jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={data.pagination?.pages ?? 1}
            total={data.pagination?.total ?? 0}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
