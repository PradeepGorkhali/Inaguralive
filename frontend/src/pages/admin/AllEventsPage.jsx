import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Edit,
  Monitor,
  Play,
  PlusCircle,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { getSocket } from '../../services/socketClient.js';

export function AllEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toast, setToast] = useState('');

  const loadEvents = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiRequest(`/api/events?${params.toString()}`);
      setEvents(res.events || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    const socket = getSocket();
    const handler = () => loadEvents();
    socket.on('event_updated', handler);
    return () => socket.off('event_updated', handler);
  }, [loadEvents]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const runAction = async (path, method = 'POST', successMsg = 'Updated') => {
    try {
      await apiRequest(path, { method });
      showToast(successMsg);
      loadEvents();
    } catch (err) {
      showToast(err.message);
    }
  };

  const statuses = ['All', 'Draft', 'Scheduled', 'Published', 'Live', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            All Inauguration Events
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Launch smartboard screens, rehearse animations, test mobile QR links, or run emergency controls.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Create Event
        </Link>
      </div>

      {toast && (
        <div className="p-3 rounded-lg border border-[#C99A2E]/40 bg-[#C99A2E]/10 text-xs font-medium text-slate-900 dark:text-[#F3D26A]">
          {toast}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search title, code, guest, organization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/70">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="p-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-center space-y-3">
          <div className="text-sm font-semibold">No matching events found</div>
          <Link
            to="/admin/events/new"
            className="inline-block px-4 py-2 rounded-lg bg-[#0B1D3A] text-white text-xs font-semibold"
          >
            Create Your First Event
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((evt) => (
            <div
              key={evt._id}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                    {evt.eventCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{evt.organizationName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#8C650D] dark:text-[#F3D26A]">
                    {evt.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{evt.scanCount || 0} scans</span>
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {evt.eventTitle}
                </h3>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Chief Guest: {evt.chiefGuest?.name} · {evt.eventDate} {evt.eventTime} · Animation:{' '}
                  {evt.animationStyle} ({evt.animationDuration}s)
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/presentation/${evt.eventCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold whitespace-nowrap"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Big Screen
                </Link>

                {evt.qrCodeUrl && (
                  <Link
                    to={evt.qrCodeUrl}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Test Guest Page
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      `/api/events/${evt._id}/preview-trigger`,
                      'POST',
                      'Rehearsal preview sent to connected stage screen.'
                    )
                  }
                  title="Preview animation on big screen without marking Completed"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C99A2E]" />
                  Rehearse
                </button>

                {evt.status === 'Published' && (
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        `/api/events/${evt._id}/manual-trigger`,
                        'POST',
                        'Authorized manual inauguration triggered.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Manual Start
                  </button>
                )}

                {(evt.status === 'Completed' || evt.status === 'Live' || evt.status === 'Cancelled') && (
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        `/api/events/${evt._id}/reset`,
                        'POST',
                        'Presentation reset to Published waiting state.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}

                {evt.status !== 'Cancelled' && evt.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        `/api/events/${evt._id}/cancel`,
                        'POST',
                        'Ceremony cancelled on stage screen.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-xs font-medium"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}

                <Link
                  to={`/admin/events/${evt._id}/edit`}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  title="Edit Event"
                >
                  <Edit className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    runAction(`/api/events/${evt._id}`, 'DELETE', 'Event deleted.')
                  }
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  title="Delete Event"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
