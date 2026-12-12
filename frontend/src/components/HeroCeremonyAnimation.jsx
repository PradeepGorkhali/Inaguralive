import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Flame, Pause, Play, RotateCcw, Smartphone } from 'lucide-react';
import { CeremonialOilLamp } from './CeremonialOilLamp.jsx';

const CHAPTERS = [
  {
    id: 'stage_ready',
    title: 'Stage Ready',
    caption: 'Auditorium smartboard displays the ceremony QR code and brass oil lamp',
    durationMs: 2800,
  },
  {
    id: 'qr_scan',
    title: 'QR Scan',
    caption: 'Chief Guest scans the stage QR code with their smartphone',
    durationMs: 3000,
  },
  {
    id: 'light_up_lamp',
    title: 'Light Up Lamp',
    caption: 'Chief Guest taps LIGHT UP OIL LAMP to light up all 5 brass flames on stage',
    durationMs: 3600,
  },
  {
    id: 'mobile_confirm',
    title: 'Confirm Tap',
    caption: 'Chief Guest taps CONFIRM INAUGURATION on the mobile page',
    durationMs: 3200,
  },
  {
    id: 'countdown',
    title: 'Countdown',
    caption: 'Big screen receives instant signal and begins 3-2-1 countdown',
    durationMs: 3000,
  },
  {
    id: 'reveal',
    title: 'Grand Reveal',
    caption: 'Velvet curtains & ribbon part to unveil the official banner',
    durationMs: 4200,
  },
];

const SPARKLES = [
  { left: '16%', delay: 0.1, duration: 2.2 },
  { left: '28%', delay: 0.5, duration: 2.5 },
  { left: '42%', delay: 0.2, duration: 2.0 },
  { left: '58%', delay: 0.6, duration: 2.4 },
  { left: '72%', delay: 0.3, duration: 2.1 },
  { left: '84%', delay: 0.7, duration: 2.3 },
];

function MiniQrMatrix() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full text-[#0B1D3A]" aria-hidden="true">
      <rect width="64" height="64" fill="#FFFFFF" rx="4" />
      <rect x="6" y="6" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <rect x="11" y="11" width="6" height="6" fill="currentColor" />
      <rect x="42" y="6" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <rect x="47" y="11" width="6" height="6" fill="currentColor" />
      <rect x="6" y="42" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <rect x="11" y="47" width="6" height="6" fill="currentColor" />
      <rect x="27" y="8" width="4" height="4" fill="currentColor" />
      <rect x="33" y="12" width="4" height="4" fill="currentColor" />
      <rect x="27" y="18" width="4" height="4" fill="currentColor" />
      <rect x="10" y="28" width="4" height="4" fill="currentColor" />
      <rect x="18" y="28" width="4" height="4" fill="currentColor" />
      <rect x="27" y="27" width="10" height="10" fill="#C99A2E" rx="1.5" />
      <rect x="42" y="28" width="4" height="4" fill="currentColor" />
      <rect x="50" y="28" width="4" height="4" fill="currentColor" />
      <rect x="28" y="42" width="4" height="4" fill="currentColor" />
      <rect x="35" y="42" width="4" height="4" fill="currentColor" />
      <rect x="44" y="42" width="6" height="4" fill="currentColor" />
      <rect x="28" y="50" width="6" height="4" fill="currentColor" />
      <rect x="42" y="50" width="4" height="6" fill="currentColor" />
      <rect x="51" y="48" width="6" height="6" fill="currentColor" />
    </svg>
  );
}

