import { useTranslation } from 'react-i18next';

export function Activity() {
  const { t, i18n } = useTranslation();
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'long' });
  const thursday = new Date();
  thursday.setDate(thursday.getDate() + ((4 - thursday.getDay() + 7) % 7));
  const swapper = 'Aiko Tanaka';
  const colleague = 'Elin Berg';

  return (
    <section className="card">
      <h3>{t('activity.title')}</h3>
      <ul className="activity">
        <li>
          <span className="dot" />
          {t('activity.clockedIn', { name: 'Elin Berg', time: '06:27' })}
        </li>
        <li>
          <span className="dot" />
          {t('activity.claimed', {
            name: 'Lucas Moreau',
            role: t('roles.kitchen').toLocaleLowerCase(i18n.language),
            day: weekday.format(thursday),
          })}
        </li>
        <li>
          <span className="dot warn" />
          {swapper + ' wants to swap ' + weekday.format(thursday) + ' with ' + colleague}
        </li>
        <li>
          <span className="dot" />
          {t('activity.published', { name: 'Sara Lindqvist' })}
        </li>
      </ul>
    </section>
  );
}
