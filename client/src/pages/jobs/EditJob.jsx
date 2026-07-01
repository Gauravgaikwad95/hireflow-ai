import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, X, Plus } from 'lucide-react';
import { useJob, useUpdateJob } from '../../hooks/useJobs.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: job, isLoading } = useJob(id);
  const updateJob = useUpdateJob();

  const [form, setForm] = useState(null);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (job) {
      setForm({
        title: job.title || '',
        description: job.description || '',
        requirements: job.requirements?.length ? job.requirements : [''],
        skills: job.skills || [],
        type: job.type || 'full-time',
        mode: job.mode || 'hybrid',
        location: job.location || '',
        status: job.status || 'draft',
        salaryMin: job.salaryMin || '',
        salaryMax: job.salaryMax || '',
        currency: job.currency || 'USD',
        aiScreeningEnabled: job.aiScreeningEnabled ?? true,
        aiScreeningPrompt: job.aiScreeningPrompt || '',
      });
    }
  }, [job]);

  if (isLoading) return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  if (!form) return null;

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const addReq = () => set('requirements', [...form.requirements, '']);
  const updateReq = (i, v) => set('requirements', form.requirements.map((r, idx) => idx === i ? v : r));
  const removeReq = (i) => set('requirements', form.requirements.filter((_, idx) => idx !== i));

  const addSkill = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const s = skillInput.trim().toLowerCase();
      if (s && !form.skills.includes(s)) set('skills', [...form.skills, s]);
      setSkillInput('');
    }
  };
  const removeSkill = (s) => set('skills', form.skills.filter((sk) => sk !== s));

  const handleSubmit = (e) => {
    e.preventDefault();
    updateJob.mutate(
      {
        id,
        data: {
          ...form,
          requirements: form.requirements.filter(Boolean),
          salaryMin: form.salaryMin ? parseInt(form.salaryMin) : undefined,
          salaryMax: form.salaryMax ? parseInt(form.salaryMax) : undefined,
        },
      },
      { onSuccess: () => navigate(`/jobs/${id}`) }
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <Link to={`/jobs/${id}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to job
      </Link>
      <div>
        <h1 className="page-title">Edit Job</h1>
        <p className="text-sm text-gray-500 mt-1">Update job details and settings</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Details */}
        <div className="card p-6 space-y-4">
          <h2 className="section-title">Basic Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Job Title *</label>
              <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={(e) => set('type', e.target.value)}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="label">Mode</label>
              <select className="input" value={form.mode} onChange={(e) => set('mode', e.target.value)}>
                <option value="remote">Remote</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={(e) => set('location', e.target.value)} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="label">Min Salary</label>
              <input className="input" type="number" value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} />
            </div>
            <div>
              <label className="label">Max Salary</label>
              <input className="input" type="number" value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Description & Requirements */}
        <div className="card p-6 space-y-4">
          <h2 className="section-title">Description & Requirements</h2>
          <div>
            <label className="label">Description *</label>
            <textarea className="input resize-none font-mono text-xs" rows={10}
              value={form.description} onChange={(e) => set('description', e.target.value)} required />
          </div>
          <div>
            <label className="label">Requirements</label>
            <div className="space-y-2">
              {form.requirements.map((req, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input flex-1" value={req} onChange={(e) => updateReq(i, e.target.value)} />
                  {form.requirements.length > 1 && (
                    <button type="button" onClick={() => removeReq(i)} className="text-gray-400 hover:text-red-500 p-2">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addReq} className="btn-secondary btn-sm">
                <Plus className="w-3 h-3" /> Add requirement
              </button>
            </div>
          </div>
          <div>
            <label className="label">Skills</label>
            <div className="input flex flex-wrap gap-1.5 min-h-[42px] h-auto py-2">
              {form.skills.map((s) => (
                <span key={s} className="badge badge-blue gap-1">
                  {s}
                  <button type="button" onClick={() => removeSkill(s)}><X className="w-3 h-3" /></button>
                </span>
              ))}
              <input className="outline-none text-sm flex-1 min-w-24 bg-transparent"
                placeholder={form.skills.length ? '' : 'Type skill and press Enter…'}
                value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={addSkill} />
            </div>
          </div>
        </div>

        {/* AI Screening */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">AI Screening</h2>
              <p className="text-xs text-gray-500 mt-0.5">Auto-screen applicants with Gemini AI</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={form.aiScreeningEnabled}
                onChange={(e) => set('aiScreeningEnabled', e.target.checked)} />
              <div className="w-11 h-6 bg-gray-200 peer-checked:bg-primary-500 rounded-full transition-colors peer peer-focus:ring-2 peer-focus:ring-primary-300" />
              <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5 shadow" />
            </label>
          </div>
          {form.aiScreeningEnabled && (
            <div>
              <label className="label">Custom Screening Prompt (optional)</label>
              <textarea className="input resize-none" rows={3}
                placeholder='e.g. "Prioritise candidates with 3+ years React experience and open-source contributions"'
                value={form.aiScreeningPrompt} onChange={(e) => set('aiScreeningPrompt', e.target.value)} />
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Link to={`/jobs/${id}`} className="btn-secondary flex-1 justify-center">Cancel</Link>
          <button type="submit" className="btn-primary flex-1 justify-center" disabled={updateJob.isPending}>
            {updateJob.isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
