import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, Zap } from 'lucide-react';
import api from '../../services/api.js';
import useAuthStore from '../../store/authStore.js';
import toast from 'react-hot-toast';

const INDUSTRIES = [
  'Technology', 'Fintech', 'Healthcare', 'E-commerce', 'Education',
  'Media & Entertainment', 'SaaS', 'Consulting', 'Manufacturing', 'Other',
];

const SIZES = [
  { value: '1-10',    label: '1–10 employees   (Seed / Pre-seed)' },
  { value: '11-50',   label: '11–50 employees  (Early stage)' },
  { value: '51-200',  label: '51–200 employees (Growth)' },
  { value: '201-500', label: '201–500 employees (Scale-up)' },
  { value: '500+',    label: '500+ employees   (Enterprise)' },
];

const STEPS = ['Company Info', 'About & Size', 'Done'];

export default function CreateCompany() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    website: '',
    industry: '',
    size: '1-10',
    location: '',
    description: '',
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const canProceed = () => {
    if (step === 0) return form.name.trim().length >= 2;
    if (step === 1) return form.industry && form.size;
    return true;
  };

  const handleNext = () => {
    if (step < STEPS.length - 2) { setStep((s) => s + 1); return; }
    handleSubmit();
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const { data } = await api.post('/companies', form);
      updateUser({ ...user, company: data.data.company, role: 'company_admin' });
      setStep(2);
      setTimeout(() => navigate('/dashboard'), 2500);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create company');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-brand-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set up your company</h1>
          <p className="text-gray-500 mt-1">This takes about 60 seconds</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8 px-4">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2 flex-1 last:flex-none">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors
                ${i < step ? 'bg-green-500 text-white'
                  : i === step ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-500'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 rounded-full mx-1 transition-colors ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="card p-8">
          {/* Step 0 — Company name & website */}
          {step === 0 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Building2 className="w-5 h-5 text-primary-600" />
                <h2 className="section-title">Company details</h2>
              </div>
              <div>
                <label className="label">Company name <span className="text-red-500">*</span></label>
                <input
                  className="input"
                  placeholder="e.g. Nexus Labs"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="label">Website</label>
                <input
                  className="input"
                  type="url"
                  placeholder="https://yourcompany.com"
                  value={form.website}
                  onChange={(e) => set('website', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Location</label>
                <input
                  className="input"
                  placeholder="San Francisco, CA / Remote"
                  value={form.location}
                  onChange={(e) => set('location', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 1 — Industry, size, description */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="section-title mb-2">About your company</h2>
              <div>
                <label className="label">Industry <span className="text-red-500">*</span></label>
                <select className="input" value={form.industry} onChange={(e) => set('industry', e.target.value)}>
                  <option value="">Select industry…</option>
                  {INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Company size <span className="text-red-500">*</span></label>
                <div className="grid gap-2">
                  {SIZES.map(({ value, label }) => (
                    <label key={value} className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors
                      ${form.size === value ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input
                        type="radio"
                        name="size"
                        value={value}
                        checked={form.size === value}
                        onChange={() => set('size', value)}
                        className="accent-primary-600"
                      />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Short description</label>
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="What does your company do? (shown to applicants)"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 2 — Success */}
          {step === 2 && (
            <div className="text-center space-y-4 animate-fade-in py-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Building2 className="w-10 h-10 text-green-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Company created! 🎉</h3>
                <p className="text-gray-500 mt-2">
                  <strong>{form.name}</strong> is ready. Taking you to your dashboard…
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-primary-600">
                <div className="w-4 h-4 border-2 border-primary-400 border-t-primary-600 rounded-full animate-spin" />
                Redirecting…
              </div>
            </div>
          )}

          {/* Navigation */}
          {step < 2 && (
            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <button onClick={() => setStep((s) => s - 1)} className="btn-secondary flex-1">
                  Back
                </button>
              )}
              <button
                onClick={handleNext}
                disabled={!canProceed() || saving}
                className="btn-primary flex-1 justify-center"
              >
                {saving ? 'Creating…' : step === STEPS.length - 2 ? 'Create company' : 'Continue'}
                {!saving && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
