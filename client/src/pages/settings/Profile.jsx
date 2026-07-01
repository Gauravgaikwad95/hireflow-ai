import { useState } from 'react';
import { Lock, User, Save } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import { useUpdateProfile, useChangePassword, useUpdateAvatar } from '../../hooks/useUsers.js';
import { uploadService } from '../../services/uploadService.js';
import Avatar from '../../components/shared/Avatar.jsx';
import FileUploader from '../../components/shared/FileUploader.jsx';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'profile',  label: 'Profile',  icon: User },
  { id: 'password', label: 'Password', icon: Lock },
];

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  const updateProfile  = useUpdateProfile();
  const changePassword = useChangePassword();
  const updateAvatar   = useUpdateAvatar();

  const [name,  setName]  = useState(user?.name  || '');
  const [email, setEmail] = useState(user?.email || '');

  const [pwForm, setPwForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');

  /* ── Handlers ─────────────────────────────────────────────── */
  const handleAvatarUpload = async (file) => {
    const { data } = await uploadService.uploadAvatar(file);
    const { url, publicId } = data.data;
    await updateAvatar.mutateAsync({ avatarUrl: url, avatarPublicId: publicId });
    updateUser({ ...user, avatar: url });
    return data.data;
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile.mutate(
      { name, email },
      { onSuccess: (res) => updateUser(res.data.data.user) }
    );
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError("New passwords don't match");
      return;
    }
    if (pwForm.newPassword.length < 8) {
      setPwError('Password must be at least 8 characters');
      return;
    }
    changePassword.mutate(
      { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      {
        onSuccess: () => {
          setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        },
      }
    );
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal information and security settings
        </p>
      </div>

      {/* Tabs */}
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
          {/* Avatar */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Profile Photo</h2>
            <div className="flex items-start gap-5">
              <Avatar src={user?.avatar} name={user?.name} size="xl" />
              <div className="flex-1">
                <FileUploader
                  accept="image/jpeg,image/png,image/webp"
                  label="Upload photo (JPG, PNG · max 5 MB)"
                  maxSizeMB={5}
                  onUpload={handleAvatarUpload}
                  onSuccess={() => {}}
                />
              </div>
            </div>
          </div>

          {/* Info */}
          <form onSubmit={handleProfileSave} className="card p-6 space-y-4">
            <h2 className="section-title">Personal Information</h2>
            <div>
              <label className="label">Full Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Role</label>
              <input
                className="input bg-gray-50 cursor-not-allowed capitalize"
                value={user?.role?.replace(/_/g, ' ') || ''}
                readOnly
                tabIndex={-1}
              />
              <p className="text-xs text-gray-400 mt-1">
                Role can only be changed by a company administrator
              </p>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={updateProfile.isPending}
            >
              <Save className="w-4 h-4" />
              {updateProfile.isPending ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* ── Password tab ──────────────────────────────────────── */}
      {activeTab === 'password' && (
        <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
          <h2 className="section-title">Change Password</h2>

          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              className="input"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              required
              autoComplete="current-password"
            />
          </div>

          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              className="input"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              required
              minLength={8}
              autoComplete="new-password"
            />
            {/* Strength bar */}
            {pwForm.newPassword && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      pwForm.newPassword.length >= i * 3
                        ? i === 1 ? 'bg-red-400'
                        : i === 2 ? 'bg-yellow-400'
                        : i === 3 ? 'bg-blue-400'
                        : 'bg-green-500'
                        : 'bg-gray-200'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {pwForm.newPassword.length < 6 ? 'Too short'
                   : pwForm.newPassword.length < 9 ? 'Weak'
                   : pwForm.newPassword.length < 12 ? 'Good'
                   : 'Strong'}
                </p>
              </div>
            )}
            <p className="text-xs text-gray-400 mt-1">Minimum 8 characters</p>
          </div>

          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              className={`input ${
                pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword
                  ? 'border-red-300 focus:ring-red-400'
                  : ''
              }`}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              required
              autoComplete="new-password"
            />
            {pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword && (
              <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
            )}
          </div>

          {pwError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {pwError}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={
              changePassword.isPending ||
              !pwForm.newPassword ||
              pwForm.newPassword !== pwForm.confirmPassword
            }
          >
            <Lock className="w-4 h-4" />
            {changePassword.isPending ? 'Updating…' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
}
