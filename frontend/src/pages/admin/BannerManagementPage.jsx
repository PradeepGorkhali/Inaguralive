import { useCallback, useEffect, useState } from 'react';
import { Maximize2, Upload, X } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage.jsx';
import { apiRequest } from '../../services/api.js';

export function BannerManagementPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replacingId, setReplacingId] = useState('');
  const [fullscreenBanner, setFullscreenBanner] = useState(null);
  const [message, setMessage] = useState('');

  const loadEvents = useCallback(async () => {
    try {
      const res = await apiRequest('/api/events');
      setEvents(res.events || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleReplaceBanner = async (event, file) => {
    if (!file) return;
    setReplacingId(event._id);
    setMessage('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'banners');
      const uploadRes = await apiRequest('/api/upload/image', {
        method: 'POST',
        body: fd,
      });
      await apiRequest(`/api/events/${event._id}`, {
        method: 'PUT',
        body: JSON.stringify({ bannerImage: uploadRes.asset }),
      });
      setMessage(`Banner replaced for "${event.eventTitle}". QR code URL remains unchanged.`);
      loadEvents();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setReplacingId('');
    }
  };

  if (loading) return <div className="py-12 text-xs text-slate-500">Loading banners...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
          Official Banner Management
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Inspect aspect ratios, preview banners full-screen, or replace banner artwork without changing your event QR code.
        </p>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-[#C99A2E]/10 border border-[#C99A2E]/40 text-xs font-medium">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((evt) => (
          <div
            key={evt._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden flex flex-col"
          >
            <div className="aspect-video bg-[#060D1A] relative flex items-center justify-center p-2">
              <ResilientImage
                src={evt.bannerImage?.url}
                alt={evt.eventTitle}
                fallbackTitle={evt.eventTitle}
                className="max-h-full max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setFullscreenBanner(evt)}
                aria-label="Full screen preview"
                className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-black/60 text-white hover:bg-black/80"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {evt.eventTitle}
                </div>
                <div className="text-[11px] text-slate-500 font-mono-tabular">
                  {evt.bannerImage?.width || 1920} × {evt.bannerImage?.height || 1080} · Aspect{' '}
                  {evt.bannerImage?.aspectRatio || '16:9'} ·{' '}
                  {(evt.bannerImage?.format || 'jpg').toUpperCase()}
                </div>
              </div>

              <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                <span>{replacingId === evt._id ? 'Uploading...' : 'Replace Banner'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleReplaceBanner(evt, e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {fullscreenBanner && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
          <div className="px-6 py-3 flex items-center justify-between text-white border-b border-white/10">
            <span className="text-xs font-semibold">{fullscreenBanner.eventTitle}</span>
            <button
              type="button"
              onClick={() => setFullscreenBanner(null)}
              className="p-1.5 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-6">
            <ResilientImage
              src={fullscreenBanner.bannerImage?.url}
              alt={fullscreenBanner.eventTitle}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