export function HeroCeremonyAnimation() {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [countdownNum, setCountdownNum] = useState(3);
  const [lampLit, setLampLit] = useState(false);
  const [tapConfirmed, setTapConfirmed] = useState(false);

  const chapter = CHAPTERS[chapterIndex];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setChapterIndex((prev) => (prev + 1) % CHAPTERS.length);
    }, chapter.durationMs);
    return () => clearTimeout(timer);
  }, [chapterIndex, playing, chapter.durationMs]);

  useEffect(() => {
    if (chapter.id === 'stage_ready' || chapter.id === 'qr_scan') {
      setLampLit(false);
      setTapConfirmed(false);
      return;
    }
    if (chapter.id === 'light_up_lamp') {
      setLampLit(false);
      setTapConfirmed(false);
      const tLamp = setTimeout(() => setLampLit(true), 1250);
      return () => clearTimeout(tLamp);
    }
    if (chapter.id === 'mobile_confirm') {
      setLampLit(true);
      setTapConfirmed(false);
      const t1 = setTimeout(() => setTapConfirmed(true), 1200);
      return () => clearTimeout(t1);
    }
    if (chapter.id === 'countdown') {
      setLampLit(true);
      setCountdownNum(3);
      const t2 = setTimeout(() => setCountdownNum(2), 900);
      const t1 = setTimeout(() => setCountdownNum(1), 1800);
      return () => {
        clearTimeout(t2);
        clearTimeout(t1);
      };
    }
  }, [chapter.id]);

  const handleRestart = () => {
    setChapterIndex(0);
    setPlaying(true);
  };

  const showWaitingSmartboard =
    chapter.id === 'stage_ready' ||
    chapter.id === 'qr_scan' ||
    chapter.id === 'light_up_lamp' ||
    chapter.id === 'mobile_confirm';

  return (
    <div className="h-full min-h-[360px] sm:min-h-[390px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg bg-[#060E1D] text-white flex flex-col justify-between relative select-none">
      {/* Subtle top stage header bar */}
      <div className="px-3 sm:px-4 py-2.5 bg-[#040914]/90 border-b border-white/10 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] z-20">
        <span className="font-semibold tracking-wider text-[#F3D26A] truncate">
          INAGURA CEREMONY FILM · DEMO
        </span>
        <span className="font-mono-tabular text-slate-300 whitespace-nowrap shrink-0">
          0{chapterIndex + 1} / 0{CHAPTERS.length} · {chapter.title}
        </span>
      </div>

      {/* Auditorium Stage Canvas */}
      <div className="relative flex-1 min-h-[265px] sm:min-h-[290px] overflow-hidden bg-gradient-to-b from-[#071327] via-[#0B1D3A] to-[#050B16]">
        {/* Architectural stage spotlight beams */}
        <div
          aria-hidden="true"
          className="absolute -top-10 left-1/3 w-48 h-72 bg-gradient-to-b from-[#F3D26A]/20 via-[#F3D26A]/5 to-transparent -rotate-12 blur-xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-10 right-1/4 w-56 h-72 bg-gradient-to-b from-[#C99A2E]/20 via-[#C99A2E]/5 to-transparent rotate-12 blur-xl pointer-events-none"
        />

        {/* Auditorium stage floor */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-12 sm:h-14 bg-gradient-to-t from-[#030710] via-[#0A172D] to-transparent border-t border-[#C99A2E]/25"
        />

        {/* Big Auditorium LED Smartboard Screen (Center-Right) */}
        <div className="absolute top-3 sm:top-4 right-2.5 sm:right-6 left-[31%] sm:left-[32%] bottom-11 sm:bottom-14 rounded-lg border-2 border-[#C99A2E]/60 bg-[#050C18] shadow-2xl overflow-hidden flex flex-col">
          {/* Screen bezel header */}
          <div className="px-2.5 sm:px-3 py-1 bg-[#0B1D3A] border-b border-white/10 flex items-center justify-between text-[8px] sm:text-[10px] tracking-wider text-slate-300">
            <span className="text-[#F3D26A] font-semibold truncate">
              LALITPUR METROPOLITAN AUDITORIUM
            </span>
            <span className="hidden sm:inline font-mono-tabular text-slate-400">
              STAGE LED · 4K
            </span>
          </div>

          {/* Screen content synchronized to active chapter */}
          <div className="relative flex-1 overflow-hidden flex items-center justify-center p-2 sm:p-3">
            <AnimatePresence mode="wait">
              {showWaitingSmartboard && (
                <motion.div
                  key="qr-waiting-screen"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2"
                >
                  <div className="text-[8px] sm:text-[10px] font-semibold tracking-widest text-[#F3D26A] truncate max-w-full">
                    MUNICIPAL DIGITAL CIVIC CENTER
                  </div>

                  {/* QR Code + Brass Oil Lamp side-by-side */}
                  <div className="flex items-center justify-center gap-2.5 sm:gap-5 pt-1">
                    <div className="relative w-12 h-12 sm:w-20 sm:h-20 p-1 sm:p-1.5 rounded-lg bg-white shadow-lg shrink-0">
                      <MiniQrMatrix />
                      {chapter.id === 'qr_scan' && (
                        <motion.div
                          initial={{ top: '6%' }}
                          animate={{ top: ['6%', '86%', '6%'] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute left-1 right-1 h-0.5 bg-[#C99A2E] shadow-[0_0_8px_#F3D26A]"
                        />
                      )}
                    </div>

                    <CeremonialOilLamp lit={lampLit} size="xs" showLabel={false} className="shrink-0" />
                  </div>

                  <div className="text-[9px] sm:text-xs font-semibold text-white truncate max-w-full px-1">
                    {chapter.id === 'mobile_confirm' && tapConfirmed
                      ? 'CONFIRMATION SIGNAL RECEIVED'
                      : chapter.id === 'light_up_lamp' && lampLit
                        ? 'OIL LAMP LIT UP ON STAGE'
                        : chapter.id === 'qr_scan'
                          ? 'SCANNING QR CODE...'
                          : 'SCAN QR & LIGHT UP LAMP'}
                  </div>
                </motion.div>
              )}

              {chapter.id === 'countdown' && (
                <motion.div
                  key="countdown-screen"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center text-center bg-radial from-[#152D57] to-[#050C18]"
                >
                  <div className="text-[9px] sm:text-[10px] tracking-widest text-[#F3D26A] mb-1 font-semibold">
                    INAUGURATION COUNTDOWN
                  </div>
                  <motion.div
                    key={countdownNum}
                    initial={{ scale: 0.45, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    className="font-display text-5xl sm:text-6xl font-bold text-[#F3D26A] drop-shadow-[0_0_18px_rgba(243,210,106,0.45)]"
                  >
                    {countdownNum}
                  </motion.div>
                </motion.div>
              )}

              {chapter.id === 'reveal' && (
                <motion.div
                  key="reveal-screen"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#050C18]"
                >
                  <img
                    src="/src/assets/images/civic_bridge_banner_1797003299178.jpg"
                    alt="Official civic inauguration banner revealed on stage"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />

                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: '-100%' }}
                    transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#5A0E1C] via-[#7A1326] to-[#4A0B17] border-r-2 border-[#D4AF37]"
                  />

                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#5A0E1C] via-[#7A1326] to-[#4A0B17] border-l-2 border-[#D4AF37]"
                  />

                  <motion.div
                    initial={{ scaleX: 1, opacity: 1 }}
                    animate={{ scaleX: 0, opacity: 0 }}
                    transition={{ duration: 1.1, delay: 0.2 }}
                    className="absolute top-1/2 left-0 right-0 h-2.5 -translate-y-1/2 bg-gradient-to-r from-[#B8860B] via-[#F3D26A] to-[#B8860B] shadow-md"
                  />

                  {SPARKLES.map((sp, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ y: 120, opacity: 0 }}
                      animate={{ y: -20, opacity: [0, 1, 0] }}
                      transition={{
                        duration: sp.duration,
                        delay: sp.delay,
                        repeat: Infinity,
                      }}
                      style={{ left: sp.left }}
                      className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-[#F3D26A]"
                    />
                  ))}

                  <motion.div
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1.1, duration: 0.5 }}
                    className="absolute bottom-0 inset-x-0 px-2.5 sm:px-3 py-1.5 bg-[#060E1D]/85 backdrop-blur-sm border-t border-[#F3D26A]/40 flex items-center justify-between text-[9px] sm:text-[10px]"
                  >
                    <span className="font-semibold text-[#F3D26A] truncate">
                      OFFICIALLY INAUGURATED
                    </span>
                    <span className="text-slate-200 hidden sm:inline">
                      Chief Guest Verified
                    </span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Golden Laser / Socket.IO Signal Arc during Scan, Light Up Lamp & Confirm */}
        {chapter.id === 'qr_scan' && (
          <motion.svg
            viewBox="0 0 400 240"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            <motion.line
              x1="108"
              y1="142"
              x2="225"
              y2="112"
              stroke="#F3D26A"
              strokeWidth="2"
              strokeDasharray="6 6"
              initial={{ opacity: 0, pathLength: 0 }}
              animate={{ opacity: [0.3, 1, 0.3], pathLength: 1 }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
          </motion.svg>
        )}

        {chapter.id === 'light_up_lamp' && lampLit && (
          <motion.svg
            viewBox="0 0 400 240"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            <motion.path
              d="M 295 162 Q 285 112 272 110"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
            />
          </motion.svg>
        )}

        {chapter.id === 'mobile_confirm' && tapConfirmed && (
          <motion.svg
            viewBox="0 0 400 240"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            <motion.path
              d="M 300 155 Q 250 95 225 110"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65 }}
            />
          </motion.svg>
        )}

        {/* Chief Guest Character at Stage Podium (Foreground Left) */}
        <motion.div
          animate={{
            y: chapter.id === 'reveal' ? [0, -3, 0] : 0,
          }}
          transition={{ duration: 0.7, repeat: chapter.id === 'reveal' ? Infinity : 0 }}
          className="absolute bottom-2 left-2 sm:left-5 w-[27%] max-w-[132px] z-20 pointer-events-none"
        >
          <svg
            viewBox="0 0 140 195"
            className="w-full h-auto drop-shadow-xl"
            aria-label="Chief Guest performing digital inauguration"
          >
            <rect x="61" y="48" width="16" height="14" rx="5" fill="#D9A37B" />
            <circle cx="69" cy="36" r="16" fill="#E3B28E" />
            <circle cx="63" cy="35" r="2" fill="#1E293B" />
            <circle cx="75" cy="35" r="2" fill="#1E293B" />
            <path d="M 64 43 Q 69 46 74 43" fill="none" stroke="#8A4F38" strokeWidth="1.6" strokeLinecap="round" />

            <path d="M 52 27 L 55 12 Q 69 9 83 12 L 86 27 Z" fill="#8B1E2B" />
            <path d="M 54 19 L 61 13 L 69 20 L 77 13 L 84 19" fill="none" stroke="#F3D26A" strokeWidth="2" />
            <rect x="52" y="24" width="34" height="4" rx="1" fill="#F3D26A" />

            <path d="M 38 68 Q 69 56 100 68 L 106 128 L 32 128 Z" fill="#132B52" />
            <polygon points="62,62 76,62 69,85" fill="#FFFFFF" />
            <polygon points="67,65 71,65 72,95 69,101 66,95" fill="#B91C1C" />
            <path d="M 48 63 Q 53 96 50 124 L 58 124 Q 60 94 56 61 Z" fill="#F3D26A" />
            <path d="M 90 63 Q 85 96 88 124 L 80 124 Q 78 94 82 61 Z" fill="#F3D26A" />

            <motion.g
              animate={
                chapter.id === 'qr_scan'
                  ? { rotate: -26, x: 10, y: -12 }
                  : chapter.id === 'light_up_lamp' || chapter.id === 'mobile_confirm'
                    ? { rotate: -14, x: 4, y: -6 }
                    : chapter.id === 'reveal'
                      ? { rotate: [-14, -24, -14], y: -6 }
                      : { rotate: 0, x: 0, y: 0 }
              }
              transition={{
                duration: chapter.id === 'reveal' ? 0.45 : 0.6,
                repeat: chapter.id === 'reveal' ? Infinity : 0,
              }}
              style={{ originX: '92px', originY: '78px' }}
            >
              <path d="M 94 72 L 116 96 L 108 104 L 88 84 Z" fill="#132B52" />
              <circle cx="113" cy="100" r="5" fill="#E3B28E" />
              {chapter.id !== 'reveal' && (
                <g transform="translate(110, 82) rotate(12)">
                  <rect width="12" height="20" rx="2.5" fill="#0F172A" stroke="#F3D26A" strokeWidth="1.2" />
                  <rect x="2" y="3" width="8" height="13" rx="1" fill="#38BDF8" opacity="0.85" />
                </g>
              )}
            </motion.g>

            <motion.g
              animate={
                chapter.id === 'reveal'
                  ? { rotate: [14, 24, 14], y: -6 }
                  : { rotate: 0, y: 0 }
              }
              transition={{
                duration: 0.45,
                repeat: chapter.id === 'reveal' ? Infinity : 0,
              }}
              style={{ originX: '44px', originY: '78px' }}
            >
              <path d="M 42 72 L 26 98 L 35 104 L 49 84 Z" fill="#132B52" />
              <circle cx="30" cy="101" r="5" fill="#E3B28E" />
            </motion.g>

            <rect x="24" y="118" width="90" height="72" rx="4" fill="#2A1C15" stroke="#C99A2E" strokeWidth="1.5" />
            <rect x="18" y="114" width="102" height="8" rx="2" fill="#3F2A1D" stroke="#F3D26A" strokeWidth="1" />
            <text
              x="69"
              y="148"
              textAnchor="middle"
              fill="#F3D26A"
              fontSize="8"
              fontWeight="700"
              letterSpacing="1.2"
            >
              CHIEF GUEST
            </text>
          </svg>
        </motion.div>

        {/* Close-up Mobile Control Overlay during Light Up Lamp & Confirm Chapters */}
        <AnimatePresence mode="wait">
          {chapter.id === 'light_up_lamp' && (
            <motion.div
              key="mobile-lamp-overlay"
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="absolute right-2.5 sm:right-4 bottom-2.5 sm:bottom-4 w-40 sm:w-48 rounded-xl border-2 border-[#C99A2E] bg-[#0B1528]/95 backdrop-blur-md p-2.5 sm:p-3 shadow-2xl z-30"
            >
              <div className="flex items-center justify-between text-[8px] sm:text-[9px] text-slate-300 mb-1.5">
                <span className="flex items-center gap-1 font-semibold text-[#F3D26A]">
                  <Smartphone className="w-3 h-3" />
                  Chief Guest Mobile
                </span>
                <span>Step 1</span>
              </div>
              <div className="text-[9px] sm:text-[10px] font-semibold text-white mb-2 leading-tight">
                Ceremonial Brass Oil Lamp
              </div>
              <motion.div
                animate={!lampLit ? { scale: [1, 0.94, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className={`w-full py-1.5 sm:py-2 px-2 rounded-md text-center text-[9px] sm:text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  lampLit
                    ? 'bg-emerald-500 text-[#051B11]'
                    : 'bg-amber-500 text-[#090D16]'
                }`}
              >
                {lampLit ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    OIL LAMP LIT UP
                  </>
                ) : (
                  <>
                    <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    LIGHT UP OIL LAMP
                  </>
                )}
              </motion.div>
            </motion.div>
          )}

          {chapter.id === 'mobile_confirm' && (
            <motion.div
              key="mobile-confirm-overlay"
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="absolute right-2.5 sm:right-4 bottom-2.5 sm:bottom-4 w-40 sm:w-48 rounded-xl border-2 border-[#C99A2E] bg-[#0B1528]/95 backdrop-blur-md p-2.5 sm:p-3 shadow-2xl z-30"
            >
              <div className="flex items-center justify-between text-[8px] sm:text-[9px] text-slate-300 mb-1.5">
                <span className="flex items-center gap-1 font-semibold text-[#F3D26A]">
                  <Smartphone className="w-3 h-3" />
                  Chief Guest Mobile
                </span>
                <span>Step 2</span>
              </div>
              <div className="text-[9px] sm:text-[10px] font-semibold text-white mb-2 leading-tight">
                Digital Civic Center Inauguration
              </div>
              <motion.div
                animate={!tapConfirmed ? { scale: [1, 0.94, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className={`w-full py-1.5 sm:py-2 px-2 rounded-md text-center text-[9px] sm:text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  tapConfirmed
                    ? 'bg-emerald-500 text-[#051B11]'
                    : 'bg-[#C99A2E] text-[#090D16]'
                }`}
              >
                {tapConfirmed ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    CONFIRMED
                  </>
                ) : (
                  'CONFIRM INAUGURATION'
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Video Timeline & Controls */}
      <div className="px-3 sm:px-4 py-3 bg-[#040914] border-t border-white/10 space-y-2.5 z-20">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="text-[11px] sm:text-xs text-slate-200 line-clamp-2 sm:truncate">
            <span className="font-semibold text-[#F3D26A] mr-1.5">{chapter.title}:</span>
            <span className="text-slate-300">{chapter.caption}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause ceremony animation' : 'Play ceremony animation'}
              className="p-1.5 rounded-md border border-white/15 hover:bg-white/10 text-slate-200 transition-colors"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label="Replay ceremony animation"
              className="p-1.5 rounded-md border border-white/15 hover:bg-white/10 text-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clickable 6-Chapter Progress Scrubber (3 cols on mobile, 6 cols on desktop) */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {CHAPTERS.map((item, idx) => {
            const isPast = idx < chapterIndex;
            const isActive = idx === chapterIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setChapterIndex(idx)}
                title={item.title}
                className="group text-left space-y-1"
              >
                <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  {isPast && <div className="h-full w-full bg-[#C99A2E]" />}
                  {isActive && (
                    <motion.div
                      key={`${chapterIndex}-${playing}`}
                      initial={{ width: '0%' }}
                      animate={{ width: playing ? '100%' : '50%' }}
                      transition={{
                        duration: playing ? item.durationMs / 1000 : 0.2,
                        ease: 'linear',
                      }}
                      className="h-full bg-[#F3D26A]"
                    />
                  )}
                </div>
                <div
                  className={`text-[10px] truncate transition-colors ${
                    isActive
                      ? 'text-[#F3D26A] font-semibold'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
