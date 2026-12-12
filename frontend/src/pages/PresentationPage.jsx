import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Globe,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { BannerRevealStage } from '../components/BannerRevealStage.jsx';
import { CeremonialOilLamp } from '../components/CeremonialOilLamp.jsx';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { apiRequest } from '../services/api.js';
import { getSocket } from '../services/socketClient.js';
import {
  playCelebrationSound,
  playCountdownTone,
  playLampIgniteSound,
  unlockCeremonyAudio,
} from '../utils/ceremonyAudio.js';

export function PresentationPage() {
  const { eventCode } = useParams();
  const { lang, toggleLanguage, t } = useLanguage();
  const containerRef = useRef(null);
  const timersRef = useRef([]);

  const [event, setEvent] = useState(null);
  const [qrPng, setQrPng] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [connected, setConnected] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [phase, setPhase] = useState('waiting'); // 'waiting' | 'countdown' | 'revealing' | 'revealed' | 'cancelled'
  const [countdown, setCountdown] = useState(3);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [lampIgnited, setLampIgnited] = useState(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const loadEventState = useCallback(async () => {
    try {
      const res = await apiRequest(`/api/public/events/${encodeURIComponent(eventCode)}`);
      setEvent(res.event);
      setQrPng(res.qrPngDataUrl);
      setLampIgnited(Boolean(res.event?.lampIgnited));
      if (res.event.status === 'Completed' || res.event.status === 'Live') {
        setPhase('revealed');
      } else if (res.event.status === 'Cancelled') {
        setPhase('cancelled');
      }
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load presentation screen.');
    } finally {
      setLoading(false);
    }
  }, [eventCode]);

  const startCeremonySequence = useCallback(
    (payload, previewFlag = false) => {
      clearTimers();
      setIsPreviewMode(previewFlag);
      if (payload?.bannerImage || payload?.animationStyle) {
        setEvent((prev) =>
          prev
            ? {
                ...prev,
                animationStyle: payload.animationStyle || prev.animationStyle,
                animationDuration: payload.animationDuration || prev.animationDuration,
                bannerImage: payload.bannerImage || prev.bannerImage,
              }
            : prev
        );
      }

      const durationSec = Number(payload?.animationDuration || event?.animationDuration || 5);
      setPhase('countdown');
      setCountdown(3);
      playCountdownTone(3);

      const t1 = setTimeout(() => {
        setCountdown(2);
        playCountdownTone(2);
      }, 950);

      const t2 = setTimeout(() => {
        setCountdown(1);
        playCountdownTone(1);
      }, 1900);

      const t3 = setTimeout(() => {
        setPhase('revealing');
        playCelebrationSound();
        const t4 = setTimeout(() => {
          setPhase('revealed');
        }, durationSec * 1000);
        timersRef.current.push(t4);
      }, 2850);

      timersRef.current.push(t1, t2, t3);
    },
    [event?.animationDuration]
  );

  useEffect(() => {
    loadEventState();
    return () => clearTimers();
  }, [loadEventState]);

  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => {
      setConnected(true);
      socket.emit('join_presentation', { eventCode });
      loadEventState();
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleInaugurationStarted = (payload) => {
      if (payload?.eventCode !== eventCode) return;
      startCeremonySequence(payload, false);
    };

    const handlePreview = (payload) => {
      if (payload?.eventCode !== eventCode) return;
      startCeremonySequence(payload, true);
    };

    const handleLampIgnited = (payload) => {
      if (payload?.eventCode !== eventCode) return;
      setLampIgnited(true);
      playLampIgniteSound();
    };

    const handleReset = (payload) => {
      if (payload?.eventCode !== eventCode) return;
      clearTimers();
      setIsPreviewMode(false);
      setLampIgnited(false);
      setPhase('waiting');
      loadEventState();
    };

    const handleCancelled = (payload) => {
      if (payload?.eventCode !== eventCode) return;
      clearTimers();
      setPhase('cancelled');
      loadEventState();
    };

    const handleUpdated = (updated) => {
      if (updated?.eventCode !== eventCode) return;
      setEvent((prev) => ({ ...(prev || {}), ...updated }));
      if (typeof updated.lampIgnited === 'boolean') {
        setLampIgnited(updated.lampIgnited);
      }
    };

    if (socket.connected) {
      handleConnect();
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('lamp_ignited', handleLampIgnited);
    socket.on('inauguration_started', handleInaugurationStarted);
    socket.on('preview_inauguration', handlePreview);
    socket.on('presentation_reset', handleReset);
    socket.on('ceremony_cancelled', handleCancelled);
    socket.on('event_updated', handleUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('lamp_ignited', handleLampIgnited);
      socket.off('inauguration_started', handleInaugurationStarted);
      socket.off('preview_inauguration', handlePreview);
      socket.off('presentation_reset', handleReset);
      socket.off('ceremony_cancelled', handleCancelled);
      socket.off('event_updated', handleUpdated);
    };
  }, [eventCode, loadEventState, startCeremonySequence]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const autoUnlock = () => {
      if (unlockCeremonyAudio()) {
        setAudioReady(true);
      }
    };
    window.addEventListener('pointerdown', autoUnlock, { once: true });
    window.addEventListener('keydown', autoUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', autoUnlock);
      window.removeEventListener('keydown', autoUnlock);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore fullscreen denial in embedded preview
    }
  };

  const handleEnableAudio = () => {
    const ok = unlockCeremonyAudio();
    if (ok) {
      setAudioReady(true);
      playCountdownTone(1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060D1A] text-white flex items-center justify-center text-sm">
        Connecting to ceremony stage...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#060D1A] text-white flex flex-col items-center justify-center p-8 text-center space-y-3">
        <h1 className="font-display text-3xl font-bold text-[#F3D26A]">
          Stage Presentation Not Found
        </h1>
        <p className="text-sm text-slate-300">{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[100dvh] md:h-screen overflow-x-hidden overflow-y-auto md:overflow-hidden bg-[#060D1A] text-white flex flex-col"
    >
      {/* Top Stage Control Strip */}
      <div className="relative md:absolute top-0 md:top-4 right-0 md:right-4 z-50 px-3 pt-3 md:p-0 flex flex-wrap items-center justify-end gap-2">
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-medium backdrop-blur-md border ${
            connected
              ? 'bg-[#0B1D3A]/80 border-emerald-500/40 text-emerald-300'
              : 'bg-red-950/80 border-red-500/40 text-red-200'
          }`}
        >
          {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          <span>{connected ? t.presentation.connected : t.presentation.reconnecting}</span>
        </div>

        <button
          type="button"
          onClick={handleEnableAudio}
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-semibold backdrop-blur-md border transition-colors ${
            audioReady
              ? 'bg-[#C99A2E]/90 text-[#090D16] border-[#F3D26A]'
              : 'bg-[#0B1D3A]/80 text-white border-white/20 hover:bg-[#132B52]'
          }`}
        >
          {audioReady ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{audioReady ? t.presentation.soundEnabled : t.presentation.soundEnable}</span>
        </button>

        <button
          type="button"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1D3A]/80 border border-white/20 text-[11px] font-semibold hover:bg-[#132B52] backdrop-blur-md"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'EN' : 'नेपाली'}</span>
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B1D3A]/80 border border-white/20 text-[11px] font-semibold hover:bg-[#132B52] backdrop-blur-md"
        >
          {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">
            {isFullscreen ? t.presentation.exitFullscreen : t.presentation.fullscreen}
          </span>
        </button>
      </div>

      {/* STATE A: WAITING FOR INAUGURATION */}
      {phase === 'waiting' && (
        <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-6 sm:p-8 md:p-12 text-center">
          {/* Subtle animated ceremonial background aura */}
          <motion.div
            animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.06, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(212,175,55,0.16) 0%, rgba(19,43,82,0.5) 45%, rgba(6,13,26,1) 80%)',
            }}
          />

          <div className="relative z-10 max-w-5xl w-full flex flex-col items-center space-y-5 sm:space-y-8">
            <div className="flex flex-col items-center space-y-2 sm:space-y-3">
              {event.organizationLogo && (
                <ResilientImage
                  src={event.organizationLogo}
                  alt={event.organizationName}
                  className="h-12 sm:h-16 md:h-20 w-auto object-contain"
                />
              )}
              <div className="text-xs sm:text-base font-semibold tracking-[0.2em] text-[#F3D26A] uppercase">
                {event.organizationName}
              </div>
              <h1
                className="font-display font-bold text-white leading-tight max-w-4xl"
                style={{ fontSize: 'clamp(1.65rem, 4.2vw, 4rem)', textWrap: 'balance' }}
              >
                {lang === 'ne' && event.eventTitleNe ? event.eventTitleNe : event.eventTitle}
              </h1>
              <div className="text-xs sm:text-base text-slate-300">
                {event.chiefGuest?.name}
                {event.chiefGuest?.designation ? ` · ${event.chiefGuest.designation}` : ''}
              </div>
            </div>

            {/* Large Centered QR Code + Ceremonial Brass Oil Lamp */}
            <div className="flex flex-row flex-wrap items-center justify-center gap-6 sm:gap-12 md:gap-14 pt-3">
              <div className="p-3 sm:p-5 md:p-6 rounded-2xl bg-white shadow-[0_0_90px_rgba(212,175,55,0.22)] border-4 border-[#D4AF37]/80 shrink-0">
                {qrPng ? (
                  <img
                    src={qrPng}
                    alt="Scan QR Code to Inaugurate"
                    className="w-32 h-32 sm:w-52 sm:h-52 md:w-64 md:h-64 object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 sm:w-52 sm:h-52 md:w-56 md:h-56 bg-slate-100" />
                )}
              </div>

              <div className="flex flex-col items-center justify-center shrink-0">
                <CeremonialOilLamp lit={lampIgnited} size="lg" />
              </div>
            </div>

            <div className="space-y-2 max-w-2xl px-2">
              <div className="text-base sm:text-2xl font-bold tracking-wider text-[#F3D26A]">
                {t.presentation.scanPrompt}
              </div>
              <p className="text-xs sm:text-sm text-slate-300">{t.presentation.scanHint}</p>
              <div className="pt-1 sm:pt-2 text-xs font-mono-tabular tracking-widest text-slate-400">
                {t.presentation.waitingStatus} · {event.eventCode}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STATE B: COUNTDOWN + ANIMATED BANNER REVEAL + FULLSCREEN PERSISTENT DISPLAY */}
      {(phase === 'countdown' || phase === 'revealing' || phase === 'revealed') && (
        <div className="relative flex-1 w-full min-h-[65dvh] md:h-full">
          <BannerRevealStage
            bannerUrl={event.bannerImage?.url}
            bannerAlt={event.eventTitle}
            animationStyle={event.animationStyle}
            animationDuration={event.animationDuration}
            phase={phase}
            countdownValue={countdown}
            isPreview={isPreviewMode}
          />
          {phase === 'revealed' && !isPreviewMode && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 sm:px-5 py-2 rounded-lg bg-[#0B1D3A]/85 border border-[#D4AF37]/50 backdrop-blur-md text-xs text-[#F3D26A] font-medium max-w-[92vw] text-center truncate"
            >
              {t.presentation.dedicatedOn} · {event.chiefGuest?.name}
            </motion.div>
          )}
        </div>
      )}

      {/* EMERGENCY CANCELLED STATE */}
      {phase === 'cancelled' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-amber-400">
            {t.presentation.cancelledTitle}
          </h2>
          <p className="text-sm text-slate-300 max-w-lg">{t.presentation.cancelledDesc}</p>
        </div>
      )}
    </div>
  );
}
