import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface PlannedBreak {
  id: string;
  name: string;
  start: string;
  minutes: number;
}

const todaysBreaks: PlannedBreak[] = [
  { id: 'b1', name: 'Elin Berg', start: '10:30', minutes: 30 },
  { id: 'b2', name: 'Omar Haddad', start: '12:30', minutes: 45 },
  { id: 'b3', name: 'Jonas Ek', start: '14:00', minutes: 30 },
];

export function BreakPlanner() {
  const { t } = useTranslation();
  const [started, setStarted] = useState<string[]>([]);

  return (
    <section className="card">
      <h3>{t('breaks.title')}</h3>
      <ul className="list">
        {todaysBreaks.map(item => (
          <li key={item.id} className="list-row">
            <div>
              <strong>{item.name}</strong>
              <span className="muted small">
                {item.start} · {item.minutes} min break
              </span>
            </div>
            {started.includes(item.id) ? (
              <span className="status">On break</span>
            ) : (
              <button
                type="button"
                className="button ghost small"
                onClick={() => setStarted([...started, item.id])}
              >
                Start break
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="muted small">Breaks follow the working hours rules in your collective agreement.</p>
    </section>
  );
}
