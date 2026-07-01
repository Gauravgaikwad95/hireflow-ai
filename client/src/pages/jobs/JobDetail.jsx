import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Users, Building2, Globe, ArrowLeft, Upload, X } from 'lucide-react';
import { useJob } from '../../hooks/useJobs.js';
import { useSubmitApplication } from '../../hooks/useApplications.js';
import useAuthStore from '../../store/authStore.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import { JobTypeBadge, JobModeBadge } from '../../components/shared/Badge.jsx';
import { formatSalary, formatDate } from '../../utils/formatters.js';
import Avatar from '../../components/shared/Avatar.jsx';
import { uploadService } from '../../services/uploadService.js';
import toast from 'react-hot-toast';

function ApplyModal({ job, onClose }) {
  const [form, setForm] = useState({ coverLetter: '', linkedinUrl: '', portfolioUrl: '' });
  const [resume, setResume] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const submit = useSubmitApplication();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { toast.error('Please upload a PDF file'); return; }
    setResume(file);
    setUploading(true);
    try {
      const { data } = await uploadService.uploadResume(file);
      setUploadedResume(data.data);
      toast.success('Resume uploaded!');
    } catch { toast.error('Failed to upload resume'); setResume(null); }
    finally { setUploading(false); }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!uploadedResume) { toast.error('Please upload your resume'); return; }
    submit.mutate({
      jobId: job._id,
      ...form,
      resumeUrl: uploadedResume.url,
      resumePublicId: uploadedResume.publicId,
      resumeOriginalName: uploadedResume.originalName,
    }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-base font-semibold">Apply — {job.title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Resume (PDF) <span className="text-red-500">*</span></label>
            <label className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center cursor-pointer transition-colors ${uploading ? 'border-primary-300 bg-primary-50' : 'border-gray-200 hover:border-primary-300'}`}>
              <input type="file" accept=".pdf" className="hidden" onChange={handleFileChange} disabled={uploading} />
              {uploading ? (
                <><LoadingSpinner size="sm" /><span className="text-xs text-gray-500 mt-2">Uploading…</span></>
              ) : uploadedResume ? (
                <><Upload className="w-5 h-5 text-green-500" /><span className="text-xs text-green-600 mt-1 font-medium">{resume?.name}</span></>
              ) : (
                <><Upload className="w-5 h-5 text-gray-400" /><span className="text-xs text-gray-500 mt-1">Click to upload PDF (max 10MB)</span></>
              )}
            </label>
          </div>
          <div>
            <label className="label">Cover Letter</label>
            <textarea className="input resize-none" rows={4} placeholder="Tell us why you're a great fit…"
              value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" placeholder="https://linkedin.com/in/yourprofile" value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          </div>
          <div>
            <label className="label">Portfolio / GitHub URL</label>
            <input className="input" placeholder="https://github.com/yourusername" value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={submit.isPending || uploading}>
              {submit.isPending ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const { data: job, isLoading } = useJob(id);
  const { user, isAuthenticated } = useAuthStore();
  const [showApply, setShowApply] = useState(false);

  if (isLoading) return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  if (!job) return <div className="text-center py-16 text-gray-500">Job not found</div>;

  const canApply = isAuthenticated && user?.role === 'applicant' && job.status === 'active';

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6">
            <div className="flex items-start gap-4 mb-5">
              <Avatar src={job.company?.logo} name={job.company?.name} size="lg" />
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-600 font-medium">{job.company?.name}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <JobTypeBadge type={job.type} />
                  <JobModeBadge mode={job.mode} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-5 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" />{job.location || 'Not specified'}</div>
              <div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-gray-400" />{formatSalary(job.salaryMin, job.salaryMax)}</div>
              <div className="flex items-center gap-2"><Users className="w-4 h-4 text-gray-400" />{job.applicationCount} applicants</div>
              <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400" />Deadline: {formatDate(job.applicationDeadline) || 'Open'}</div>
            </div>
            {job.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((s) => <span key={s} className="badge badge-blue">{s}</span>)}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="section-title mb-3">Job Description</h2>
            <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap text-sm leading-relaxed">{job.description}</div>
          </div>

          {job.requirements?.length > 0 && (
            <div className="card p-6">
              <h2 className="section-title mb-3">Requirements</h2>
              <ul className="space-y-2">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            {canApply ? (
              <button onClick={() => setShowApply(true)} className="btn-primary w-full justify-center py-3 text-base">Apply Now</button>
            ) : !isAuthenticated ? (
              <Link to="/register" className="btn-primary w-full justify-center py-3 text-base block text-center">Sign up to apply</Link>
            ) : (
              <div className="text-center text-sm text-gray-500 py-2">
                {job.status !== 'active' ? 'This job is no longer accepting applications' : 'You need an applicant account to apply'}
              </div>
            )}
            <p className="text-xs text-gray-400 text-center mt-3">Applications reviewed by AI · {job.views} views</p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3">About the company</h3>
            <div className="flex items-center gap-3 mb-3">
              <Avatar src={job.company?.logo} name={job.company?.name} size="md" />
              <div>
                <p className="font-medium text-sm">{job.company?.name}</p>
                <p className="text-xs text-gray-500">{job.company?.industry}</p>
              </div>
            </div>
            {job.company?.description && <p className="text-xs text-gray-500 leading-relaxed">{job.company.description}</p>}
            {job.company?.website && (
              <a href={job.company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-primary-600 mt-2 hover:underline">
                <Globe className="w-3 h-3" /> {job.company.website}
              </a>
            )}
          </div>
        </div>
      </div>

      {showApply && <ApplyModal job={job} onClose={() => setShowApply(false)} />}
    </div>
  );
}
