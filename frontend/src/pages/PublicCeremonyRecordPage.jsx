import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, UserCheck } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { apiRequest } from '../services/api.js';

export function PublicCeremonyRecordPage() {
  const { eventCode } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/public/events/${encodeURIComponent(eventCode)}`)
      .then((res) => setEvent(res.event))
      .catch((err) => setError(err.message || 'Record not found'))
      .finally(() => setLoading(false));
  }, [eventCode]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center text-sm text-slate-500">
        Loading permanent inauguration record...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Ceremony Record Unavailable
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
        <Link to="/" className="inline-block text-sm font-semibold text-[#0B1D3A] dark:text-[#F3D26A]">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{event.organizationName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{event.eventCode}</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {event.status}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B1D3A] dark:text-white">
          {event.eventTitle}
        </h1>
        {event.eventTitleNe && (
          <p className="text-lg text-slate-700 dark:text-slate-300">{event.eventTitleNe}</p>
        )}
      </div>

      {event.status === 'Completed' ? (
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#060D1A] flex items-center justify-center p-2">
          <ResilientImage
            src={event.bannerImage?.url}
            alt={event.eventTitle}
            fallbackTitle={event.eventTitle}
            className="max-h-[580px] w-auto object-contain"
          />
        </div>
      ) : (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-center space-y-2">
          <div className="font-semibold text-slate-900 dark:text-white">
            Official Banner Sealed Until Inauguration
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This ceremony has not yet been inaugurated. The official banner will appear here permanently once dedicated.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
        <div className="flex items-start gap-3">
          <UserCheck className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs text-slate-500">Chief Guest</div>
            <div className="font-semibold text-sm text-slate-900 dark:text-white">
              {event.chiefGuest?.name}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {event.chiefGuest?.designation}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs text-slate-500">Project & Location</div>
            <div className="font-semibold text-sm text-slate-900 dark:text-white">
              {event.projectName}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {event.projectLocation}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs text-slate-500">Inauguration Timestamp</div>
            <div className="font-semibold text-sm text-slate-900 dark:text-white tabular-nums">
              {event.confirmationTimestamp
                ? new Date(event.confirmationTimestamp).toLocaleString()
                : `${event.eventDate} · ${event.eventTime}`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {event.scanCount || 0} QR scans recorded
            </div>
          </div>
        </div>
      </div>

      {event.description && (
        <div className="prose dark:prose-invert max-w-none text-sm text-slate-600 dark:text-slate-300">
          {event.description}
        </div>
      )}
    </div>
  );
}
