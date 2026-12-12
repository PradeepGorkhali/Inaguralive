import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileDown, FileSpreadsheet, Search } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage.jsx';
import { apiRequest } from '../../services/api.js';
import { exportEventsToExcel, exportEventsToPdf } from '../../utils/reportExport.js';

export function HistoryPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Completed');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/events')
      .then((res) => setEvents(res.events || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = events.filter((e) => {
    if (statusFilter !== 'All' && e.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        e.eventTitle.toLowerCase().includes(q) ||
        e.organizationName.toLowerCase().includes(q) ||
        (e.chiefGuest?.name || '').toLowerCase().includes(q) ||
        e.projectName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            Inauguration History
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Permanent digital archive of completed ceremonies, confirmation timestamps, and official banners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportEventsToPdf(filtered, 'Permanent Inauguration History')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FileDown className="w-3.5 h-3.5" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => exportEventsToExcel(filtered, 'INAGURA_History.xlsx')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter history records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/70">
          {['Completed', 'All'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {st === 'Completed' ? 'Completed Only' : 'All Records'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-xs text-slate-500">Loading archive...</div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 bg-slate-50 dark:bg-slate-900/50">
                  <th className="py-3 px-4 font-medium">Banner</th>
                  <th className="py-3 px-4 font-medium">Event & Project</th>
                  <th className="py-3 px-4 font-medium">Organization</th>
                  <th className="py-3 px-4 font-medium">Chief Guest</th>
                  <th className="py-3 px-4 font-medium">Animation</th>
                  <th className="py-3 px-4 font-medium">Confirmed At</th>
                  <th className="py-3 px-4 text-right font-medium">Scans</th>
                  <th className="py-3 px-4 text-right font-medium">Public Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((evt) => (
                  <tr key={evt._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4">
                      <div className="w-20 h-12 rounded overflow-hidden bg-[#0B1D3A]">
                        <ResilientImage
                          src={evt.bannerImage?.url}
                          alt={evt.eventTitle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {evt.eventTitle}
                      </div>
                      <div className="text-[11px] text-slate-500">{evt.projectName}</div>
                    </td>
                    <td className="py-3 px-4">{evt.organizationName}</td>
                    <td className="py-3 px-4">{evt.chiefGuest?.name}</td>
                    <td className="py-3 px-4 capitalize">
                      {evt.animationStyle.replace('_', ' ')} ({evt.animationDuration}s)
                    </td>
                    <td className="py-3 px-4 font-mono-tabular">
                      {evt.confirmationTimestamp
                        ? new Date(evt.confirmationTimestamp).toLocaleString()
                        : `${evt.eventDate} (${evt.status})`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{evt.scanCount || 0}</td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/ceremony/${evt.eventCode}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
                      >
                        Record
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
