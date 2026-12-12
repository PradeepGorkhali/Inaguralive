export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16 space-y-12">
      <div className="space-y-4">
        <div className="text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
          About INAGURA
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0B1D3A] dark:text-white">
          Modernizing Civic & Institutional Ceremonies
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Municipalities, provincial ministries, schools, colleges, and regional hospitals host
          hundreds of dedication ceremonies every year. Traditional ceremonies often depend on
          physical curtains, printed plaques, or fragile slideshow clicks.
        </p>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          INAGURA replaces ad-hoc presentation slides with a synchronized, dignified digital
          inauguration platform. Chief Guests participate directly from their smartphone with a
          single QR scan, while smartboards and LED walls deliver an unforgettable reveal and an
          immutable digital archive.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <h2 className="font-semibold text-slate-900 dark:text-white">Municipal & Civic</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Designed for ward offices, metropolitan councils, road & bridge dedications, and public service portals.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-slate-900 dark:text-white">Education & Research</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Ideal for campus convocations, digital library launches, laboratory dedications, and annual summits.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-slate-900 dark:text-white">Healthcare & Public Works</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Built for regional hospital wings, diagnostic centers, and public utility inaugurations.
          </p>
        </div>
      </div>
    </div>
  );
}
