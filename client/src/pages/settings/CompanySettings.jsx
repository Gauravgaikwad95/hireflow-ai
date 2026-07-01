import { useState, useEffect } from 'react';
import { Building2, Users, GitBranch, Upload, Plus, X, Grip, Trash2 } from 'lucide-react';
import {
  useMyCompany,
  useUpdateCompany,
  useUpdatePipelineStages,
  useInviteMember,
} from '../../hooks/useCompany.js';
import { useCompanyUsers, useRemoveUser } from '../../hooks/useUsers.js';
import useAuthStore from '../../store/authStore.js';
import Avatar from '../../components/shared/Avatar.jsx';
import FileUploader from '../../components/shared/FileUploader.jsx';
import ConfirmModal from '../../components/shared/ConfirmModal.jsx';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import { uploadService } from '../../services/uploadService.js';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'profile',  label: 'Company Profile', icon: Building2 },
  { id: 'pipeline', label: 'Pipeline Stages',  icon: GitBranch },
  { id: 'team',     label: 'Team',             icon: Users },
];

export default function CompanySettings() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [removeTarget, setRemoveTarget] = useState(null);

  /* ── Data hooks ───────────────────────────────────────────── */
  const { data: company, isLoading } = useMyCompany();
  const updateCompany  = useUpdateCompany();
  const updateStages   = useUpdatePipelineStages();
  const inviteMember   = useInviteMember();
  const { data: teamUsers, isLoading: teamLoading } = useCompanyUsers();
  const removeUser     = useRemoveUser();

  /* ── Local form state ─────────────────────────────────────── */
  const [profile, setProfile] = useState({
    name: '', website: '', industry: '', size: '1-10',
    location: '', description: '',
  });
  const [stages, setStages]       = useState([]);
  const [stageInput, setStageInput] = useState('');
  const [invite, setInvite]       = useState({ email: '', role: 'recruiter' });

  /* sync form when company loads */
  useEffect(() => {
    if (company) {
      setProfile({
        name:        company.name        || '',
        website:     company.website     || '',
        industry:    company.industry    || '',
        size:        company.size        || '1-10',
        location:    company.location    || '',
        description: company.description || '',
      });
      setStages(company.pipelineStages || []);
    }
  }, [company]);

  /* ── Handlers ─────────────────────────────────────────────── */
  const handleLogoUpload = async (file) => {
    const { data } = await uploadService.uploadLogo(file);
    await updateCompany.mutateAsync({ logo: data.data.url });
    return data.data;
  };

  const saveProfile = (e) => {
    e.preventDefault();
    updateCompany.mutate(profile);
  };

  const addStage = () => {
    const s = stageInput.trim();
    if (!s || stages.includes(s)) return;
    setStages((prev) => [...prev, s]);
    setStageInput('');
  };

  const removeStage = (s) => setStages((prev) => prev.filter((x) => x !== s));

  const savePipeline = () => updateStages.mutate(stages);

  const sendInvite = (e) => {
    e.preventDefault();
    if (!invite.email.trim()) return;
    inviteMember.mutate(
      { email: invite.email.trim(), role: invite.role },
      { onSuccess: () => setInvite({ email: '', role: 'recruiter' }) }
    );
  };

  const confirmRemove = () => {
    if (!removeTarget) return;
    removeUser.mutate(removeTarget._id, { onSuccess: () => setRemoveTarget(null) });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Company Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your company profile, pipeline, and team
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-gray-200 gap-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${activeTab === id
                ? 'border-primary-500 text-primary-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Profile tab ───────────────────────────────────────── */}
      {activeTab === 'profile' && (
        <div className="space-y-5">
          {/* Logo */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Company Logo</h2>
            <div className="flex items-center gap-5">
              <Avatar src={company?.logo} name={company?.name} size="xl" />
              <div className="flex-1">
                <FileUploader
                  accept="image/jpeg,image/png,image/webp"
                  label="Upload logo (JPG, PNG, WebP · max 5 MB)"
                  maxSizeMB={5}
                  onUpload={handleLogoUpload}
                  onSuccess={() => toast.success('Logo updated')}
                />
              </div>
            </div>
          </div>

          {/* Info */}
          <form onSubmit={saveProfile} className="card p-6 space-y-4">
            <h2 className="section-title">Company Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Company Name *</label>
                <input
                  className="input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Industry</label>
                <input
                  className="input"
                  placeholder="e.g. Technology, Finance"
                  value={profile.industry}
                  onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Location</label>
                <input
                  className="input"
                  placeholder="San Francisco, CA"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Website</label>
                <input
                  className="input"
                  type="url"
                  placeholder="https://company.com"
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="Tell candidates about your company…"
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={updateCompany.isPending}
            >
              {updateCompany.isPending ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* ── Pipeline tab ──────────────────────────────────────── */}
      {activeTab === 'pipeline' && (
        <div className="card p-6 space-y-4">
          <div>
            <h2 className="section-title">Pipeline Stages</h2>
            <p className="text-sm text-gray-500 mt-1">
              Customise the hiring stages for your company. Changes apply to all jobs.
            </p>
          </div>

          <div className="space-y-2">
            {stages.map((stage, i) => (
              <div
                key={stage}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <Grip className="w-4 h-4 text-gray-300 cursor-grab" />
                <span className="flex-1 text-sm font-medium text-gray-700">{stage}</span>
                <span className="text-xs text-gray-400">Step {i + 1}</span>
                {stages.length > 2 && (
                  <button
                    onClick={() => removeStage(stage)}
                    className="text-gray-300 hover:text-red-400 transition-colors"
                    aria-label={`Remove ${stage}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              className="input flex-1"
              placeholder="New stage name…"
              value={stageInput}
              onChange={(e) => setStageInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addStage(); } }}
            />
            <button onClick={addStage} className="btn-secondary px-3">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={savePipeline}
            className="btn-primary"
            disabled={updateStages.isPending}
          >
            {updateStages.isPending ? 'Saving…' : 'Save Pipeline'}
          </button>
        </div>
      )}

      {/* ── Team tab ──────────────────────────────────────────── */}
      {activeTab === 'team' && (
        <div className="space-y-5">
          {/* Invite form */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Invite Team Member</h2>
            <form onSubmit={sendInvite} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                className="input flex-1"
                placeholder="colleague@company.com"
                value={invite.email}
                onChange={(e) => setInvite({ ...invite, email: e.target.value })}
                required
              />
              <select
                className="input sm:w-40"
                value={invite.role}
                onChange={(e) => setInvite({ ...invite, role: e.target.value })}
              >
                <option value="recruiter">Recruiter</option>
                <option value="interviewer">Interviewer</option>
                <option value="company_admin">Admin</option>
              </select>
              <button
                type="submit"
                className="btn-primary whitespace-nowrap"
                disabled={inviteMember.isPending}
              >
                {inviteMember.isPending ? 'Inviting…' : 'Send Invite'}
              </button>
            </form>
          </div>

          {/* Team members */}
          <div className="card p-6">
            <h2 className="section-title mb-4">
              Team Members{' '}
              {teamUsers && (
                <span className="text-sm font-normal text-gray-400">
                  ({teamUsers.length})
                </span>
              )}
            </h2>

            {teamLoading ? (
              <div className="flex justify-center py-6"><LoadingSpinner /></div>
            ) : teamUsers?.length ? (
              <div className="space-y-3">
                {teamUsers.map((member) => (
                  <div key={member._id} className="flex items-center gap-3">
                    <Avatar src={member.avatar} name={member.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{member.name}</p>
                      <p className="text-xs text-gray-400 truncate">{member.email}</p>
                    </div>
                    <span className="badge badge-gray capitalize flex-shrink-0">
                      {member.role?.replace(/_/g, ' ')}
                    </span>
                    {member._id !== user?._id && (
                      <button
                        onClick={() => setRemoveTarget(member)}
                        className="text-gray-300 hover:text-red-400 transition-colors p-1 flex-shrink-0"
                        aria-label={`Remove ${member.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-6">
                No team members yet. Invite someone above.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Remove confirm */}
      <ConfirmModal
        isOpen={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${removeTarget?.name} from your company? They will lose access immediately.`}
        confirmLabel="Remove"
        danger
      />
    </div>
  );
}
