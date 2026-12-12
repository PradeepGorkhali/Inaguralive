import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { PWAInstallButton } from './PWAInstallButton.jsx';

export function PublicNavbar() {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/features', label: t.nav.features },
    { to: '/how-it-works', label: t.nav.howItWorks },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#090D16]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Clean single-element Brand wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-bold tracking-tight text-[#0B1D3A] dark:text-[#F3D26A] whitespace-nowrap shrink-0"
        >
          INAGURA
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1D3A] dark:hover:text-white pb-0.5 ${
                  isActive
                    ? 'text-[#0B1D3A] dark:text-[#F3D26A] border-b-2 border-[#C99A2E]'
                    : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Install App + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B1D3A] hover:bg-[#132B52] dark:bg-[#C99A2E] dark:text-[#090D16] dark:hover:bg-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.login}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090D16] px-6 py-4 space-y-3">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1D3A] dark:bg-[#C99A2E] dark:text-[#090D16] rounded-lg"
          >
            {t.nav.login}
          </Link>
        </div>
      )}
    </header>
  );
}
