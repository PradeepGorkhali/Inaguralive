import { useId } from 'react';
import { motion } from 'framer-motion';

const SIZE_CLASSES = {
  xs: 'w-14 h-20 sm:w-20 sm:h-28',
  sm: 'w-20 h-28 sm:w-24 sm:h-36',
  md: 'w-24 h-36 sm:w-36 sm:h-52',
  lg: 'w-36 h-52 sm:w-48 sm:h-68 md:w-56 md:h-80',
};

function Flame({ cx, cy, scale = 1, lean = 0, delay = 0, lit, uid }) {
  // Keep translate(cx, cy) on a plain static <g> so Framer Motion
  // animations inside never overwrite the SVG translate coordinates.
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {!lit ? (
        <path
          d="M -2.2 1.5 Q -0.6 -4.5 0.2 -6.5 Q 1.1 -4.5 2.2 1.5 Z"
          fill="#EDE4CC"
          stroke="#7C5E2A"
          strokeWidth="0.6"
        />
      ) : (
        <g>
          {/* Soft warm halo localized at the wick tip */}
          <motion.circle
            cx="0"
            cy="-16"
            r="19"
            fill={`url(#lampFlameHalo-${uid})`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.42, 0.7, 0.5, 0.66, 0.42],
              scale: [0.95, 1.06, 0.98, 1.04, 0.95],
            }}
            transition={{
              duration: 2.0 + delay,
              delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          />

          {/* Delicate curling smoke wisp above the flame tip */}
          <motion.path
            d="M 0 -33 Q -3.5 -45 1.5 -57 Q 4.5 -67 -1 -78"
            fill="none"
            stroke={`url(#smokeWisp-${uid})`}
            strokeWidth="1.2"
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.15, 0.44, 0.22, 0.38, 0.15],
              x: [0, -1.4, 1.2, -0.8, 0],
              y: [0, -3, -1.5, -3.8, 0],
            }}
            transition={{
              duration: 3.4 + delay * 0.8,
              delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Flickering multi-layered flame anchored strictly at its base on the sharp spout */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 94%' }}
            initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.5 }}
            animate={{
              opacity: 1,
              scaleY: [1, 1.12, 0.94, 1.08, 1],
              scaleX: [1, 0.94, 1.05, 0.97, 1],
              rotate: [lean - 2.0, lean + 2.2, lean - 1.4, lean + 1.6, lean - 2.0],
            }}
            transition={{
              opacity: { duration: 0.35, delay },
              scaleY: { duration: 1.35 + delay * 0.55, delay, repeat: Infinity, ease: 'easeInOut' },
              scaleX: { duration: 1.35 + delay * 0.55, delay, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 1.35 + delay * 0.55, delay, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            {/* Outer warm amber-orange flame */}
            <path
              d="M 0 -35 C 2.3 -24 7.6 -14 6.6 -4.5 C 5.9 0.8 3.0 2.6 0 2.6 C -3.0 2.6 -5.9 0.8 -6.6 -4.5 C -7.6 -14 -2.3 -24 0 -35 Z"
              fill={`url(#lampFlameOuter-${uid})`}
            />
            {/* Mid vivid golden-yellow body */}
            <path
              d="M 0 -29 C 1.8 -19 5.3 -11 4.5 -3.8 C 4.0 0.4 2.0 1.8 0 1.8 C -2.0 1.8 -4.0 0.4 -4.5 -3.8 C -5.3 -11 -1.8 -19 0 -29 Z"
              fill={`url(#lampFlameInner-${uid})`}
            />
            {/* Crisp incandescent white core */}
            <path
              d="M 0 -20 C 1.2 -13 3.0 -7.5 2.5 -2.2 C 2.2 0.2 1.1 1.1 0 1.1 C -1.1 1.1 -2.2 0.2 -2.5 -2.2 C -3.0 -7.5 -1.2 -13 0 -20 Z"
              fill="#FFFFFF"
              opacity="0.97"
            />
            {/* Bright wick base glow */}
            <ellipse cx="0" cy="-0.4" rx="2.1" ry="1.4" fill="#FFFBEB" />
          </motion.g>
        </g>
      )}
    </g>
  );
}

/**
 * Clean single-tier traditional brass standing oil lamp (Nilavilakku / Panas)
 * with stepped base, turned pillar stem, 5-spout oil basin, central finial spire,
 * and clear flames anchored directly at the 5 sharp spout edges of the basin.
 */
