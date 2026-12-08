import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { people } from '../data/venue';

function initials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .join('');
}

export function TeamList() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const collator = new Intl.Collator(i18n.language);
  const needle = query.trim().toLocaleLowerCase(i18n.language);
  const shown = people
    .filter(person =>
      `${person.name} ${t(`roles.${person.role}`)}`
        .toLocaleLowerCase(i18n.language)
        .includes(needle)
    )
    .sort((a, b) => collator.compare(a.name, b.name));

  return (
    <section className="card">
      <header className="card-header">
        <div>
          <h2>{t('team.title')}</h2>
          <p className="muted">{t('team.subtitle', { count: people.length })}</p>
        </div>
        <button type="button" className="button primary">
          {t('team.invite')}
        </button>
      </header>
      <input
        className="search"
        type="search"
        value={query}
        placeholder={t('team.search')}
        onChange={event => setQuery(event.target.value)}
      />
      <ul className="list">
        {shown.map(person => (
          <li key={person.id} className="list-row">
            <div className="person">
              <span className="avatar">{initials(person.name)}</span>
              <div>
                <strong>{person.name}</strong>
                <span className="muted small">
                  {t(`roles.${person.role}`)} · {t('team.contract', { hours: person.contractHours })}
                </span>
              </div>
            </div>
            <span className={person.onLeave ? 'status away' : 'status'}>
              {person.onLeave ? t('team.onLeave') : t('team.available')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
