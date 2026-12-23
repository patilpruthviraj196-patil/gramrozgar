import en from './en';
import hi from './hi';
import mr from './mr';

export const translations = { en, hi, mr };

export const t = (lang, key) => {
  const dict = translations[lang] || translations.mr;
  return dict[key] || translations.en[key] || key;
};

export default translations;