export function CeremonialOilLamp({
  lit = false,
  size = 'lg',
  showLabel = true,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.lg;

  return (
    <div className={`inline-flex flex-col items-center justify-center select-none ${className}`}>
      <div className={`relative flex items-center justify-center ${sizeClass}`}>
        {/* Warm ambient glow behind the lit oil pan */}
        {lit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{
              opacity: [0.45, 0.72, 0.55, 0.68, 0.45],
              scale: [0.96, 1.05, 0.99, 1.03, 0.96],
            }}
            transition={{ duration: 3.0, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -inset-4 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 28%, rgba(251, 191, 36, 0.34) 0%, rgba(245, 158, 11, 0.14) 42%, rgba(6, 13, 26, 0) 72%)',
            }}
          />
        )}

        <svg
          viewBox="0 0 220 330"
          className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
          role="img"
          aria-label={lit ? 'Lit brass ceremonial oil lamp' : 'Unlit brass ceremonial oil lamp'}
        >
          <defs>
            <linearGradient id={`brassShaft-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#69460B" />
              <stop offset="22%" stopColor="#C99A2E" />
              <stop offset="46%" stopColor={lit ? '#FFF0A6' : '#F3D26A'} />
              <stop offset="72%" stopColor="#B8861E" />
              <stop offset="100%" stopColor="#543607" />
            </linearGradient>

            <linearGradient id={`brassBowl-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={lit ? '#FCE38A' : '#E7C15A'} />
              <stop offset="55%" stopColor="#B8861E" />
              <stop offset="100%" stopColor="#543607" />
            </linearGradient>

            <radialGradient id={`oilPool-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={lit ? '#FDE68A' : '#9C721D'} />
              <stop offset="68%" stopColor={lit ? '#D97706' : '#6A490D'} />
              <stop offset="100%" stopColor="#432C05" />
            </radialGradient>

            <radialGradient id={`lampFlameHalo-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 226, 138, 0.65)" />
              <stop offset="50%" stopColor="rgba(245, 158, 11, 0.22)" />
              <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
            </radialGradient>

            <linearGradient id={`lampFlameOuter-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="42%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>

            <linearGradient id={`lampFlameInner-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="55%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>

            <linearGradient id={`smokeWisp-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(255, 248, 225, 0.45)" />
              <stop offset="100%" stopColor="rgba(255, 248, 225, 0)" />
            </linearGradient>
          </defs>

          {/* Warm reflection shadow underneath pedestal */}
          <ellipse
            cx="110"
            cy="314"
            rx="56"
            ry="9"
            fill={lit ? 'rgba(245, 158, 11, 0.22)' : 'rgba(0, 0, 0, 0.42)'}
          />

          {/* Stepped Circular Brass Saucer & Conical Bell Base */}
          <ellipse cx="110" cy="307" rx="50" ry="9" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="1" />
          <ellipse cx="110" cy="301" rx="44" ry="7.5" fill={`url(#brassBowl-${uid})`} stroke="#543607" strokeWidth="1" />
          <path
            d="M 76 300 Q 90 268 101 250 L 119 250 Q 130 268 144 300 Z"
            fill={`url(#brassShaft-${uid})`}
            stroke="#4A3006"
            strokeWidth="1"
          />
          <path d="M 84 287 Q 110 293 136 287" fill="none" stroke="#543607" strokeWidth="1.1" />
          <path d="M 92 272 Q 110 277 128 272" fill="none" stroke="#543607" strokeWidth="1.1" />

          {/* Clean Turned Ribbed Brass Pillar Stem */}
          <ellipse cx="110" cy="249" rx="13" ry="4" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <rect x="103" y="216" width="14" height="33" rx="2" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <ellipse cx="110" cy="214" rx="13" ry="5" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <rect x="104" y="186" width="12" height="26" rx="2" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <ellipse cx="110" cy="184" rx="13.5" ry="5.5" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <path
            d="M 103 181 L 105 130 L 115 130 L 117 181 Z"
            fill={`url(#brassShaft-${uid})`}
            stroke="#4A3006"
            strokeWidth="0.9"
          />
          <line x1="104.5" y1="142" x2="115.5" y2="142" stroke="#543607" strokeWidth="1" />
          <line x1="104.2" y1="150" x2="115.8" y2="150" stroke="#543607" strokeWidth="1" />
          <line x1="104" y1="158" x2="116" y2="158" stroke="#543607" strokeWidth="1" />
          <line x1="103.7" y1="166" x2="116.3" y2="166" stroke="#543607" strokeWidth="1" />

          {/* Main 5-Spout Oil Pan / Basin */}
          <path
            d="M 56 106 Q 82 128 110 128 Q 138 128 164 106 Z"
            fill={`url(#brassBowl-${uid})`}
            stroke="#4A3006"
            strokeWidth="1"
          />

          {/* Top elliptical brass pan rim & glowing oil pool */}
          <ellipse cx="110" cy="105" rx="56" ry="17" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="1.2" />
          <ellipse cx="110" cy="104" rx="48" ry="13.5" fill={`url(#oilPool-${uid})`} stroke="#785312" strokeWidth="0.8" />

          {/* 5 Sharp V-Spouts projecting cleanly from the basin rim */}
          {/* 1. Far-left sharp edge -> tip (34, 105) */}
          <polygon points="58,98 34,105 58,113" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <polygon points="58,101 39,105 58,109" fill={`url(#oilPool-${uid})`} />

          {/* 2. Front-left sharp edge -> tip (58, 128) */}
          <polygon points="69,113 58,128 83,120" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <polygon points="72,115 62,125 80,118" fill={`url(#oilPool-${uid})`} />

          {/* 3. Center-front sharp edge -> tip (110, 137) */}
          <polygon points="101,119 110,137 119,119" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <polygon points="104,120 110,133 116,120" fill={`url(#oilPool-${uid})`} />

          {/* 4. Front-right sharp edge -> tip (162, 128) */}
          <polygon points="151,113 162,128 137,120" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <polygon points="148,115 158,125 140,118" fill={`url(#oilPool-${uid})`} />

          {/* 5. Far-right sharp edge -> tip (186, 105) */}
          <polygon points="162,98 186,105 162,113" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <polygon points="162,101 181,105 162,109" fill={`url(#oilPool-${uid})`} />

          {/* Slender Traditional Central Finial Spire (Kalasha) */}
          <ellipse cx="110" cy="102" rx="12" ry="4.5" fill={`url(#brassShaft-${uid})`} stroke="#4A3006" strokeWidth="0.9" />
          <path
            d="M 105 101 L 106.5 68 L 113.5 68 L 115 101 Z"
            fill={`url(#brassShaft-${uid})`}
            stroke="#4A3006"
            strokeWidth="0.9"
          />
          <line x1="106" y1="80" x2="114" y2="80" stroke="#543607" strokeWidth="1" />
          <line x1="105.7" y1="86" x2="114.3" y2="86" stroke="#543607" strokeWidth="1" />
          <line x1="105.5" y1="92" x2="114.5" y2="92" stroke="#543607" strokeWidth="1" />
          <path
            d="M 102 67 Q 100 54 110 46 Q 120 54 118 67 Q 110 71 102 67 Z"
            fill={`url(#brassShaft-${uid})`}
            stroke="#4A3006"
            strokeWidth="0.9"
          />
          <path
            d="M 106 47 L 110 24 L 114 47 Z"
            fill={`url(#brassShaft-${uid})`}
            stroke="#4A3006"
            strokeWidth="0.9"
          />
          <circle cx="110" cy="23" r="2" fill="#FDE68A" />

          {/* 5 Clear Flames seated directly on the 5 sharp spout edges */}
          <Flame cx={39} cy={104.5} scale={0.95} lean={-3} delay={0.0} lit={lit} uid={uid} />
          <Flame cx={61.5} cy={124.5} scale={1.02} lean={-1.5} delay={0.08} lit={lit} uid={uid} />
          <Flame cx={110} cy={132.5} scale={1.08} lean={0} delay={0.16} lit={lit} uid={uid} />
          <Flame cx={158.5} cy={124.5} scale={1.02} lean={1.5} delay={0.24} lit={lit} uid={uid} />
          <Flame cx={181} cy={104.5} scale={0.95} lean={3} delay={0.32} lit={lit} uid={uid} />
        </svg>
      </div>

      {showLabel && (
        <div className="mt-1 text-center">
          <div
            className={`text-xs font-semibold tracking-wider uppercase ${
              lit ? 'text-[#F3D26A]' : 'text-slate-400'
            }`}
          >
            {lit ? 'Ceremonial Oil Lamp Lit Up' : 'Ceremonial Oil Lamp Ready'}
          </div>
        </div>
      )}
    </div>
  );
}
