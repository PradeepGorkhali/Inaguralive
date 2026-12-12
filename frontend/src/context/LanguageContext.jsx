import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../utils/i18n.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('inagura_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('inagura_lang', lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
  }, [lang]);

  const toggleLanguage = () => setLang((prev) => (prev === 'en' ? 'ne' : 'en'));
  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
