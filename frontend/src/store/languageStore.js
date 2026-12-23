import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translations } from '../i18n';

const SUPPORTED_LANGS = ['mr', 'hi', 'en'];

if (import.meta.env.DEV && translations?.en) {
  const baseKeys = Object.keys(translations.en);
  ['hi', 'mr'].forEach((lang) => {
    const dict = translations[lang] || {};
    const missing = baseKeys.filter((k) => !(k in dict));
    const extra = Object.keys(dict).filter((k) => !(k in translations.en));
    if (missing.length) console.warn(`[i18n] Missing ${lang} keys:`, missing);
    if (extra.length) console.warn(`[i18n] Extra ${lang} keys:`, extra);
  });
}

const syncHtmlLang = (lang) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
};

syncHtmlLang('mr');

const useLanguageStore = create(
  persist(
    (set, get) => ({
      language: 'mr', // Default: Marathi
      setLanguage: (lang) => {
        const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : 'mr';
        syncHtmlLang(nextLang);
        set({ language: nextLang });
      },
      t: (key) => {
        const { language } = get();
        const dict = translations[language] || translations.mr;
        return dict[key] ?? translations.en[key] ?? key;
      },
    }),
    {
      name: 'gramrozgar-lang',
      onRehydrateStorage: () => (state) => {
        syncHtmlLang(state?.language || 'mr');
      },
    }
  )
);

export default useLanguageStore;