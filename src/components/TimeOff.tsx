import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { personById, timeOffRequests } from '../data/venue';

export function TimeOff() {
  const { t, i18n } = useTranslation();
  const [decided, setDecided] = useState<Record<string, 'approved' | 'declined'>>({});
  const range = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' });
  const pending = timeOffRequests.filter(request => !decided[request.id]).length;

  return (
    <section className="card">
      <header className="card-header">
        <div>
          <h2>{t('timeOff.title')}</h2>
          <p className="muted">{t('timeOff.pending', { count: pending })}</p>
        </div>
      </header>
      <ul className="list">
        {timeOffRequests
          .filter(request => decided[request.id] !== 'declined')
          .map(request => {
            const person = personById(request.personId);
            return (
              <li key={request.id} className="list-row">
                <div>
                  <strong>{person?.name}</strong>
                  <span className="muted small">
                    {t(`timeOff.reason.${request.reason}`)} ·{' '}
                    {range.formatRange(new Date(request.from), new Date(request.to))}
                  </span>
                </div>
                {decided[request.id] === 'approved' ? (
                  <span className="status">{t('timeOff.approved')}</span>
                ) : (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="button ghost small"
                      onClick={() => setDecided({ ...decided, [request.id]: 'declined' })}
                    >
                      {t('timeOff.decline')}
                    </button>
                    <button
                      type="button"
                      className="button primary small"
                      onClick={() => setDecided({ ...decided, [request.id]: 'approved' })}
                    >
                      {t('timeOff.approve')}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
      </ul>
    </section>
  );
}
