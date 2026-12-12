import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Eye, Play, Plus, Trash2, Upload, X } from 'lucide-react';
import { BannerRevealStage } from '../../components/BannerRevealStage.jsx';
import { ResilientImage } from '../../components/ResilientImage.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const ANIMATION_OPTIONS = [
  { value: 'curtain', label: 'A. Curtain Opening' },
  { value: 'ribbon', label: 'B. Ribbon Reveal' },
  { value: 'horizontal_slide', label: 'C. Horizontal Slide' },
  { value: 'vertical_reveal', label: 'D. Vertical Reveal' },
  { value: 'golden_light', label: 'E. Golden Light Reveal' },
];

export function CreateEventPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user, organization } = useAuth();

  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingGuestPhoto, setUploadingGuestPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPhase, setPreviewPhase] = useState('countdown');
  const [previewCountdown, setPreviewCountdown] = useState(3);

  const [form, setForm] = useState({
    organizationId: user?.organizationId || '',
    organizationName: organization?.name || '',
    organizationLogo: organization?.logo || '',
    eventTitle: '',
    eventTitleNe: '',
    projectName: '',
    projectLocation: '',
    eventDate: new Date().toISOString().slice(0, 10),
    eventTime: '10:30',
    chiefGuest: {
      name: '',
      designation: '',
      photoUrl: '',
    },
    specialGuests: [],
    welcomeMessage: '',
    description: '',
    bannerImage: null,
    animationStyle: 'curtain',
    animationDuration: 5,
    status: 'Published',
  });

  useEffect(() => {
    apiRequest('/api/organizations')
      .then((res) => {
        const list = res.organizations || [];
        setOrgs(list);
        if (!isEditing && list.length > 0 && !form.organizationId) {
          setForm((prev) => ({
            ...prev,
            organizationId: list[0]._id,
            organizationName: list[0].name,
            organizationLogo: list[0].logo || '',
          }));
        }
      })
      .catch(() => {});
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    apiRequest(`/api/events/${id}`)
      .then((res) => {
        const evt = res.event;
        setForm({
          organizationId: evt.organizationId,
          organizationName: evt.organizationName,
          organizationLogo: evt.organizationLogo || '',
          eventTitle: evt.eventTitle,
          eventTitleNe: evt.eventTitleNe || '',
          projectName: evt.projectName,
          projectLocation: evt.projectLocation,
          eventDate: evt.eventDate,
          eventTime: evt.eventTime,
          chiefGuest: evt.chiefGuest || { name: '', designation: '', photoUrl: '' },
          specialGuests: evt.specialGuests || [],
          welcomeMessage: evt.welcomeMessage || '',
          description: evt.description || '',
          bannerImage: evt.bannerImage || null,
          animationStyle: evt.animationStyle || 'curtain',
          animationDuration: evt.animationDuration || 5,
          status: evt.status || 'Draft',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const uploadFile = async (file, folder) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    const res = await apiRequest('/api/upload/image', {
      method: 'POST',
      body: fd,
    });
    return res.asset;
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingBanner(true);
    try {
      const asset = await uploadFile(file, 'banners');
      setForm((prev) => ({ ...prev, bannerImage: asset }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const asset = await uploadFile(file, 'logos');
      setForm((prev) => ({ ...prev, organizationLogo: asset.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleGuestPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGuestPhoto(true);
    try {
      const asset = await uploadFile(file, 'guests');
      setForm((prev) => ({
        ...prev,
        chiefGuest: { ...prev.chiefGuest, photoUrl: asset.url },
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingGuestPhoto(false);
    }
  };

  const runAnimationPreview = () => {
    if (!form.bannerImage?.url) {
      setError('Upload an official banner image first to preview the reveal animation.');
      return;
    }
    setPreviewOpen(true);
    setPreviewPhase('countdown');
    setPreviewCountdown(3);
    setTimeout(() => setPreviewCountdown(2), 900);
    setTimeout(() => setPreviewCountdown(1), 1800);
    setTimeout(() => {
      setPreviewPhase('revealing');
      setTimeout(() => setPreviewPhase('revealed'), Number(form.animationDuration) * 1000);
    }, 2700);
  };

  const handleSubmit = async (targetStatus) => {
    setError('');
    if (!form.bannerImage?.url) {
      setError('Official Banner Image is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, status: targetStatus || form.status };
      if (isEditing) {
        await apiRequest(`/api/events/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      navigate('/admin/events');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-slate-500">Loading event form...</div>;
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            {isEditing ? 'Edit Inauguration Event' : 'Create Inauguration Event'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Upload your official banner without altering its design, configure the reveal animation,
            and publish to generate a permanent QR code.
          </p>
        </div>

        <button
          type="button"
          onClick={runAnimationPreview}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Eye className="w-4 h-4 text-[#C99A2E]" />
          Preview Animation
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Core Details */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              01. Ceremony & Organization Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user?.role === 'super_admin' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">Organization</label>
                  <select
                    value={form.organizationId}
                    onChange={(e) => {
                      const selected = orgs.find((o) => o._id === e.target.value);
                      setForm({
                        ...form,
                        organizationId: e.target.value,
                        organizationName: selected?.name || form.organizationName,
                        organizationLogo: selected?.logo || form.organizationLogo,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
                  >
                    {orgs.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Ward 4 Municipal Digital Center Inauguration"
                  value={form.eventTitle}
                  onChange={(e) => setForm({ ...form, eventTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Event Title in Nepali (Devanagari optional)
                </label>
                <input
                  type="text"
                  placeholder="उदाहरण: वडा नं. ४ डिजिटल सेवा केन्द्र समुद्घाटन"
                  value={form.eventTitleNe}
                  onChange={(e) => setForm({ ...form, eventTitleNe: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Organization Display Name *</label>
                <input
                  type="text"
                  required
                  value={form.organizationName}
                  onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Organization Logo</label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo (PNG/JPG)'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={form.projectName}
                  onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Project Location *</label>
                <input
                  type="text"
                  required
                  value={form.projectLocation}
                  onChange={(e) => setForm({ ...form, projectLocation: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Event Date *</label>
                <input
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Event Time *</label>
                <input
                  type="time"
                  required
                  value={form.eventTime}
                  onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
            </div>
          </div>

          {/* Chief Guest & Special Guests */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              02. Chief Guest & Dignitaries
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Chief Guest Name *</label>
                <input
                  type="text"
                  required
                  value={form.chiefGuest.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chiefGuest: { ...form.chiefGuest, name: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Chief Guest Designation</label>
                <input
                  type="text"
                  placeholder="e.g., Hon. Mayor / Minister"
                  value={form.chiefGuest.designation}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chiefGuest: { ...form.chiefGuest, designation: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Chief Guest Photograph (optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingGuestPhoto ? 'Uploading...' : 'Upload Portrait'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleGuestPhotoUpload}
                    />
                  </label>
                  {form.chiefGuest.photoUrl && (
                    <img
                      src={form.chiefGuest.photoUrl}
                      alt="Chief guest"
                      className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">Special Guests (optional)</label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      specialGuests: [...form.specialGuests, { name: '', designation: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1D3A] dark:text-[#F3D26A]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Guest
                </button>
              </div>
              {form.specialGuests.map((g, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Guest Name"
                    value={g.name}
                    onChange={(e) => {
                      const next = [...form.specialGuests];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setForm({ ...form, specialGuests: next });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Designation"
                    value={g.designation}
                    onChange={(e) => {
                      const next = [...form.specialGuests];
                      next[idx] = { ...next[idx], designation: e.target.value };
                      setForm({ ...form, specialGuests: next });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        specialGuests: form.specialGuests.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Welcome Message for Chief Guest</label>
              <textarea
                rows={2}
                value={form.welcomeMessage}
                onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Event Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Official Banner & Animation Configuration */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              03. Official Inauguration Banner *
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Upload JPG, JPEG, PNG, or WebP. Aspect ratio and original design are preserved untouched.
            </p>

            {form.bannerImage?.url ? (
              <div className="space-y-3">
                <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#060D1A] p-2 flex items-center justify-center max-h-64">
                  <ResilientImage
                    src={form.bannerImage.url}
                    alt="Official banner preview"
                    className="max-h-56 w-auto object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono-tabular">
                    {form.bannerImage.width} × {form.bannerImage.height} · {form.bannerImage.format?.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer font-semibold text-[#0B1D3A] dark:text-[#F3D26A]">
                      Replace
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleBannerUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, bannerImage: null })}
                      className="font-semibold text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 text-center space-y-2">
                <Upload className="w-7 h-7 text-[#C99A2E]" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {uploadingBanner ? 'Uploading Banner...' : 'Upload Official Banner Image'}
                </span>
                <span className="text-[11px] text-slate-500">
                  Landscape or Portrait · Up to 15 MB
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleBannerUpload}
                />
              </label>
            )}
          </div>

          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              04. Reveal Animation & Status
            </h2>

            <div>
              <label className="block text-xs font-medium mb-1">Animation Template</label>
              <select
                value={form.animationStyle}
                onChange={(e) => setForm({ ...form, animationStyle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
              >
                {ANIMATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Animation Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {[3, 5, 8, 10].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setForm({ ...form, animationDuration: sec })}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      Number(form.animationDuration) === sec
                        ? 'bg-[#0B1D3A] text-white border-[#0B1D3A] dark:bg-[#C99A2E] dark:text-[#090D16] dark:border-[#C99A2E]'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Event Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
              >
                <option value="Draft">Draft</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Published">Published (QR Ready)</option>
              </select>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('Published')}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0B1D3A] hover:bg-[#132B52] dark:bg-[#C99A2E] dark:text-[#090D16] text-white text-xs font-semibold disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Save & Update Event'
                    : 'Publish & Generate QR Code'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('Draft')}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Animation Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl rounded-xl overflow-hidden border border-slate-700 bg-[#060D1A]">
            <div className="px-5 py-3 bg-[#0B1D3A] border-b border-white/10 flex items-center justify-between text-white">
              <div className="text-xs font-semibold">
                Animation Preview · {ANIMATION_OPTIONS.find((a) => a.value === form.animationStyle)?.label} ({form.animationDuration}s)
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={runAnimationPreview}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#C99A2E] text-[#090D16] text-xs font-semibold"
                >
                  <Play className="w-3 h-3" />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1 text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="aspect-video w-full">
              <BannerRevealStage
                bannerUrl={form.bannerImage?.url}
                bannerAlt={form.eventTitle || 'Banner Preview'}
                animationStyle={form.animationStyle}
                animationDuration={form.animationDuration}
                phase={previewPhase}
                countdownValue={previewCountdown}
                isPreview
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
