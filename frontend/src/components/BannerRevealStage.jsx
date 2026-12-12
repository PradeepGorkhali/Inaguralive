import { AnimatePresence, motion } from 'framer-motion';
import { ResilientImage } from './ResilientImage.jsx';

/**
 * Renders the 3-2-1 countdown and the 5 ceremonial banner reveal animations:
 * - curtain: Two velvet navy & gold curtains split from center
 * - ribbon: Ceremonial royal ribbon & golden seal unfasten and part
 * - horizontal_slide: Smooth horizontal veil reveal from left to right
 * - vertical_reveal: Velvet & brass stage drape lifts upward
 * - golden_light: Warm golden aura dissolves to unveil the banner
 *
 * Original banner image is preserved completely unmodified and in its true aspect ratio.
 */
export function BannerRevealStage({
  bannerUrl,
  bannerAlt = 'Official Inauguration Banner',
  animationStyle = 'curtain',
  animationDuration = 5,
  phase = 'waiting', // 'waiting' | 'countdown' | 'revealing' | 'revealed'
  countdownValue = 3,
  isPreview = false,
}) {
  const durationSec = Number(animationDuration) || 5;
  const isRevealingOrDone = phase === 'revealing' || phase === 'revealed';
  const showOverlayCover = phase === 'countdown' || phase === 'revealing';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060D1A] flex items-center justify-center select-none">
      {/* Underlying Official Banner — always crisp, aspect-ratio preserved, never altered */}
      <motion.div
        className="w-full h-full flex items-center justify-center p-2 sm:p-4"
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{
          opacity: isRevealingOrDone ? 1 : 0,
          scale: isRevealingOrDone ? 1 : 0.985,
        }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <ResilientImage
          src={bannerUrl}
          alt={bannerAlt}
          fallbackTitle={bannerAlt}
          className="max-w-full max-h-full w-auto h-auto object-contain shadow-2xl"
        />
      </motion.div>

      {/* Animation Template Overlays */}
      {showOverlayCover && animationStyle === 'curtain' && (
        <div className="pointer-events-none absolute inset-0 flex overflow-hidden">
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: phase === 'revealing' ? '-100%' : '0%' }}
            transition={{ duration: durationSec, ease: [0.22, 1, 0.36, 1] }}
            className="w-1/2 h-full relative bg-gradient-to-r from-[#061124] via-[#0E2447] to-[#163361] border-r-4 border-[#D4AF37]"
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 24px, transparent 24px, transparent 56px)',
              }}
            />
          </motion.div>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: phase === 'revealing' ? '100%' : '0%' }}
            transition={{ duration: durationSec, ease: [0.22, 1, 0.36, 1] }}
            className="w-1/2 h-full relative bg-gradient-to-l from-[#061124] via-[#0E2447] to-[#163361] border-l-4 border-[#D4AF37]"
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 24px, transparent 24px, transparent 56px)',
              }}
            />
          </motion.div>
        </div>
      )}

      {showOverlayCover && animationStyle === 'ribbon' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Translucent dark veil fading away */}
          <motion.div
            initial={{ opacity: 0.96 }}
            animate={{ opacity: phase === 'revealing' ? 0 : 0.96 }}
            transition={{ duration: durationSec * 0.85, ease: 'easeOut' }}
            className="absolute inset-0 bg-[#08152B]"
          />
          {/* Left ceremonial silk ribbon */}
          <motion.div
            initial={{ x: '0%', rotate: 0, opacity: 1 }}
            animate={{
              x: phase === 'revealing' ? '-110%' : '0%',
              rotate: phase === 'revealing' ? -6 : 0,
              opacity: phase === 'revealing' ? 0 : 1,
            }}
            transition={{ duration: durationSec, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-1/2 -translate-y-1/2 left-0 w-1/2 h-16 bg-gradient-to-b from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] border-y-2 border-[#D4AF37] shadow-2xl"
          />
          {/* Right ceremonial silk ribbon */}
          <motion.div
            initial={{ x: '0%', rotate: 0, opacity: 1 }}
            animate={{
              x: phase === 'revealing' ? '110%' : '0%',
              rotate: phase === 'revealing' ? 6 : 0,
              opacity: phase === 'revealing' ? 0 : 1,
            }}
            transition={{ duration: durationSec, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-1/2 -translate-y-1/2 right-0 w-1/2 h-16 bg-gradient-to-b from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] border-y-2 border-[#D4AF37] shadow-2xl"
          />
          {/* Center Golden Medallion Seal */}
          <motion.div
            initial={{ scale: 1, opacity: 1 }}
            animate={{
              scale: phase === 'revealing' ? 1.5 : 1,
              opacity: phase === 'revealing' ? 0 : 1,
            }}
            transition={{ duration: Math.min(1.2, durationSec * 0.35) }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-gradient-to-br from-[#F7E08B] via-[#D4AF37] to-[#8A6612] border-4 border-white/80 shadow-2xl flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full border border-[#0B1D3A]/40 flex items-center justify-center">
              <span className="font-display text-2xl font-bold text-[#0B1D3A]">IN</span>
            </div>
          </motion.div>
        </div>
      )}

      {showOverlayCover && animationStyle === 'horizontal_slide' && (
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: phase === 'revealing' ? '100%' : '0%' }}
          transition={{ duration: durationSec, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071327] via-[#0F274D] to-[#173A70] border-l-4 border-[#D4AF37] shadow-2xl"
        />
      )}

      {showOverlayCover && animationStyle === 'vertical_reveal' && (
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: phase === 'revealing' ? '-100%' : '0%' }}
          transition={{ duration: durationSec, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071327] via-[#0F274D] to-[#14305E] border-b-4 border-[#D4AF37] shadow-2xl"
        />
      )}

      {showOverlayCover && animationStyle === 'golden_light' && (
        <>
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: phase === 'revealing' ? 0 : 1 }}
            transition={{ duration: durationSec, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 bg-[#071224]"
          />
          <motion.div
            initial={{ opacity: 0.25, scale: 0.6 }}
            animate={{
              opacity: phase === 'revealing' ? [0.95, 0.75, 0] : 0.3,
              scale: phase === 'revealing' ? [0.85, 1.45, 2.2] : 0.7,
            }}
            transition={{ duration: durationSec, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(245,213,118,0.88) 0%, rgba(212,175,55,0.45) 38%, rgba(11,29,58,0) 72%)',
              }}
            />
          </motion.div>
        </>
      )}

      {/* 3, 2, 1 Countdown Overlay */}
      <AnimatePresence mode="wait">
        {phase === 'countdown' && (
          <motion.div
            key={countdownValue}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-30"
          >
            <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-full border-2 border-[#D4AF37]/70 bg-[#0B1D3A]/85 backdrop-blur-md flex items-center justify-center shadow-[0_0_80px_rgba(212,175,55,0.35)]">
              <span className="font-display text-7xl sm:text-9xl font-bold text-[#F3D26A] tabular-nums">
                {countdownValue}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview watermark notice ONLY during rehearsal preview */}
      {isPreview && (
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 bg-[#0B1D3A]/90 border border-[#D4AF37]/60 text-[#F3D26A] text-xs font-semibold tracking-wider rounded">
          REHEARSAL PREVIEW
        </div>
      )}
    </div>
  );
}
