import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Every catalogue in src/locales becomes a language in the switcher, so a new
// language needs no code change: add its file and it shows up.
const catalogues = import.meta.glob<{ default: Record<string, unknown> }>(
  './locales/*.json',
  { eager: true }
);

const resources = Object.fromEntries(
  Object.entries(catalogues).map(([path, module]) => [
    path.replace('./locales/', '').replace('.json', ''),
    { translation: module.default },
  ])
);

export const sourceLanguage = 'en';

export const languages = Object.keys(resources).sort((a, b) =>
  a === sourceLanguage ? -1 : b === sourceLanguage ? 1 : a.localeCompare(b)
);

const STORAGE_KEY = 'skiftra.language';

function initialLanguage(): string {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  const stored = window.localStorage.getItem(STORAGE_KEY);
  const browser = navigator.languages ?? [navigator.language];
  const candidates = [fromUrl, stored, ...browser].filter(
    (value): value is string => Boolean(value)
  );
  for (const candidate of candidates) {
    if (languages.includes(candidate)) return candidate;
    const base = candidate.split('-')[0];
    if (languages.includes(base)) return base;
  }
  return sourceLanguage;
}

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(),
  fallbackLng: sourceLanguage,
  interpolation: { escapeValue: false },
});

function applyDocumentLanguage(language: string) {
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
}

applyDocumentLanguage(i18n.language);

i18n.on('languageChanged', language => {
  window.localStorage.setItem(STORAGE_KEY, language);
  applyDocumentLanguage(language);
});

export default i18n;
