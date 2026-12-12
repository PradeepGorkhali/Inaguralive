import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Flame,
  Monitor,
  Play,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { BannerRevealStage } from '../components/BannerRevealStage.jsx';
import { CeremonialOilLamp } from '../components/CeremonialOilLamp.jsx';
import { HeroCeremonyAnimation } from '../components/HeroCeremonyAnimation.jsx';
import { ResilientImage } from '../components/ResilientImage.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { apiRequest } from '../services/api.js';
import {
  playCelebrationSound,
  playCountdownTone,
  playLampIgniteSound,
  unlockCeremonyAudio,
} from '../utils/ceremonyAudio.js';

const ANIMATION_STYLES = [
  { id: 'curtain', label: 'Curtain Opening' },
  { id: 'ribbon', label: 'Ribbon Reveal' },
  { id: 'horizontal_slide', label: 'Horizontal Slide' },
  { id: 'vertical_reveal', label: 'Vertical Reveal' },
  { id: 'golden_light', label: 'Golden Light Reveal' },
];

export function HomePage() {
  const { t } = useLanguage();
  const [showcaseEvents, setShowcaseEvents] = useState([]);
  const [demoStyle, setDemoStyle] = useState('curtain');
  const [demoPhase, setDemoPhase] = useState('waiting');
  const [demoCountdown, setDemoCountdown] = useState(3);
  const [demoLampLit, setDemoLampLit] = useState(false);
  const demoTimersRef = useRef([]);

  const clearDemoTimers = () => {
    demoTimersRef.current.forEach((id) => clearTimeout(id));
    demoTimersRef.current = [];
  };

  useEffect(() => {
    apiRequest('/api/public/showcase')
      .then((res) => setShowcaseEvents(res.events || []))
      .catch(() => {});
    if (window.location.hash === '#live-demo') {
      setTimeout(() => {
        document.getElementById('live-demo')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    return () => clearDemoTimers();
  }, []);

  const runLiveDemo = () => {
    if (demoPhase === 'countdown' || demoPhase === 'revealing') return;
    clearDemoTimers();
    unlockCeremonyAudio();
    setDemoCountdown(3);
    setDemoPhase('countdown');
    playCountdownTone(3);

    const t1 = setTimeout(() => {
      setDemoCountdown(2);
      playCountdownTone(2);
    }, 900);
    const t2 = setTimeout(() => {
      setDemoCountdown(1);
      playCountdownTone(1);
    }, 1800);
    const t3 = setTimeout(() => {
      setDemoPhase('revealing');
      playCelebrationSound();
      const t4 = setTimeout(() => setDemoPhase('revealed'), 4000);
      demoTimersRef.current.push(t4);
    }, 2700);
    demoTimersRef.current.push(t1, t2, t3);
  };

  const igniteDemoLamp = () => {
    unlockCeremonyAudio();
    setDemoLampLit(true);
    playLampIgniteSound();
  };

  const resetDemo = () => {
    clearDemoTimers();
    setDemoLampLit(false);
    setDemoPhase('waiting');
    setDemoCountdown(3);
  };

  const livePublishedEvent = showcaseEvents.find((e) => e.status === 'Published') || showcaseEvents[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 sm:space-y-6">
            <div className="text-xs font-semibold tracking-wider text-[#8C650D] dark:text-[#F3D26A]">
              Municipal · Government · Academic · Healthcare
            </div>
            <h1
              className="font-display font-bold text-[#0B1D3A] dark:text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.75rem)', textWrap: 'balance' }}
            >
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1 sm:pt-2">
              <a
                href="#live-demo"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0B1D3A] hover:bg-[#132B52] dark:bg-[#C99A2E] dark:text-[#090D16] dark:hover:bg-[#D4AF37] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C99A2E] hover:bg-[#B88B22] text-[#090D16] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Building2 className="w-4 h-4" />
                Register Organization
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroCeremonyAnimation />
          </div>
        </div>

        {/* 4-column capability strip */}
        <div className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-1.5">
            <div className="text-sm font-semibold text-[#0B1D3A] dark:text-white">
              {t.stats.realTime}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Isolated Socket.IO rooms connect mobile confirmation straight to the auditorium smartboard.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-semibold text-[#0B1D3A] dark:text-white">
              {t.stats.formats}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Curtains, ceremonial ribbon, horizontal slide, vertical drape, and golden light reveal.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-semibold text-[#0B1D3A] dark:text-white">
              {t.stats.security}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Each event QR carries an authenticated confirmation token that prevents duplicate triggers.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-semibold text-[#0B1D3A] dark:text-white">
              {t.stats.bilingual}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Native support for English and Devanagari Nepali event titles and civic interfaces.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Live Demonstration Section */}
      <section
        id="live-demo"
        className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] py-12 sm:py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
                Interactive Stage Simulator
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1D3A] dark:text-white">
                Experience the Big Screen Reveal
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Select one of the five ceremonial templates below and simulate the Chief Guest confirmation
                to preview the countdown and unmodified official banner reveal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ANIMATION_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setDemoStyle(style.id);
                    resetDemo();
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    demoStyle === style.id
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A] dark:bg-[#C99A2E] dark:text-[#090D16] dark:border-[#C99A2E]'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Simulated Smartboard Display (expands vertically on mobile so QR & lamp never crop) */}
            <div className="lg:col-span-8">
              <div
                className={`w-full rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#060D1A] relative ${
                  demoPhase === 'waiting'
                    ? 'min-h-[340px] sm:min-h-[400px] lg:min-h-0 lg:aspect-video'
                    : 'aspect-video min-h-[220px] sm:min-h-[360px] lg:min-h-0'
                }`}
              >
                {demoPhase === 'waiting' ? (
                  <div className="w-full h-full min-h-[340px] sm:min-h-[400px] lg:min-h-0 flex flex-col items-center justify-center px-4 py-7 sm:p-6 text-center bg-gradient-to-br from-[#071327] via-[#0B1D3A] to-[#060E1D] text-white">
                    <div className="text-[11px] sm:text-xs font-semibold tracking-widest text-[#F3D26A] mb-1">
                      LALITPUR METROPOLITAN CITY
                    </div>
                    <h3 className="font-display text-xl sm:text-3xl font-bold mb-4 sm:mb-5 max-w-xl leading-snug">
                      Bagmati Heritage Cable Bridge Inauguration
                    </h3>
                    <div className="flex flex-row flex-wrap items-center justify-center gap-5 sm:gap-10 mb-4 pt-2">
                      <div className="p-2.5 sm:p-3.5 bg-white rounded-xl shadow-lg shrink-0">
                        <QrCode className="w-16 h-16 sm:w-24 sm:h-24 text-[#0B1D3A]" />
                      </div>
                      <CeremonialOilLamp lit={demoLampLit} size="md" showLabel={false} className="shrink-0" />
                    </div>
                    <div className="text-[11px] sm:text-sm font-semibold tracking-wide text-[#F3D26A] max-w-md leading-snug">
                      {demoLampLit
                        ? 'OIL LAMP LIT UP · CONFIRM INAUGURATION TO REVEAL BANNER'
                        : 'SCAN QR · LIGHT UP OIL LAMP & CONFIRM INAUGURATION'}
                    </div>
                  </div>
                ) : (
                  <BannerRevealStage
                    bannerUrl="/src/assets/images/civic_bridge_banner_1797003299178.jpg"
                    bannerAlt="Bagmati Heritage Cable Bridge Official Banner"
                    animationStyle={demoStyle}
                    animationDuration={4}
                    phase={demoPhase}
                    countdownValue={demoCountdown}
                  />
                )}
              </div>
            </div>

            {/* Simulated Chief Guest Smartphone */}
            <div className="lg:col-span-4 flex flex-col justify-between p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                    <Smartphone className="w-4 h-4 text-[#C99A2E]" />
                    Chief Guest Mobile Console
                  </span>
                  <span>No App Install</span>
                </div>
                <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Lalitpur Metropolitan City
                  </div>
                  <div className="font-semibold text-base text-[#0B1D3A] dark:text-white">
                    Bagmati Heritage Cable Bridge Inauguration
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Chief Guest: Hon. Chiribabu Maharjan
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-6">
                <button
                  type="button"
                  onClick={igniteDemoLamp}
                  disabled={demoLampLit || demoPhase !== 'waiting'}
                  className={`w-full py-3 px-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                    demoLampLit
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-[#090D16] disabled:opacity-60'
                  }`}
                >
                  {demoLampLit ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      OIL LAMP LIT UP
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4" />
                      1. LIGHT UP OIL LAMP
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={runLiveDemo}
                  disabled={demoPhase === 'countdown' || demoPhase === 'revealing'}
                  className="w-full py-3.5 px-4 rounded-lg bg-[#C99A2E] hover:bg-[#B88B22] disabled:opacity-60 text-[#090D16] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  {demoPhase === 'waiting'
                    ? '2. CONFIRM INAUGURATION'
                    : demoPhase === 'revealed'
                      ? 'Replay Reveal Effect'
                      : 'Ceremony In Progress...'}
                </button>
                <button
                  type="button"
                  onClick={resetDemo}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Stage Screen
                </button>

                {livePublishedEvent && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Try real Socket.IO screen:</span>
                    <Link
                      to={`/presentation/${livePublishedEvent.eventCode}`}
                      className="font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline inline-flex items-center gap-1"
                    >
                      Open Smartboard
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Ceremony Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
              Recent Civic Ceremonies
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Permanent digital inauguration records and active smartboard ceremonies.
            </p>
          </div>
          <Link
            to="/how-it-works"
            className="text-sm font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline inline-flex items-center gap-1"
          >
            View complete workflow
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {showcaseEvents.slice(0, 3).map((evt) => (
            <div
              key={evt._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-[#0B1D3A] overflow-hidden">
                {evt.status === 'Completed' ? (
                  <ResilientImage
                    src={evt.bannerImage?.url}
                    alt={evt.eventTitle}
                    fallbackTitle={evt.eventTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-[#0B1D3A] to-[#163361]">
                    <Monitor className="w-8 h-8 text-[#F3D26A] mb-2" />
                    <div className="text-xs font-medium text-[#F3D26A]">
                      Banner Sealed Until Inauguration
                    </div>
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{evt.organizationName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#8C650D] dark:text-[#F3D26A]">
                      {evt.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white leading-snug">
                    {evt.eventTitle}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Chief Guest: {evt.chiefGuest?.name}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-mono-tabular text-slate-500">{evt.eventCode}</span>
                  {evt.status === 'Completed' ? (
                    <Link
                      to={`/ceremony/${evt.eventCode}`}
                      className="font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
                    >
                      View Public Record
                    </Link>
                  ) : (
                    <Link
                      to={`/presentation/${evt.eventCode}`}
                      className="font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
                    >
                      Open Stage Screen
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Security Assurance Callout */}
        <div className="mt-14 p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-8 h-8 text-[#C99A2E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Original Official Banner Integrity Guaranteed
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                INAGURA displays your institution&apos;s pre-designed banner exactly as uploaded—never
                cropping, overlaying watermarks, or modifying official seals and Nepali/English typography.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-lg bg-[#C99A2E] hover:bg-[#B88B22] text-[#090D16] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Register Organization
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg bg-[#0B1D3A] dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Organize an Event
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
