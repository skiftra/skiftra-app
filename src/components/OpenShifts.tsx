import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mondayOf, people, shifts } from '../data/venue';

export function OpenShifts() {
  const { t, i18n } = useTranslation();
  const [offered, setOffered] = useState<string[]>([]);
  const [taken, setTaken] = useState<string[]>([]);
  const open = shifts.filter(shift => shift.personId === null && !taken.includes(shift.id));
  const monday = mondayOf(new Date());
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'long' });
  const available = people.filter(person => !person.onLeave).length;

  return (
    <section className="card">
      <h3>{open.length ? t('openShifts.title', { count: open.length }) : t('openShifts.none')}</h3>
      <ul className="list">
        {open.map(shift => {
          const date = new Date(monday);
          date.setDate(monday.getDate() + shift.day);
          return (
            <li key={shift.id} className="list-row">
              <div>
                <strong>{t(`roles.${shift.role}`)}</strong>
                <span className="muted small">
                  {weekday.format(date)} · {shift.start}–{shift.end}
                </span>
                {offered.includes(shift.id) && (
                  <span className="note">{t('openShifts.offered', { count: available })}</span>
                )}
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="button ghost small"
                  disabled={offered.includes(shift.id)}
                  onClick={() => setOffered([...offered, shift.id])}
                >
                  {t('openShifts.offer')}
                </button>
                <button
                  type="button"
                  className="button primary small"
                  onClick={() => setTaken([...taken, shift.id])}
                >
                  {t('openShifts.claim')}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
