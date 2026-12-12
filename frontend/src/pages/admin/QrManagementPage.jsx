import { useCallback, useEffect, useState } from 'react';
import { Download, Printer, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../services/api.js';

export function QrManagementPage() {
  const [events, setEvents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [qrAssets, setQrAssets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  const loadEvents = useCallback(async () => {
    try {
      const res = await apiRequest('/api/events');
      const list = res.events || [];
      setEvents(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0]._id);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const loadQr = useCallback(async (id) => {
    if (!id) return;
    try {
      const res = await apiRequest(`/api/events/${id}/qr-assets`);
      setQrAssets(res);
    } catch {
      setQrAssets(null);
    }
  }, []);

  useEffect(() => {
    loadQr(selectedId);
  }, [selectedId, loadQr]);

  const selectedEvent = events.find((e) => e._id === selectedId);

  const downloadPng = () => {
    if (!qrAssets?.pngDataUrl) return;
    const a = document.createElement('a');
    a.href = qrAssets.pngDataUrl;
    a.download = `${qrAssets.eventCode}_QR.png`;
    a.click();
  };

  const downloadSvg = () => {
    if (!qrAssets?.svgString) return;
    const blob = new Blob([qrAssets.svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${qrAssets.eventCode}_QR.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRegenerate = async () => {
    if (!selectedEvent) return;
    await apiRequest(`/api/events/${selectedEvent._id}/regenerate-qr`, { method: 'POST' });
    setStatusMsg('Security token regenerated. Previous QR printouts are now invalidated.');
    await loadEvents();
    await loadQr(selectedEvent._id);
  };

  const handleToggleQr = async () => {
    if (!selectedEvent) return;
    const res = await apiRequest(`/api/events/${selectedEvent._id}/toggle-qr`, { method: 'PATCH' });
    setStatusMsg(
      res.event.qrActive
        ? 'QR access activated for Chief Guest scanning.'
        : 'QR access paused by administrator.'
    );
    await loadEvents();
    await loadQr(selectedEvent._id);
  };

  if (loading) return <div className="py-12 text-xs text-slate-500">Loading QR assets...</div>;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
          QR Code Management
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Download PNG/SVG QR codes, print official ceremony invitation sheets, or toggle QR access.
        </p>
      </div>

      {statusMsg && (
        <div className="no-print p-3 rounded-lg bg-[#C99A2E]/10 border border-[#C99A2E]/40 text-xs font-medium">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Event Selector List */}
        <div className="no-print lg:col-span-5 space-y-2">
          {events.map((evt) => (
            <button
              key={evt._id}
              type="button"
              onClick={() => {
                setSelectedId(evt._id);
                setStatusMsg('');
              }}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${
                evt._id === selectedId
                  ? 'border-[#0B1D3A] dark:border-[#C99A2E] bg-white dark:bg-[#111827]'
                  : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#111827]/60 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono-tabular">{evt.eventCode}</span>
                <span className={evt.qrActive ? 'text-emerald-600' : 'text-red-500'}>
                  {evt.qrActive ? 'QR Active' : 'QR Paused'}
                </span>
              </div>
              <div className="font-semibold text-sm text-slate-900 dark:text-white mt-1">
                {evt.eventTitle}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{evt.organizationName}</div>
            </button>
          ))}
        </div>

        {/* Printable QR Card & Controls */}
        {selectedEvent && qrAssets && (
          <div className="lg:col-span-7 space-y-5">
            <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-[#0B1D3A] text-center space-y-4">
              <div className="text-xs font-semibold tracking-widest text-[#8C650D] uppercase">
                {selectedEvent.organizationName}
              </div>
              <div className="relative inline-flex items-center justify-center p-4 border-2 border-[#0B1D3A]/15 rounded-xl bg-white">
                <img
                  src={qrAssets.pngDataUrl}
                  alt={`QR Code for ${selectedEvent.eventTitle}`}
                  className="w-60 h-60"
                />
                {selectedEvent.organizationLogo && (
                  <img
                    src={selectedEvent.organizationLogo}
                    alt="Org Emblem"
                    className="absolute w-12 h-12 rounded-lg bg-white p-1 border border-slate-200 object-contain shadow"
                  />
                )}
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#0B1D3A]">
                  {selectedEvent.eventTitle}
                </h2>
                <div className="text-xs text-slate-600">
                  Chief Guest: {selectedEvent.chiefGuest?.name} · {selectedEvent.eventDate}
                </div>
                <div className="text-xs font-semibold tracking-wider text-[#8C650D] pt-1">
                  SCAN TO CONFIRM DIGITAL INAUGURATION
                </div>
              </div>
            </div>

            <div className="no-print p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={downloadPng}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={downloadSvg}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download SVG
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Invitation Sheet
                </button>
                <button
                  type="button"
                  onClick={handleToggleQr}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {selectedEvent.qrActive ? (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      Deactivate QR
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Activate QR
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 dark:border-red-900 text-red-700 dark:text-red-400 text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate Token
                </button>
              </div>

              <div className="text-[11px] text-slate-500 break-all font-mono-tabular">
                Guest Confirmation URL: {qrAssets.guestUrl}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
