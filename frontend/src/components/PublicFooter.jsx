import { Link } from 'react-router-dom';
import { Globe, Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export function PublicFooter() {
  const { lang, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090D16] text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="font-display text-2xl font-bold text-[#0B1D3A] dark:text-[#F3D26A]">
            INAGURA
          </div>
          <p className="text-sm max-w-md leading-relaxed">
            Digital Inauguration System built for municipalities, government ministries,
            hospitals, schools, and civic institutions conducting formal dedication ceremonies.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-semibold text-slate-900 dark:text-slate-200 mb-3">Platform</div>
          <Link to="/features" className="block hover:text-[#0B1D3A] dark:hover:text-white">
            {t.nav.features}
          </Link>
          <Link to="/how-it-works" className="block hover:text-[#0B1D3A] dark:hover:text-white">
            {t.nav.howItWorks}
          </Link>
          <Link to="/about" className="block hover:text-[#0B1D3A] dark:hover:text-white">
            {t.nav.about}
          </Link>
          <Link to="/contact" className="block hover:text-[#0B1D3A] dark:hover:text-white">
            {t.nav.contact}
          </Link>
          <Link to="/register" className="block hover:text-[#0B1D3A] dark:hover:text-white">
            Register Organization
          </Link>
        </div>

        <div className="space-y-3 text-sm">
          <div className="font-semibold text-slate-900 dark:text-slate-200 mb-3">Preferences</div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 w-full justify-between"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Language
            </span>
            <span>{lang === 'en' ? 'English / नेपाली' : 'नेपाली / English'}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 w-full justify-between"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              Appearance
            </span>
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>INAGURA Digital Inauguration System · Formal Civic Ceremony Infrastructure</span>
          <span>English & Nepali Unicode Supported</span>
        </div>
      </div>
    </footer>
  );
}
