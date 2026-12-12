import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExternalLink, FileDown, PlusCircle, QrCode } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import { getSocket } from '../../services/socketClient.js';
import { exportEventsToPdf } from '../../utils/reportExport.js';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [anRes, evRes] = await Promise.all([
        apiRequest('/api/analytics/overview'),
        apiRequest('/api/events'),
      ]);
      setAnalytics(anRes);
      setEvents(evRes.events || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const socket = getSocket();
    const onUpdated = () => loadData();
    socket.on('event_updated', onUpdated);
    return () => socket.off('event_updated', onUpdated);
  }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const upcoming = events.filter((e) => ['Published', 'Scheduled'].includes(e.status)).slice(0, 5);
  const recent = events.slice(0, 5);
  const activities = analytics?.activities || [];

  const kpis = [
    { label: 'Total Events', value: summary.totalEvents ?? 0 },
    { label: 'Upcoming Events', value: summary.upcomingEvents ?? 0 },
    { label: 'Completed Inaugurations', value: summary.completedEvents ?? 0 },
    { label: 'Total QR Scans', value: summary.totalScans ?? 0 },
    ...(user?.role === 'super_admin'
      ? [{ label: 'Total Organizations', value: summary.totalOrganizations ?? 0 }]
      : []),
  ];

  return (
    <div className="space-y-8">
      {/* Quick Actions & Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            Ceremony Operations Overview
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Monitor active inaugurations, upcoming ceremonies, and QR engagement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Create Event
          </Link>
          <button
            type="button"
            onClick={() => exportEventsToPdf(events)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          kpis.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        } gap-4`}
      >
        {kpis.map((card) => (
          <div
            key={card.label}
            className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-2"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {card.label}
            </div>
            <div className="font-mono-tabular text-3xl font-bold text-[#0B1D3A] dark:text-white">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Upcoming Inaugurations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Event Analytics (Monthly Ceremonies & QR Scans)
            </h2>
            <Link
              to="/admin/analytics"
              className="text-xs font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
            >
              Full Analytics
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.monthlyReports || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="events" name="Events" fill="#0B1D3A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="scans" name="QR Scans" fill="#C99A2E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Inaugurations
            </h2>
            <Link
              to="/admin/events"
              className="text-xs font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
            >
              View All
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No upcoming ceremonies scheduled.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcoming.map((evt) => (
                <div key={evt._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {evt.eventTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                      {evt.eventDate} · {evt.eventTime} · {evt.organizationName}
                    </div>
                  </div>
                  <Link
                    to={`/presentation/${evt.eventCode}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Stage
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Events + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Events</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Event</th>
                  <th className="py-2.5 pr-4 font-medium">Chief Guest</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Scans</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map((evt) => (
                  <tr key={evt._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {evt.eventTitle}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-slate-500">
                        {evt.eventCode}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      {evt.chiefGuest?.name}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#8C650D] dark:text-[#F3D26A]">
                      {evt.status}
                    </td>
                    <td className="py-3 text-right font-mono-tabular">{evt.scanCount || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Activities
            </h2>
            <Link
              to="/admin/qr-codes"
              className="text-xs font-semibold text-[#0B1D3A] dark:text-[#F3D26A] inline-flex items-center gap-1"
            >
              <QrCode className="w-3.5 h-3.5" />
              QR Center
            </Link>
          </div>
          {activities.length === 0 ? (
            <div className="text-xs text-slate-500 py-8 text-center">No recent activity logged.</div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 6).map((act) => (
                <div
                  key={act._id}
                  className="pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {act.action}
                    </span>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {act.details}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
