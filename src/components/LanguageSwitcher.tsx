import { useTranslation } from 'react-i18next';
import { languages } from '../i18n';

function nativeName(language: string): string {
  try {
    const name = new Intl.DisplayNames([language], { type: 'language' }).of(language);
    return name ? name.charAt(0).toLocaleUpperCase(language) + name.slice(1) : language;
  } catch {
    return language;
  }
}

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  return (
    <label className="language-switcher">
      <span className="visually-hidden">{t('app.language')}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      <select
        value={languages.includes(i18n.language) ? i18n.language : 'en'}
        onChange={event => void i18n.changeLanguage(event.target.value)}
      >
        {languages.map(language => (
          <option key={language} value={language}>
            {nativeName(language)}
          </option>
        ))}
      </select>
    </label>
  );
}
