import { Link } from 'react-router-dom';

const STEPS = [
  {
    num: '01',
    title: 'Create Event & Upload Official Banner',
    detail:
      'Organization administrators enter ceremony metadata, Chief Guest details, upload the pre-designed official banner (JPG/PNG/WebP), and choose an animation template and duration.',
  },
  {
    num: '02',
    title: 'Publish & Generate Unique QR Code',
    detail:
      'Publishing generates an immutable, token-protected guest verification URL and high-error-correction QR code ready for smartboard display or printed invitations.',
  },
  {
    num: '03',
    title: 'Open Big Screen Presentation on Stage',
    detail:
      'The auditorium technician opens the dedicated presentation URL on a projector, LED wall, or smartboard in fullscreen mode and enables ceremony audio.',
  },
  {
    num: '04',
    title: 'Chief Guest Scans QR on Smartphone',
    detail:
      'Without installing any app or logging in, the Chief Guest scans the QR code on the big screen to open a fast mobile verification card showing the ceremony welcome message.',
  },
  {
    num: '05',
    title: 'Light Up Oil Lamp & Confirm Inauguration',
    detail:
      'From their smartphone, the Chief Guest first lights up the digital brass oil lamp beside the stage QR code and then taps Confirm Inauguration to broadcast the verified Socket.IO trigger.',
  },
  {
    num: '06',
    title: 'Live Countdown, Fanfare & Banner Reveal',
    detail:
      'The stage screen hides the QR code, plays a 3-2-1 countdown with ceremonial chime, opens the curtains/ribbon/light veil, and locks the event into permanent Inauguration History.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 sm:space-y-12">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
          End-to-End Ceremony Workflow
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B1D3A] dark:text-white">
          Six Steps from Preparation to Dedication
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Zero manual screen switching on stage. Everything transitions smoothly in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {STEPS.map((s) => (
          <div
            key={s.num}
            className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-3"
          >
            <div className="font-mono-tabular text-sm font-bold text-[#C99A2E]">{s.num}</div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{s.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.detail}</p>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Ready to test the stage animation live?
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Use the interactive simulator on our homepage or open a live demo presentation screen.
          </p>
        </div>
        <Link
          to="/#live-demo"
          className="px-5 py-2.5 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Try Live Simulator
        </Link>
      </div>
    </div>
  );
}
