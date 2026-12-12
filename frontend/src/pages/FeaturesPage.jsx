import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Globe,
  Image,
  Lock,
  MonitorPlay,
  QrCode,
  Radio,
  Sparkles,
} from 'lucide-react';

const FEATURE_GROUPS = [
  {
    icon: Image,
    title: '01. Unmodified Official Banner Hosting',
    description:
      'Upload high-resolution JPG, PNG, or WebP inauguration banners via Cloudinary. INAGURA preserves exact aspect ratios (landscape and portrait) without altering official typography or emblems.',
  },
  {
    icon: QrCode,
    title: '02. Immutable Signed QR Generation',
    description:
      'Each published ceremony receives a permanent, tamper-resistant confirmation URL and high-error-correction QR code downloadable in PNG, SVG, and print-ready invitation sheets.',
  },
  {
    icon: Radio,
    title: '03. Isolated Real-Time Socket.IO Rooms',
    description:
      'Every ceremony runs in its own isolated room so dozens of municipalities can host live inaugurations concurrently without cross-triggering.',
  },
  {
    icon: MonitorPlay,
    title: '04. Five Ceremonial Reveal Animations',
    description:
      'Choose Curtain Opening, Ribbon Reveal, Horizontal Slide, Vertical Reveal, or Golden Light Reveal with 3s, 5s, 8s, or 10s pacing and synthesized fanfare audio.',
  },
  {
    icon: FileSpreadsheet,
    title: '05. Permanent Records & PDF / Excel Reports',
    description:
      'Every completed ceremony is archived with confirmation timestamp, Chief Guest details, QR scan telemetry, and one-click PDF & Excel audit exports.',
  },
  {
    icon: Lock,
    title: '06. Role-Based Multi-Organization Control',
    description:
      'Super Admins onboard municipalities, schools, and hospitals while Organization Admins manage only their own events, banners, and stage screens.',
  },
  {
    icon: Globe,
    title: '07. English & Nepali Unicode Support',
    description:
      'Built from the ground up with Noto Sans Devanagari typography for dual-language government and municipal ceremonies.',
  },
  {
    icon: Sparkles,
    title: '08. Rehearsal Mode & Manual Fallback',
    description:
      'Rehearse countdowns before guests arrive without completing the event, or use the authorized manual trigger if a venue experiences mobile network issues.',
  },
];

export function FeaturesPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
          Platform Capabilities
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B1D3A] dark:text-white">
          Engineered for Formal Civic Ceremonies
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From single-tap smartphone confirmation to 4K auditorium LED wall synchronization, every
          module is built for reliability during live public events.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURE_GROUPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-3"
            >
              <Icon className="w-6 h-6 text-[#C99A2E]" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="pt-4">
        <Link
          to="/login"
          className="inline-flex items-center px-6 py-3 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-sm font-semibold"
        >
          Access Admin Console
        </Link>
      </div>
    </div>
  );
}
