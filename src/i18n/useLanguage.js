import { useCallback, useEffect, useState } from 'react';
import { translations } from './translations.js';

const STORAGE_KEY = 'bezel-language';

function detectInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'tr' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }

  const browserLang = (
    (typeof navigator !== 'undefined' && navigator.language) ||
    'en'
  ).toLowerCase();

  return browserLang.startsWith('tr') ? 'tr' : 'en';
}

export function useLanguage() {
  const [lang, setLangState] = useState(detectInitialLanguage);

  const setLang = useCallback((nextLang) => {
    if (nextLang !== 'en' && nextLang !== 'tr') return;
    setLangState(nextLang);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'tr' ? 'en' : 'tr');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translations[lang].pageTitle;
  }, [lang]);

  return {
    lang,
    setLang,
    toggleLang,
    t: translations[lang],
  };
}
