import { useState } from 'react';
import { Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { apiRequest } from '../../services/api.js';

export function SettingsPage() {
  const { user, organization, refreshMe } = useAuth();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [orgForm, setOrgForm] = useState({
    name: organization?.name || '',
    nameNe: organization?.nameNe || '',
    address: organization?.address || '',
    contactEmail: organization?.contactEmail || '',
    contactPhone: organization?.contactPhone || '',
    logo: organization?.logo || '',
  });

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setNotice('');
    setError('');
    try {
      await apiRequest('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      await refreshMe();
      setNotice('Administrator profile updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveOrganization = async (e) => {
    e.preventDefault();
    if (!organization?._id) return;
    setNotice('');
    setError('');
    try {
      await apiRequest(`/api/organizations/${organization._id}`, {
        method: 'PUT',
        body: JSON.stringify(orgForm),
      });
      await refreshMe();
      setNotice('Organization profile updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'logos');
    try {
      const res = await apiRequest('/api/upload/image', { method: 'POST', body: fd });
      setOrgForm((prev) => ({ ...prev, logo: res.asset.url }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
          Account & Organization Settings
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Configure your profile, institution emblem, interface language, and appearance.
        </p>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs">
          {notice}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4"
        >
          <h2 className="text-sm font-semibold">Administrator Profile</h2>
          <div>
            <label className="block text-xs font-medium mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Current Password (if changing)</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            Update Profile
          </button>
        </form>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-5">
          <h2 className="text-sm font-semibold">Interface Preferences</h2>
          <div>
            <label className="block text-xs font-medium mb-2">Interface Language</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`py-2 rounded-lg border text-xs font-semibold ${
                  lang === 'en'
                    ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('ne')}
                className={`py-2 rounded-lg border text-xs font-semibold ${
                  lang === 'ne'
                    ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                नेपाली (Nepali)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2">Color Theme</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`py-2 rounded-lg border text-xs font-semibold ${
                  theme === 'light'
                    ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`py-2 rounded-lg border text-xs font-semibold ${
                  theme === 'dark'
                    ? 'bg-[#C99A2E] text-[#090D16] border-[#C99A2E]'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                Dark Charcoal
              </button>
            </div>
          </div>
        </div>
      </div>

      {organization && (
        <form
          onSubmit={handleSaveOrganization}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4"
        >
          <h2 className="text-sm font-semibold">Organization Profile ({organization.name})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Organization Name"
              value={orgForm.name}
              onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="text"
              placeholder="Nepali Name"
              value={orgForm.nameNe}
              onChange={(e) => setOrgForm({ ...orgForm, nameNe: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="text"
              placeholder="Address"
              value={orgForm.address}
              onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Organization Logo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </label>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            Save Organization Profile
          </button>
        </form>
      )}
    </div>
  );
}
