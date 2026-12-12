import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Flame, Globe, MapPin, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { CeremonialOilLamp } from '../components/CeremonialOilLamp.jsx';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { apiRequest } from '../services/api.js';
import { getSocket } from '../services/socketClient.js';

export function GuestInauguratePage() {
  const { eventCode } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { lang, toggleLanguage, t } = useLanguage();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ignitingLamp, setIgnitingLamp] = useState(false);
  const [lampIgnited, setLampIgnited] = useState(false);
  const [confirmedSuccess, setConfirmedSuccess] = useState(false);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);

  const visitorSessionId = useMemo(() => {
    try {
      const key = 'inagura_visitor_id';
      const existing = sessionStorage.getItem(key);
      if (existing) return existing;
      const fresh = `vis_${Math.random().toString(36).slice(2)}_${Date.now()}`;
      sessionStorage.setItem(key, fresh);
      return fresh;
    } catch {
      return `vis_${Date.now()}`;
    }
  }, []);

  useEffect(() => {
    const deviceType = /mobile|android|iphone|ipad/i.test(navigator.userAgent)
      ? 'mobile'
      : 'desktop';

    apiRequest(`/api/public/events/${encodeURIComponent(eventCode)}/scan`, {
      method: 'POST',
      body: JSON.stringify({ token, visitorSessionId, deviceType }),
    })
      .then((res) => {
        setEvent(res.event);
        setLampIgnited(Boolean(res.event?.lampIgnited));
        if (res.event.status === 'Completed' || res.event.status === 'Live') {
          setAlreadyCompleted(true);
        }
      })
      .catch((err) => {
        setError(err.message || 'Unable to verify inauguration QR code.');
      })
      .finally(() => setLoading(false));
  }, [eventCode, token, visitorSessionId]);

  useEffect(() => {
    const socket = getSocket();
    const join = () => socket.emit('join_guest', { eventCode });
    if (socket.connected) join();
    socket.on('connect', join);
    socket.on('lamp_ignited', (payload) => {
      if (payload?.eventCode === eventCode) {
        setLampIgnited(true);
      }
    });
    socket.on('inauguration_started', (payload) => {
      if (payload?.eventCode === eventCode) {
        setConfirmedSuccess(true);
      }
    });
    socket.on('presentation_reset', (payload) => {
      if (payload?.eventCode === eventCode) {
        setLampIgnited(false);
        setConfirmedSuccess(false);
        setAlreadyCompleted(false);
      }
    });
    return () => {
      socket.off('connect', join);
      socket.off('lamp_ignited');
      socket.off('inauguration_started');
      socket.off('presentation_reset');
    };
  }, [eventCode]);

  const handleIgniteLamp = async () => {
    if (ignitingLamp || lampIgnited) return;
    setIgnitingLamp(true);
    setError('');
    try {
      const deviceType = /iphone|ipad/i.test(navigator.userAgent)
        ? 'iPhone / iOS'
        : /android/i.test(navigator.userAgent)
          ? 'Android Smartphone'
          : 'Web Browser';

      const res = await apiRequest(
        `/api/public/events/${encodeURIComponent(eventCode)}/ignite-lamp`,
        {
          method: 'POST',
          body: JSON.stringify({ token, deviceType }),
        }
      );
      setEvent(res.event);
      setLampIgnited(true);
    } catch (err) {
      setError(err.message || 'Unable to light up ceremonial oil lamp.');
    } finally {
      setIgnitingLamp(false);
    }
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      const deviceType = /iphone|ipad/i.test(navigator.userAgent)
        ? 'iPhone / iOS'
        : /android/i.test(navigator.userAgent)
          ? 'Android Smartphone'
          : 'Web Browser';

      const res = await apiRequest(
        `/api/public/events/${encodeURIComponent(eventCode)}/confirm`,
        {
          method: 'POST',
          body: JSON.stringify({ token, deviceType }),
        }
      );
      setEvent(res.event);
      setConfirmedSuccess(true);
      setConfirmOpen(false);
    } catch (err) {
      setError(err.message || 'Confirmation failed');
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1D3A] text-white flex items-center justify-center p-6 text-sm">
        Verifying ceremony invitation...
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.guest.invalidTokenTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const isAlreadyDone =
    confirmedSuccess || alreadyCompleted || event?.status === 'Completed' || event?.status === 'Live';
  const isBlocked = !event?.qrActive || event?.status === 'Cancelled' || event?.status === 'Draft';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Compact Mobile Header */}
      <header className="sticky top-0 z-30 h-14 px-4 bg-[#0B1D3A] text-white flex items-center justify-between">
        <span className="font-display text-xl font-bold text-[#F3D26A]">INAGURA</span>
        <button
          type="button"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-medium min-h-[36px]"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'नेपाली' : 'English'}</span>
        </button>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 pb-40 sm:pb-28 space-y-5">
        {/* Organization & Title Card */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4 text-center">
          {event?.organizationLogo && (
            <ResilientImage
              src={event.organizationLogo}
              alt={event.organizationName}
              className="h-14 w-auto mx-auto object-contain"
            />
          )}
          <div className="text-xs font-semibold tracking-wider text-[#8C650D] dark:text-[#F3D26A] uppercase">
            {event?.organizationName}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1D3A] dark:text-white leading-tight">
            {lang === 'ne' && event?.eventTitleNe ? event.eventTitleNe : event?.eventTitle}
          </h1>
          {event?.welcomeMessage && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {event.welcomeMessage}
            </p>
          )}
        </div>

        {/* Ceremony Metadata */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
          <div className="flex items-start gap-3">
            {event?.chiefGuest?.photoUrl ? (
              <img
                src={event.chiefGuest.photoUrl}
                alt={event.chiefGuest.name}
                className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <UserCheck className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs text-slate-500">{t.guest.chiefGuestLabel}</div>
              <div className="font-semibold text-sm">{event?.chiefGuest?.name}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {event?.chiefGuest?.designation}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <MapPin className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">{t.guest.locationLabel}</div>
              <div className="font-semibold text-sm">{event?.projectName}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {event?.projectLocation}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Calendar className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">{t.guest.dateLabel}</div>
              <div className="font-semibold text-sm tabular-nums">
                {event?.eventDate} · {event?.eventTime}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs">
            {error}
          </div>
        )}

        {/* Ceremonial Oil Lamp Preview */}
        {!isBlocked && (
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#081326] text-white flex items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="text-xs font-semibold tracking-wider text-[#F3D26A] uppercase">
                Digital Lamp Lighting
              </div>
              <div className="text-sm font-semibold">
                {lampIgnited
                  ? 'Ceremonial Oil Lamp Lit Up on Stage'
                  : 'Ceremonial Brass Oil Lamp Ready'}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {lampIgnited
                  ? 'The brass oil lamp beside the stage QR code is now glowing. Proceed to confirm the inauguration.'
                  : 'Tap Light Up Oil Lamp below to light up the brass lamp on the main auditorium display before unveiling the banner.'}
              </p>
            </div>
            <CeremonialOilLamp lit={lampIgnited} size="sm" showLabel={false} className="shrink-0" />
          </div>
        )}

        {/* Confirmation Result Animation */}
        {isAlreadyDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-center space-y-3"
          >
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto"
            >
              <CheckCircle2 className="w-8 h-8" />
            </motion.div>
            <h2 className="font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200">
              {confirmedSuccess ? t.guest.successTitle : t.guest.alreadyCompletedTitle}
            </h2>
            <p className="text-sm text-emerald-800 dark:text-emerald-300">
              {confirmedSuccess ? t.guest.successSubtitle : t.guest.alreadyCompletedBody}
            </p>
          </motion.div>
        )}

        {isBlocked && !isAlreadyDone && (
          <div className="p-5 rounded-2xl border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-center text-sm text-amber-900 dark:text-amber-200">
            This ceremony QR code is currently paused or inactive ({event?.status}).
          </div>
        )}
      </main>

      {/* Sticky Thumb-Zone CTA Bar */}
      {!isAlreadyDone && !isBlocked && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-[#090D16] dark:via-[#090D16]">
          <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={ignitingLamp || lampIgnited}
              onClick={handleIgniteLamp}
              className={`w-full min-h-[50px] rounded-xl font-bold text-sm tracking-wide shadow-md flex items-center justify-center gap-2 transition-colors ${
                lampIgnited
                  ? 'bg-emerald-600 text-white cursor-default'
                  : 'bg-[#C99A2E] hover:bg-[#B88B22] text-[#090D16] active:scale-[0.98]'
              }`}
            >
              {lampIgnited ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  OIL LAMP LIT UP
                </>
              ) : (
                <>
                  <Flame className="w-5 h-5" />
                  {ignitingLamp ? 'LIGHTING UP...' : 'LIGHT UP OIL LAMP'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="w-full min-h-[50px] rounded-xl bg-[#0B1D3A] hover:bg-[#132B52] dark:bg-slate-100 dark:hover:bg-white dark:text-[#090D16] text-white font-bold text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Sparkles className="w-5 h-5" />
              {t.guest.confirmButton}
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Sheet Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 space-y-5"
          >
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-bold text-[#0B1D3A] dark:text-white">
                {t.guest.confirmDialogTitle}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.guest.confirmDialogBody}
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className="w-full min-h-[48px] rounded-xl bg-[#C99A2E] hover:bg-[#B88B22] text-[#090D16] font-bold text-sm disabled:opacity-60"
              >
                {submitting ? 'Starting Ceremony...' : t.guest.confirmYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium"
              >
                {t.guest.confirmNo}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
