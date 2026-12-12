import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { exportEventsToExcel, exportEventsToPdf } from '../../utils/reportExport.js';

export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiRequest('/api/analytics/overview'), apiRequest('/api/events')])
      .then(([an, ev]) => {
        setAnalytics(an);
        setEvents(ev.events || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-xs text-slate-500">Loading analytics...</div>;

  const summary = analytics?.summary || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            Analytics & Reports
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            QR scans, unique visitors, monthly inauguration trends, and organization-wise performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportEventsToPdf(events, 'Analytics & Ceremony Audit Report')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FileDown className="w-4 h-4" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={() => exportEventsToExcel(events, 'INAGURA_Analytics_Report.xlsx')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Download Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500">Total QR Scans</div>
          <div className="font-mono-tabular text-3xl font-bold mt-1">{summary.totalScans ?? 0}</div>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500">Unique Visitors</div>
          <div className="font-mono-tabular text-3xl font-bold mt-1">
            {summary.totalUniqueVisitors ?? 0}
          </div>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500">Completed Ceremonies</div>
          <div className="font-mono-tabular text-3xl font-bold mt-1">
            {summary.completedEvents ?? 0}
          </div>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500">Completion Rate</div>
          <div className="font-mono-tabular text-3xl font-bold mt-1">
            {summary.totalEvents
              ? `${Math.round(((summary.completedEvents || 0) / summary.totalEvents) * 100)}%`
              : '0%'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <h2 className="text-base font-semibold">Monthly Inaugurations & Scans</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.monthlyReports || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="completed" name="Completed" fill="#0B1D3A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="scans" name="QR Scans" fill="#C99A2E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <h2 className="text-base font-semibold">Organization-Wise Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Organization</th>
                  <th className="py-2 pr-3 text-right font-medium">Events</th>
                  <th className="py-2 pr-3 text-right font-medium">Completed</th>
                  <th className="py-2 text-right font-medium">QR Scans</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(analytics?.organizationReports || []).map((row) => (
                  <tr key={row.organization}>
                    <td className="py-2.5 pr-3 font-medium">{row.organization}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular">{row.events}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular">{row.completed}</td>
                    <td className="py-2.5 text-right font-mono-tabular">{row.scans}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
