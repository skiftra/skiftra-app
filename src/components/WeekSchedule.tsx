import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hoursOf, isoWeek, mondayOf, people, personById, shifts } from '../data/venue';

export function WeekSchedule() {
  const { t, i18n } = useTranslation();
  const [published, setPublished] = useState(false);
  const monday = mondayOf(new Date());
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
  const sunday = days[6];
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'short' });
  const dayOfMonth = new Intl.DateTimeFormat(i18n.language, { day: 'numeric' });
  const totalHours = shifts.reduce((sum, shift) => sum + hoursOf(shift), 0);
  const today = new Date().toDateString();

  return (
    <section className="card schedule">
      <header className="card-header">
        <div>
          <h2>{t('schedule.title')}</h2>
          <p className="muted">
            {t('schedule.week', { week: isoWeek(monday) })} ·{' '}
            {monday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} –{' '}
            {sunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="header-actions">
          <span className="pill">{t('schedule.shiftCount', { count: shifts.length })}</span>
          <span className="pill">{t('schedule.hoursScheduled', { hours: totalHours })}</span>
          <button
            type="button"
            className={published ? 'button ghost' : 'button primary'}
            onClick={() => setPublished(true)}
            disabled={published}
          >
            {published
              ? t('schedule.published', { count: people.filter(person => !person.onLeave).length })
              : t('schedule.publish')}
          </button>
        </div>
      </header>

      <div className="week-grid">
        {days.map((date, index) => {
          const dayShifts = shifts
            .filter(shift => shift.day === index)
            .sort((a, b) => a.start.localeCompare(b.start));
          return (
            <div
              key={date.toISOString()}
              className={date.toDateString() === today ? 'day today' : 'day'}
            >
              <div className="day-head">
                <span className="weekday">{weekday.format(date)}</span>
                <span className="date">{dayOfMonth.format(date)}</span>
              </div>
              {dayShifts.length === 0 && <p className="muted small">{t('schedule.emptyDay')}</p>}
              {dayShifts.map(shift => {
                const person = personById(shift.personId);
                return (
                  <article
                    key={shift.id}
                    className={person ? `shift role-${shift.role}` : 'shift open'}
                  >
                    <span className="shift-time">
                      {shift.start}–{shift.end}
                    </span>
                    <span className="shift-role">{t(`roles.${shift.role}`)}</span>
                    <span className="shift-person">
                      {person ? person.name : t('schedule.open')}
                    </span>
                  </article>
                );
              })}
              <button type="button" className="add-shift">
                + {t('schedule.addShift')}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
